'use strict';
// The frame around the stations: the start screen, a station as steps with "Nästa" (nothing moves on by
// itself – what the pupil trained stays on screen until they go on), the station's quiz, the glossary
// that grows, teacher mode for a projector, and the sources. The stations themselves are in st-*.js.

(() => {
  const home = $('home');
  // ---- the start screen's station buttons ----
  const grid = home.querySelector('.stations');
  for (const s of ST) grid.append(el('button', { class: 'station', 'data-go': s.id, type: 'button' },
    el('span', { class: 'emoji', 'aria-hidden': 'true', text: s.emoji }), el('b', {}, `${s.num}. ${s.title}`), el('small', { text: s.sub }), el('i', { id: 'star-' + s.id })));
  grid.append(el('button', { class: 'station final', 'data-go': 'quiz', type: 'button' }, el('span', { class: 'emoji', 'aria-hidden': 'true', text: '🏁' }), el('b', {}, 'Slutquiz'), el('small', { text: 'åtta frågor från alla stationer' }), el('i', { id: 'star-quiz' })));

  // ---- a screen per station ----
  const app = $('app');
  for (const s of ST) {
    const sec = el('section', { class: 'screen station-screen', id: s.id, hidden: true },
      el('div', { class: 'st-head' }, el('h2', {}, el('span', { class: 'stnum', 'aria-hidden': 'true', text: s.num }), s.title), el('p', { class: 'steps', 'aria-live': 'polite' })),
      el('div', { class: 'stepbox' }),
      el('div', { class: 'nav' }, el('button', { type: 'button', class: 'secondary prev' }, '‹ Föregående'), el('span', { class: 'navmsg' }), el('button', { type: 'button', class: 'primary next' }, 'Nästa ›')),
      el('details', { class: 'teach' }, el('summary', {}, 'Till läraren'),
        el('p', {}, el('b', {}, 'Diskutera i klassen:')), el('ul', {}, s.teacher.questions.map((q) => el('li', { text: q }))),
        el('p', {}, el('b', {}, 'Lektion på tio minuter: '), s.teacher.lesson),
        s.teacher.extra ? el('p', { class: 'fine', html: s.teacher.extra }) : null));
    app.insertBefore(sec, $('quiz'));
  }
})();

const G = game({ id: 'aiverkstan', stations: [
  ...ST.map((s) => ({ id: s.id, max: s.quiz.length, start: () => runStation(s) })),
  { id: 'quiz', bank: ST.flatMap((s) => s.quiz.map((q) => q.slice(0, 6))), n: 8 },
] });

document.addEventListener('click', (e) => { if (e.target.closest('[data-go],#back,[data-gloss]')) $('toast').hidden = true; });

// ---- glossary: words are added as the pupil meets them ----
const known = new Set(G.store.get('terms', []));
let toastTimer = 0;
function unlock(terms) {
  const fresh = (terms || []).filter((t) => GLOSSARY[t] && !known.has(t));
  if (!fresh.length) return;
  fresh.forEach((t) => known.add(t)); G.store.set('terms', [...known]);
  const t = $('toast'); t.textContent = `📖 Nytt i ordlistan: ${fresh.map((k) => GLOSSARY[k].term.toLowerCase()).join(', ')}`; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}
function showGlossary(all) {
  const list = $('gloss-list'); list.innerHTML = '';
  const n = Object.keys(GLOSSARY).filter((k) => known.has(k)).length;
  $('gloss-count').textContent = `${n} av ${Object.keys(GLOSSARY).length} ord`;
  for (const [k, g] of Object.entries(GLOSSARY)) {
    const open = all || known.has(k);
    list.append(el('div', { class: 'gloss' + (open ? '' : ' locked') }, el('dt', {}, open ? g.term : `${g.term} 🔒`), el('dd', { html: open ? g.def : `Låses upp i station ${g.st}.` })));
  }
}
$('gloss-all').addEventListener('click', () => showGlossary(true));
for (const b of document.querySelectorAll('[data-gloss]')) b.addEventListener('click', () => { G.go('ordlista'); showGlossary(false); });

// ---- teacher mode: bigger text and controls for a projector, the teacher notes open ----
function setTeacher(on) {
  document.body.classList.toggle('teacher', on); $('teacher').setAttribute('aria-pressed', String(on));
  document.querySelectorAll('details.teach').forEach((d) => { d.open = on; });
  G.store.set('teacher', on);
}
$('teacher').addEventListener('click', () => setTeacher(!document.body.classList.contains('teacher')));
setTeacher(G.store.get('teacher', false));

// ---- sources ----
(() => {
  const box = $('src-list');
  for (const grp of SOURCES) {
    box.append(el('h3', { text: grp.title }));
    box.append(el('ul', { class: 'srcs' }, grp.items.map((s) => el('li', { html: s }))));
  }
})();

