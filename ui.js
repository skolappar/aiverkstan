'use strict';
// Shared pieces for the stations: building elements, drawing pictures, heat maps and curves,
// a drawing grid that works with a finger, a mouse and the keyboard, and two small games
// (put in order, sort into groups) where an answer counts when the pupil lets go.
const ST = [];                       // the stations, in order (st-*.js register here)
const station = (spec) => ST.push(spec);

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
const pct = (p) => `${Math.round(p * 100)} %`;
const num = (n, d = 0) => n.toLocaleString('sv-SE', { minimumFractionDigits: d, maximumFractionDigits: d });
const sign = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '±') + num(Math.abs(v), d);

// a canvas that is sharp on every screen: returns its 2D context in CSS pixels
function sharp(cv, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return g;
}
// a small picture (7×7 or 16×16) from an array of 0…1 values
function drawPixels(cv, x, n, size, { ink = '#1b2440', paper = '#ffffff', lines = true } = {}) {
  const g = sharp(cv, size, size); const c = size / n;
  g.fillStyle = paper; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n * n; i++) {
    const v = x[i]; if (!v) continue;
    g.globalAlpha = Math.max(0, Math.min(1, v)); g.fillStyle = ink;
    g.fillRect((i % n) * c, Math.floor(i / n) * c, Math.ceil(c), Math.ceil(c));
  }
  g.globalAlpha = 1;
  if (lines && n <= 8) { g.strokeStyle = '#0001'; g.lineWidth = 1; for (let k = 1; k < n; k++) { g.beginPath(); g.moveTo(k * c, 0); g.lineTo(k * c, size); g.moveTo(0, k * c); g.lineTo(size, k * c); g.stroke(); } }
  return cv;
}
function thumb(x, label, n = 7, size = 40) {
  const cv = el('canvas', { class: 'thumb', 'aria-hidden': 'true' }); cv.style.width = cv.style.height = size + 'px'; drawPixels(cv, x, n, size);
  return el('figure', { class: 'thumbfig' + (label ? ' ' + label.cls : '') }, cv, label ? el('figcaption', { text: label.text }) : null);
}
// a heat map of weights: blue pulls towards "yes", orange towards "no"; signs so colour is never alone
function heatMap(cv, w, n, size, { max, marks } = {}) {
  const g = sharp(cv, size, size); const c = size / n; const m = max || Math.max(0.5, ...w.map(Math.abs));
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n * n; i++) {
    const v = w[i]; const a = Math.min(1, Math.abs(v) / m);
    g.fillStyle = v >= 0 ? `rgba(37,99,235,${a})` : `rgba(217,95,14,${a})`;
    g.fillRect((i % n) * c, Math.floor(i / n) * c, Math.ceil(c), Math.ceil(c));
    if (c >= 18 && a > 0.3) {
      g.fillStyle = a > 0.6 ? '#fff' : '#1b2440'; g.font = `700 ${Math.round(c * 0.5)}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(v >= 0 ? '+' : '−', (i % n) * c + c / 2, Math.floor(i / n) * c + c / 2 + 1);
    }
    if (marks && marks[i]) { g.strokeStyle = '#111'; g.lineWidth = Math.max(2, c * 0.1); g.strokeRect((i % n) * c + 2, Math.floor(i / n) * c + 2, c - 4, c - 4); }
  }
  g.strokeStyle = '#0002'; g.lineWidth = 1; for (let k = 1; k < n; k++) { g.beginPath(); g.moveTo(k * c, 0); g.lineTo(k * c, size); g.moveTo(0, k * c); g.lineTo(size, k * c); g.stroke(); }
  return cv;
}
// line chart: series = [{ values, color, label, dash }]
function lineChart(cv, series, { ymin = 0, ymax, xmax, height = 170, ylabel = '', percent = false } = {}) {
  const w = Math.max(220, cv.parentElement ? cv.parentElement.clientWidth - 2 : 300);
  cv.style.width = w + 'px'; cv.style.height = height + 'px';
  const g = sharp(cv, w, height); const L = 40; const R = 10; const T = 10; const B = 24;
  const n = Math.max(2, xmax || Math.max(...series.map((s) => s.values.length)));
  const top = ymax ?? Math.max(0.1, ...series.flatMap((s) => s.values)) * 1.1;
  const X = (i) => L + (w - L - R) * (i / (n - 1)); const Y = (v) => T + (height - T - B) * (1 - (Math.min(top, v) - ymin) / (top - ymin));
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, height);
  g.strokeStyle = '#0002'; g.fillStyle = '#4a5578'; g.font = '12px system-ui,sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let k = 0; k <= 4; k++) { const v = ymin + (top - ymin) * k / 4; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); g.fillText(percent ? `${Math.round(v * 100)} %` : num(v, v < 10 ? 1 : 0), L - 4, Y(v)); }
  g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(ylabel, (L + w) / 2, height - 16);
  for (const s of series) {
    if (!s.values.length) continue;
    g.strokeStyle = s.color; g.lineWidth = 3; g.setLineDash(s.dash ? [7, 5] : []); g.beginPath();
    s.values.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)))); g.stroke(); g.setLineDash([]);
  }
  return cv;
}
function legend(items) { return el('p', { class: 'legend' }, items.map(([color, text, dash]) => el('span', {}, el('i', { class: dash ? 'dash' : '', style: `--c:${color}` }), text))); }

// a drawing grid: drag with a finger or mouse to paint; arrow keys move, Space or Enter paints
function pixelPad(n, { label = 'Rutnät att rita i', size } = {}) {
  const cells = []; const value = new Array(n * n).fill(0); let cursor = Math.floor(n * n / 2); let paint = 1; let down = false; const listeners = [];
  const pad = el('div', { class: 'pad', role: 'grid', tabindex: '0', 'aria-label': `${label}. Piltangenterna flyttar, mellanslag fyller eller tömmer en ruta.`, style: `--n:${n}${size ? `;--pad:${size}` : ''}` });
  for (let i = 0; i < n * n; i++) { const c = el('div', { class: 'cell', 'data-i': i }); cells.push(c); pad.append(c); }
  const show = () => { cells.forEach((c, i) => { c.classList.toggle('on', !!value[i]); c.classList.toggle('cursor', i === cursor); }); };
  const changed = () => { show(); listeners.forEach((f) => f([...value])); };
  const at = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.parentElement === pad && t.dataset.i !== undefined ? +t.dataset.i : -1; };
  pad.addEventListener('pointerdown', (e) => { const i = at(e); if (i < 0) return; e.preventDefault(); down = true; paint = value[i] ? 0 : 1; value[i] = paint; cursor = i; try { pad.setPointerCapture(e.pointerId); } catch { /* old browser */ } changed(); });
  pad.addEventListener('pointermove', (e) => { if (!down) return; const i = at(e); if (i >= 0 && value[i] !== paint) { value[i] = paint; cursor = i; changed(); } });
  const up = () => { down = false; }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  pad.addEventListener('keydown', (e) => {
    const r = Math.floor(cursor / n); const c = cursor % n; let k = cursor;
    if (e.key === 'ArrowLeft') k = r * n + Math.max(0, c - 1); else if (e.key === 'ArrowRight') k = r * n + Math.min(n - 1, c + 1);
    else if (e.key === 'ArrowUp') k = Math.max(0, r - 1) * n + c; else if (e.key === 'ArrowDown') k = Math.min(n - 1, r + 1) * n + c;
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); value[cursor] = value[cursor] ? 0 : 1; changed(); return; } else return;
    e.preventDefault(); cursor = k; show();
  });
  show();
  return { el: pad, get: () => [...value], set(x) { x.forEach((v, i) => { value[i] = v ? 1 : 0; }); changed(); }, clear() { value.fill(0); changed(); }, onchange(f) { listeners.push(f); }, count: () => value.reduce((a, b) => a + b, 0) };
}

// put in order: drag a row up or down (counts when you let go) or use the arrow buttons; then "Rätta"
function orderGame(items, onDone) {
  // items: [{ text, rank }] – shown shuffled with a fixed seed so a class sees the same start
  let list = ML.shuffled(items, ML.rng(7)); if (list.every((it, i) => it.rank === i)) list.reverse();
  const box = el('ol', { class: 'order' }); const fb = el('p', { class: 'feedback', 'aria-live': 'polite' });
  let tries = 0; let finished = false;
  const render = () => {
    box.innerHTML = '';
    list.forEach((it, i) => {
      const li = el('li', { class: 'order-item', 'data-k': i },
        el('span', { class: 'grip', 'aria-hidden': 'true', text: '⠿' }), el('span', { class: 'otext', html: it.text }),
        el('span', { class: 'obtns' },
          el('button', { type: 'button', class: 'mini', 'aria-label': 'Flytta upp', disabled: i === 0 || finished, onclick: () => move(i, i - 1, true) }, '↑'),
          el('button', { type: 'button', class: 'mini', 'aria-label': 'Flytta ner', disabled: i === list.length - 1 || finished, onclick: () => move(i, i + 1, true) }, '↓')));
      li.addEventListener('pointerdown', (e) => startDrag(e, li, i));
      box.append(li);
    });
  };
  const move = (from, to, focus) => { if (finished || to < 0 || to >= list.length) return; const [it] = list.splice(from, 1); list.splice(to, 0, it); fb.textContent = ''; render(); if (focus) box.children[to]?.querySelector(to < from ? '[aria-label="Flytta upp"]' : '[aria-label="Flytta ner"]')?.focus(); };
  function startDrag(e, li, i) {
    if (finished || e.target.closest('button')) return; e.preventDefault();
    const rows = [...box.children].map((r) => r.getBoundingClientRect()); const y0 = e.clientY; li.classList.add('dragging');
    try { li.setPointerCapture(e.pointerId); } catch { /* fine */ }
    const mv = (ev) => { li.style.transform = `translateY(${ev.clientY - y0}px)`; };
    const upf = (ev) => {
      li.removeEventListener('pointermove', mv); li.removeEventListener('pointerup', upf); li.removeEventListener('pointercancel', upf);
      li.classList.remove('dragging'); li.style.transform = '';
      const y = ev.clientY; let to = rows.findIndex((r) => y < r.top + r.height / 2); if (to < 0) to = rows.length - 1; else if (to > i) to -= 1;
      if (to !== i) move(i, to); };
    li.addEventListener('pointermove', mv); li.addEventListener('pointerup', upf); li.addEventListener('pointercancel', upf);
  }
  const check = el('button', { type: 'button', class: 'primary', onclick: () => {
    if (finished) return; tries++;
    const right = list.map((it, i) => it.rank === i); [...box.children].forEach((li, i) => { li.classList.toggle('right', right[i]); li.classList.toggle('wrong', !right[i]); li.querySelector('.mark')?.remove(); li.prepend(el('b', { class: 'mark', text: right[i] ? '✓' : '✗', 'aria-label': right[i] ? 'rätt plats' : 'fel plats' })); });
    const ok = right.filter(Boolean).length;
    if (ok === list.length) { finished = true; check.disabled = true; [...box.querySelectorAll('button')].forEach((b) => { b.disabled = true; }); onDone?.(tries === 1, fb); }
    else { fb.className = 'feedback no'; fb.textContent = `${ok} av ${list.length} på rätt plats. Flytta de med ✗ och rätta igen.`; window.skolappar?.event?.('hint'); }
  } }, 'Rätta');
  render();
  return el('div', { class: 'ordergame' }, box, el('div', { class: 'row' }, check), fb);
}

// sort into groups: drag a card onto a group (counts when you let go), or tap the card and then the group
function sortGame(items, groups, onDone) {
  const pool = el('div', { class: 'sortpool' }); const fb = el('p', { class: 'feedback', 'aria-live': 'polite' }); let chosen = null; let misses = 0; let left = items.length;
  const zones = groups.map((g) => { const z = el('div', { class: 'zone', 'data-g': g.id }, el('button', { type: 'button', class: 'zonebtn', 'aria-label': `Lägg i ${g.name}`, onclick: () => chosen && place(chosen, g.id) }, el('b', { text: g.name }), el('small', { text: g.sub || '' })), el('div', { class: 'zonein' })); return z; });
  const place = (card, gid) => {
    const it = items[+card.dataset.k];
    if (it.group === gid) {
      card.classList.remove('chosen'); card.classList.add('placed'); card.disabled = true; card.setAttribute('aria-pressed', 'false');
      card.prepend(el('b', { class: 'mark', text: '✓ ' })); zones.find((z) => z.dataset.g === gid).querySelector('.zonein').append(card);
      fb.className = 'feedback ok'; fb.innerHTML = `Rätt! ${it.why}`; chosen = null; left--;
      if (!left) onDone?.(misses === 0, fb);
    } else {
      misses++; card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 400);
      fb.className = 'feedback no'; fb.innerHTML = `Inte riktigt. ${it.hint || 'Tänk på hur mycket data och arbete det kräver.'}`; window.skolappar?.event?.('hint');
    }
  };
  items.forEach((it, k) => {
    const card = el('button', { type: 'button', class: 'sortcard', 'data-k': k, 'aria-pressed': 'false', html: it.text });
    card.addEventListener('click', () => { if (card.disabled || card.dataset.dragged) return; if (chosen && chosen !== card) { chosen.classList.remove('chosen'); chosen.setAttribute('aria-pressed', 'false'); } chosen = card === chosen ? null : card; card.classList.toggle('chosen', chosen === card); card.setAttribute('aria-pressed', String(chosen === card)); if (chosen) { fb.className = 'feedback'; fb.textContent = 'Välj nu en grupp för kortet.'; } });
    card.addEventListener('pointerdown', (e) => {
      if (card.disabled || e.pointerType === 'mouse' && e.button !== 0) return;
      const x0 = e.clientX; const y0 = e.clientY; let moved = false;
      try { card.setPointerCapture(e.pointerId); } catch { /* fine */ }
      const mv = (ev) => { const dx = ev.clientX - x0; const dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) > 8) { moved = true; card.classList.add('dragging'); } if (moved) card.style.transform = `translate(${dx}px,${dy}px)`; };
      const upf = (ev) => {
        card.removeEventListener('pointermove', mv); card.removeEventListener('pointerup', upf); card.removeEventListener('pointercancel', upf);
        card.style.transform = ''; card.classList.remove('dragging');
        if (!moved) return; card.dataset.dragged = '1'; setTimeout(() => { delete card.dataset.dragged; }, 60);
        card.style.visibility = 'hidden'; const t = document.elementFromPoint(ev.clientX, ev.clientY); card.style.visibility = '';
        const z = t?.closest?.('.zone'); if (z) place(card, z.dataset.g);
      };
      card.addEventListener('pointermove', mv); card.addEventListener('pointerup', upf); card.addEventListener('pointercancel', upf);
    });
    pool.append(card);
  });
  return el('div', { class: 'sortgame' }, pool, el('div', { class: 'zones' }, zones), fb);
}
