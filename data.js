'use strict';
// The data the pupil trains on: sentences for station 1 and small 7×7 pictures for stations 2, 4 and 6.
// Everything is made here, from a seed, so that a lesson looks the same every time.
const DATA = (() => {
  // y = 1 glad, 0 sur. The first ten cover the words the lessons need.
  const SENTENCES = [
    ['Jag älskar fredagar', 1], ['Jag hatar måndagar', 0],
    ['Maten var riktigt god', 1], ['Maten var kall och äcklig', 0],
    ['Vi vann matchen idag', 1], ['Vi förlorade matchen igen', 0],
    ['Filmen var rolig och bra', 1], ['Filmen var tråkig och dålig', 0],
    ['Bästa dagen på länge', 1], ['Sämsta dagen på länge', 0],
    ['Bra jobbat, du är bäst', 1], ['Bussen var sen igen', 0],
    ['Solen skiner och det är skönt', 1], ['Det regnar och allt är tråkigt', 0],
    ['Jag är så glad för presenten', 1], ['Jag är så trött på läxor', 0],
    ['Vi skrattade hela kvällen', 1], ['Mobilen gick sönder igen', 0],
    ['Härligt att det är lov', 1], ['Usch vad kallt det är', 0],
  ];
  // never in the training data: to test the model on
  const HELD_OUT = [['Det var en rolig och bra dag', 1], ['Läxan var tråkig och dålig', 0]];

  const N = 7;
  const blank = () => new Array(N * N).fill(0);
  const set = (g, r, c) => { if (r >= 0 && r < N && c >= 0 && c < N) g[r * N + c] = 1; };
  // a straight 1: a vertical line in column c, maybe with a flag at the top and a foot at the bottom
  function one(c, { top = 0, bottom = 6, flag = false, foot = false } = {}) {
    const g = blank(); for (let r = top; r <= bottom; r++) set(g, r, c);
    if (flag) set(g, top + 1, c - 1); if (foot) { set(g, bottom, c - 1); set(g, bottom, c + 1); }
    return g;
  }
  // a slanted 1: leans to the right at the top
  function slanted(c, { flag = false } = {}) {
    const g = blank(); for (let r = 0; r <= 6; r++) set(g, r, c + 2 - Math.round(r * 5 / 6));
    if (flag) set(g, 1, c);
    return g;
  }
  function zero(c0 = 1, c1 = 5) { const g = blank(); for (let r = 1; r <= 5; r++) { set(g, r, c0); set(g, r, c1); } for (let c = c0; c <= c1; c++) { set(g, 0, c); set(g, 6, c); } return g; }
  function seven(shift = 0) { const g = blank(); for (let c = 1; c <= 5; c++) set(g, 0, c + shift); for (let r = 1; r <= 6; r++) set(g, r, 5 - Math.round(r * 3 / 6) + shift); return g; }
  function ell(c = 1) { const g = blank(); for (let r = 0; r <= 6; r++) set(g, r, c); for (let k = c; k <= c + 4; k++) set(g, 6, k); return g; }
  function bar(r = 3) { const g = blank(); for (let c = 0; c <= 6; c++) set(g, r, c); return g; }
  function cross() { const g = blank(); for (let k = 0; k <= 6; k++) { set(g, 3, k); set(g, k, 3); } for (const k of [0, 1, 5, 6]) { set(g, 3, k); } const h = blank(); for (let k = 1; k <= 5; k++) { set(h, 3, k); set(h, k, 3); } return h; }
  function four() { const g = blank(); for (let r = 0; r <= 3; r++) set(g, r, 1); for (let c = 1; c <= 5; c++) set(g, 3, c); for (let r = 0; r <= 6; r++) set(g, r, 4); return g; }
  function tee() { const g = blank(); for (let c = 1; c <= 5; c++) set(g, 0, c); for (let r = 1; r <= 6; r++) set(g, r, 3); for (let c = 1; c <= 5; c++) set(g, 0, c); return g; }
  function square() { const g = blank(); for (let r = 2; r <= 4; r++) for (let c = 2; c <= 4; c++) set(g, r, c); return g; }
  function two() { const g = blank(); for (let c = 1; c <= 5; c++) { set(g, 0, c); set(g, 3, c); set(g, 6, c); } set(g, 1, 5); set(g, 2, 5); set(g, 4, 1); set(g, 5, 1); return g; }
  function noisy(g, flips, r) { const h = [...g]; for (let k = 0; k < flips; k++) { const i = Math.floor(r() * h.length); h[i] = 1 - h[i]; } return h; }
  function shift(g, dc) { const h = blank(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r * N + c]) set(h, r, c + dc); return h; }

  const OTHERS = [() => zero(), () => zero(2, 5), () => seven(), () => seven(-1), () => ell(1), () => ell(2), () => bar(3), () => bar(2),
    () => cross(), () => four(), () => tee(), () => square(), () => two()];

  // the examples a pupil can add with one press in station 2
  function starter() {
    return [
      { x: one(3), y: 1 }, { x: one(3, { flag: true, foot: true }), y: 1 }, { x: one(2, { flag: true }), y: 1 }, { x: one(4, { top: 1, bottom: 5 }), y: 1 },
      { x: one(3, { flag: true }), y: 1 }, { x: one(4, { flag: true, foot: true }), y: 1 },
      { x: zero(), y: 0 }, { x: seven(), y: 0 }, { x: ell(1), y: 0 }, { x: bar(3), y: 0 }, { x: four(), y: 0 }, { x: two(), y: 0 },
      { x: tee(), y: 0 }, { x: square(), y: 0 },
    ];
  }
  // a bigger set for station 4: straight and slanted ones, other signs, a little noise
  function many(n, seed, { slantedShare = 0.3, noise = 1, onlyStraight = false } = {}) {
    const r = ML.rng(seed); const out = [];
    for (let k = 0; k < n; k++) {
      let x; const y = k % 2 === 0 ? 1 : 0;
      if (y) {
        const c = 2 + Math.floor(r() * 3);
        if (!onlyStraight && r() < slantedShare) x = slanted(c, { flag: r() < 0.5 });
        else x = one(c, { flag: r() < 0.5, foot: r() < 0.4, top: r() < 0.2 ? 1 : 0 });
      } else { x = OTHERS[Math.floor(r() * OTHERS.length)](); if (r() < 0.5) x = shift(x, r() < 0.5 ? -1 : 1); }
      out.push({ x: noisy(x, Math.floor(r() * (noise + 1)), r), y, kind: y ? 'one' : 'other' });
    }
    return out;
  }
  function slantedOnes(n, seed) { const r = ML.rng(seed); return Array.from({ length: n }, () => ({ x: noisy(slanted(3 + Math.floor(r() * 2) - (r() < 0.5 ? 1 : 0), { flag: r() < 0.5 }), Math.floor(r() * 2), r), y: 1, kind: 'slanted' })); }
  function straightOnes(n, seed) { const r = ML.rng(seed); return Array.from({ length: n }, () => ({ x: noisy(one(2 + Math.floor(r() * 3), { flag: r() < 0.5, foot: r() < 0.4 }), Math.floor(r() * 2), r), y: 1, kind: 'one' })); }
  function others(n, seed) { const r = ML.rng(seed); return Array.from({ length: n }, () => { let x = OTHERS[Math.floor(r() * OTHERS.length)](); if (r() < 0.5) x = shift(x, r() < 0.5 ? -1 : 1); return { x: noisy(x, Math.floor(r() * 2), r), y: 0, kind: 'other' }; }); }

  // other signs, with sevens among them – their slanting stroke is what fools the model in station 4
  function othersMix(n, seed) {
    const r = ML.rng(seed); const base = [() => seven(), () => seven(-1), () => zero(), () => two(), () => bar(3), () => four(), () => square(), () => tee()];
    return Array.from({ length: n }, (_, k) => ({ x: noisy(base[k % base.length](), Math.floor(r() * 2), r), y: 0, kind: 'other' }));
  }

  return { othersMix, SENTENCES, HELD_OUT, N, blank, one, slanted, zero, seven, ell, bar, four, two, tee, square, cross, starter, many, slantedOnes, straightOnes, others, noisy, shift };
})();
if (typeof module !== 'undefined') module.exports = DATA;