// ---- a station: steps, then its quiz ----
let current = null;
function runStation(s) {
  const sec = $(s.id); const box = sec.querySelector('.stepbox'); const prev = sec.querySelector('.prev'); const next = sec.querySelector('.next'); const msg = sec.querySelector('.navmsg');
  const nav = sec.querySelector('.nav'); const head = sec.querySelector('.steps');
  const state = s.state ? s.state() : {};
  let idx = 0; let leave = [];
  const run = { s, state, id: Math.random() };
  current = run;
  const total = s.steps.length + 1;
  const cleanup = () => { while (leave.length) { try { leave.pop()(); } catch { /* keep going */ } } };
  G.cleanups.push(() => { cleanup(); if (current === run) current = null; });
  const S = {
    state, G,
    onLeave: (f) => leave.push(f),
    lock(text) { next.disabled = true; msg.textContent = text || ''; },
    unlock(text) { next.disabled = false; msg.textContent = text || ''; },
    go: (i) => show(i),
  };
  function header(i, title) {
    head.innerHTML = '';
    for (let k = 0; k < total; k++) head.append(el('span', { class: 'dot' + (k < i ? ' done' : k === i ? ' now' : ''), 'aria-hidden': 'true' }));
    head.append(el('span', { class: 'steptitle', text: `Steg ${i + 1} av ${total} · ${title}` }));
  }
  function show(i) {
    cleanup(); idx = i; box.innerHTML = ''; window.scrollTo(0, 0);
    if (i >= s.steps.length) { quiz(); return; }
    const st = s.steps[i]; header(i, st.title);
    nav.hidden = false; prev.hidden = i === 0; next.disabled = false; msg.textContent = '';
    next.textContent = i === s.steps.length - 1 ? 'Till quizet ›' : 'Nästa ›';
    unlock(st.terms);
    st.render(box, S);
  }
  prev.onclick = () => { if (idx > 0) show(idx - 1); };
  next.onclick = () => { if (!next.disabled) show(idx + 1); };

  function quiz() {
    header(s.steps.length, 'Quiz'); nav.hidden = true;
    const queue = shuffle(s.quiz.map((q, k) => ({ q, k }))); const missed = new Set(); const again = new Set(); let got = 0; let asked = 0;
    const qn = el('p', { class: 'count' }); const qt = el('p', { class: 'question' }); const ch = el('div', { class: 'choices' }); const fb = el('p', { class: 'feedback', 'aria-live': 'assertive' });
    const nx = el('button', { type: 'button', class: 'primary', hidden: true }, 'Nästa fråga');
    const back = el('button', { type: 'button', class: 'secondary', onclick: () => show(s.steps.length - 1) }, '‹ Tillbaka till stationen');
    box.append(el('div', { class: 'card quiz' }, qn, qt, ch, fb, el('div', { class: 'row' }, nx, back)));
    const ask = () => {
      const { q, k } = queue.shift(); asked++;
      const [text, right, w1, w2, w3, why, hint] = q;
      qn.textContent = again.has(k) ? 'Den här kommer tillbaka – nu sitter den!' : `Fråga ${Math.min(asked, s.quiz.length)} av ${s.quiz.length}`;
      qt.innerHTML = text; fb.textContent = ''; fb.className = 'feedback'; nx.hidden = true;
      G.choices(ch, [right, w1, w2, w3].filter(Boolean), (first) => {
        if (first && !again.has(k)) got++;
        G.feedback(fb, true, `Rätt! ${why}`); nx.hidden = false; nx.textContent = queue.length ? 'Nästa fråga' : 'Se resultatet'; nx.focus();
      }, () => {
        G.feedback(fb, false, `Inte riktigt. ${hint || 'Läs frågan igen och prova ett annat svar.'}`);
        if (!missed.has(k) && !again.has(k)) { missed.add(k); again.add(k); queue.push({ q, k }); }
      });
    };
    nx.onclick = () => {
      if (queue.length) { ask(); return; }
      box.innerHTML = ''; const res = el('div', { class: 'card result choices' }); box.append(res);
      G.finish(s.id, got, s.quiz.length, res, `rätt på första försöket.<br><span class="now">${s.now}</span>`);
      const i = ST.indexOf(s);
      if (ST[i + 1]) res.querySelector('.done').append(' ', el('button', { type: 'button', class: 'secondary', onclick: () => G.go(ST[i + 1].id) }, `Nästa station: ${ST[i + 1].title} ›`));
      else res.querySelector('.done').append(' ', el('button', { type: 'button', class: 'secondary', onclick: () => G.go('quiz') }, 'Till slutquizet ›'));
    };
    ask();
  }
  show(0);
}
