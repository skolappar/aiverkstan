'use strict';
// The models of AI-verkstan, in plain JavaScript: nothing is fetched, everything can be computed and shown.
// A seeded random generator, so that a demo in front of a class gives the same result every time.
const ML = (() => {
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const sig = (z) => 1 / (1 + Math.exp(-z));
  const clampP = (p) => Math.min(1 - 1e-7, Math.max(1e-7, p));
  const ce = (p, y) => -(y * Math.log(clampP(p)) + (1 - y) * Math.log(1 - clampP(p)));
  function shuffled(arr, r) { const b = [...arr]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  // ---- Station 1: words with weights (logistic regression on a bag of words) ----
  // Every word counts once, whatever its place: word order is invisible to this model.
  const words = (s) => [...new Set((String(s).toLowerCase().match(/[a-zåäöéü]+/g) || []))];
  function trainWords(examples, { epochs = 60, lr = 0.4 } = {}) {
    const w = {}; let b = 0;
    for (let e = 0; e < epochs; e++) {
      for (const ex of examples) {
        const ws = words(ex.text); let z = b; for (const t of ws) z += w[t] || 0;
        const g = sig(z) - ex.y; b -= lr * g * 0.5; for (const t of ws) w[t] = (w[t] || 0) - lr * g;
      }
    }
    return { w, b };
  }
  function predictWords(model, text) {
    const ws = words(text); let z = model.b;
    const parts = ws.map((t) => { const v = model.w[t]; const known = v !== undefined; z += known ? v : 0; return { word: t, weight: known ? v : 0, known }; });
    return { p: sig(z), parts, bias: model.b };
  }

  // ---- Stations 2, 4 and 6: a net of neurons; hidden = 0 is the single neuron (the perceptron with sigmoid) ----
  function makeNet(nIn, hidden, seed = 1) {
    const r = rng(seed); const u = () => (r() * 2 - 1) * 0.6;
    if (!hidden) return { nIn, h: 0, w: new Array(nIn).fill(0), b: 0, seed };
    return { nIn, h: hidden, W1: Array.from({ length: hidden }, () => Array.from({ length: nIn }, u)), b1: new Array(hidden).fill(0),
      w2: Array.from({ length: hidden }, u), b2: 0, seed };
  }
  function forward(net, x) {
    if (!net.h) { let z = net.b; for (let i = 0; i < net.nIn; i++) z += net.w[i] * x[i]; return { p: sig(z) }; }
    const a = net.W1.map((row, j) => { let z = net.b1[j]; for (let i = 0; i < net.nIn; i++) z += row[i] * x[i]; return sig(z); });
    let z = net.b2; for (let j = 0; j < net.h; j++) z += net.w2[j] * a[j];
    return { p: sig(z), a };
  }
  // one example: backpropagation – the error at the output is sent back through the weights
  function learn(net, x, y, lr) {
    const f = forward(net, x); const d = f.p - y;
    if (!net.h) { for (let i = 0; i < net.nIn; i++) net.w[i] -= lr * d * x[i]; net.b -= lr * d; return; }
    for (let j = 0; j < net.h; j++) {
      const dh = d * net.w2[j] * f.a[j] * (1 - f.a[j]);
      net.w2[j] -= lr * d * f.a[j];
      const row = net.W1[j]; for (let i = 0; i < net.nIn; i++) row[i] -= lr * dh * x[i];
      net.b1[j] -= lr * dh;
    }
    net.b2 -= lr * d;
  }
  function evaluate(net, data) {
    if (!data.length) return { loss: 0, acc: 0 };
    let loss = 0; let ok = 0;
    for (const ex of data) { const p = forward(net, ex.x).p; loss += ce(p, ex.y); if ((p >= 0.5 ? 1 : 0) === ex.y) ok++; }
    return { loss: loss / data.length, acc: ok / data.length };
  }
  // one epoch (varv): every example once, in an order given by the seed
  function epoch(net, data, lr, r) { for (const ex of shuffled(data, r)) learn(net, ex.x, ex.y, lr); return evaluate(net, data); }
  // learning from a teacher's probabilities (distillation): the target is a number between 0 and 1
  function learnSoft(net, x, target, lr) { learn(net, x, target, lr); }
  const countWeights = (net) => (net.h ? net.h * net.nIn + net.h + net.h + 1 : net.nIn + 1);

  // ---- Station 3: k nearest neighbours on small grey pictures ----
  function normalise(v) {
    const n = v.length; let m = 0; for (const a of v) m += a; m /= n;
    let s = 0; for (const a of v) s += (a - m) * (a - m); s = Math.sqrt(s / n) || 1;
    return Float32Array.from(v, (a) => (a - m) / s);
  }
  function knn(samples, v, classes, k = 5) {
    const probs = new Array(classes).fill(0);
    if (!samples.length) return probs;
    const d = samples.map((s) => { let t = 0; for (let i = 0; i < v.length; i++) { const e = s.v[i] - v[i]; t += e * e; } return { c: s.c, d: Math.sqrt(t / v.length) }; });
    d.sort((a, b) => a.d - b.d);
    const near = d.slice(0, Math.min(k, d.length)); let sum = 0;
    for (const n of near) { const wgt = 1 / (n.d + 0.05); probs[n.c] += wgt; sum += wgt; }
    return probs.map((p) => p / sum);
  }

  return { rng, sig, shuffled, words, trainWords, predictWords, makeNet, forward, learn, learnSoft, evaluate, epoch, countWeights, normalise, knn };
})();
if (typeof module !== 'undefined') module.exports = ML;
