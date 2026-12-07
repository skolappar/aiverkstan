'use strict';
// Station 4: Data, träning, validering – collect, split 80/20 with the validation data locked in a vault and a
// test set kept for the very end, train with live curves, see overfitting and skewed data.

const PIPE = { seed: 11, net: 3, hidden: 6, lr: 1 };
function pipeData() { const all = DATA.many(60, PIPE.seed, { noise: 1 }); return { all, test: all.slice(0, 10), val: all.slice(10, 20), train: all.slice(20, 60) }; }
const thumbsOf = (list, size = 30, mark) => el('div', { class: 'thumbs' }, list.map((d) => thumb(d.x, mark ? mark(d) : { text: d.y ? '1:a' : 'inte', cls: d.y ? 'yes' : 'no' }, 7, size)));

function curves(hist) {
  const c1 = el('canvas', { role: 'img', 'aria-label': 'Förlust för träning och validering' }); const c2 = el('canvas', { role: 'img', 'aria-label': 'Andel rätt för träning och validering' });
  const wrap = el('div', { class: 'split' }, el('div', { class: 'chartbox' }, el('p', { class: 'fine', text: 'Förlust (lägre är bättre)' }), c1), el('div', { class: 'chartbox' }, el('p', { class: 'fine', text: 'Andel rätt' }), c2));
  const draw = () => {
    lineChart(c1, [{ values: hist.tl, color: '#2563eb' }, { values: hist.vl, color: '#d95f0e', dash: true }], { ylabel: 'varv →', height: 140, xmax: Math.max(10, hist.tl.length) });
    lineChart(c2, [{ values: hist.ta, color: '#2563eb' }, { values: hist.va, color: '#d95f0e', dash: true }], { ymin: 0, ymax: 1, percent: true, ylabel: 'varv →', height: 140, xmax: Math.max(10, hist.ta.length) });
  };
  return { el: el('div', {}, legend([['#2563eb', 'träningsdata'], ['#d95f0e', 'valideringsdata (valvet)', true]]), wrap), draw };
}
function runTraining(S, net, train, val, hist, n, onTick, onDone) {
  let left = n; let anim = 0; const r = hist.r;
  const tick = () => {
    const t = ML.epoch(net, train, PIPE.lr, r); const v = ML.evaluate(net, val);
    hist.tl.push(t.loss); hist.ta.push(t.acc); hist.vl.push(v.loss); hist.va.push(v.acc); left--; onTick();
    if (left > 0) anim = requestAnimationFrame(tick); else onDone?.();
  };
  anim = requestAnimationFrame(tick); S.onLeave(() => cancelAnimationFrame(anim));
}
const newHist = (seed) => ({ tl: [], ta: [], vl: [], va: [], r: ML.rng(seed) });

station({
  id: 'data', num: 4, emoji: '🗄️', title: 'Data, träning, validering', sub: 'varför man låser in en del av datan',
  state: () => ({ d: pipeData(), split: false, net: ML.makeNet(49, PIPE.hidden, PIPE.net), hist: newHist(PIPE.net), runs: {}, skew: {}, testOpened: false }),
  steps: [
    { title: 'Samla och dela upp', terms: ['validering'], render(box, S) {
      const st = S.state; const area = el('div');
      const draw = () => {
        area.innerHTML = '';
        if (!st.split) { area.append(el('div', { class: 'card' }, el('h3', { text: 'Insamlad data: 60 bilder med etikett' }), thumbsOf(st.d.all, 30))); S.lock('Dela upp datan först.'); return; }
        area.append(el('div', { class: 'vaults' },
          el('div', { class: 'vault' }, el('h4', { text: `📘 Träningsdata – ${st.d.train.length} st` }), el('p', { class: 'fine', text: 'Modellen tränar på de här.' }), thumbsOf(st.d.train, 24)),
          el('div', { class: 'vault locked' }, el('h4', { text: `🔒 Valvet: valideringsdata – ${st.d.val.length} st` }), el('p', { class: 'fine', text: 'Modellen får aldrig träna på dem. Vi kollar bara hur den klarar dem.' }), thumbsOf(st.d.val, 24)),
          el('div', { class: 'vault locked' }, el('h4', { text: `🔒🔒 Testset – ${st.d.test.length} st` }), el('p', { class: 'fine', text: 'Sparas till allra sist och öppnas en enda gång.' }), el('p', { text: '(gömda tills sista steget)' }))));
        S.unlock();
      };
      box.append(el('p', { class: 'task' }, 'Varje exempel har en indata (bilden) och en etikett (1:a eller inte). Innan träningen delar vi upp datan – annars vet vi aldrig om modellen förstått eller bara kommit ihåg.'),
        el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => { st.split = true; draw(); } }, 'Dela upp: test först, sedan 80/20')), area,
        el('div', { class: 'explain', html: '<p>Först läggs <b>10 bilder</b> undan som testset. Av de 50 som är kvar blir <b>80 % (40)</b> träningsdata och <b>20 % (10)</b> valideringsdata – låsta i valvet. Valideringen visar under arbetet om modellen klarar nya exempel. Testsetet är det slutliga provet.</p>' }));
      draw();
    } },
    { title: 'Träna och följ kurvorna', terms: [], render(box, S) {
      const st = S.state; const cv = curves(st.hist); const stats = el('div', { class: 'stats' }); let busy = false;
      const show = () => { cv.draw(); const h = st.hist; const k = h.ta.length - 1; stats.innerHTML = ''; for (const [v, t] of [[h.ta.length, 'varv'], [k >= 0 ? pct(h.ta[k]) : '–', 'rätt på träning'], [k >= 0 ? pct(h.va[k]) : '–', 'rätt på validering']]) stats.append(el('div', { class: 'stat' }, el('b', { text: v }), el('small', { text: t }))); };
      const go = () => { if (busy) return; busy = true; runTraining(S, st.net, st.d.train, st.d.val, st.hist, 30, show, () => { busy = false; }); };
      box.append(el('p', { class: 'task' }, 'Träna modellen på de 40 träningsbilderna. Efter varje varv testas den på valvets 10 – utan att lära sig av dem.'),
        el('div', { class: 'card' }, el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: go }, 'Träna 30 varv'), stats), cv.el),
        el('div', { class: 'explain', html: '<p>Blå linje: hur det går på träningsdatan. Orange streckad: hur det går på valideringsdatan. När båda går nedåt (förlust) och uppåt (andel rätt) lär sig modellen något som håller även för nya bilder.</p>' }));
      show();
    } },
    { title: 'Plugga utantill', terms: ['overanpassning'], render(box, S) {
      const st = S.state; const table = el('div'); const charts = el('div'); let busy = false;
      const showTable = () => {
        table.innerHTML = ''; const rows = Object.entries(st.runs); if (!rows.length) return;
        table.append(el('table', { class: 'resulttable' }, el('thead', {}, el('tr', {}, el('th', { text: 'Träningsdata' }), el('th', { text: 'Rätt på träning' }), el('th', { text: 'Rätt på validering' }), el('th', { text: 'Förlust på validering' }))),
          el('tbody', {}, rows.map(([n, h]) => { const k = h.ta.length - 1; return el('tr', {}, el('td', { text: `${n} bilder` }), el('td', { text: pct(h.ta[k]) }), el('td', { text: pct(h.va[k]) }), el('td', { text: `${num(h.vl[k], 2)} (lägst ${num(Math.min(...h.vl), 2)})` })); }))));
        if (st.runs[4] && st.runs[40]) table.append(el('p', { class: 'explain', html: `<b>Skillnaden:</b> med 4 bilder blir träningen ${pct(st.runs[4].ta.at(-1))} rätt – men valideringen bara ${pct(st.runs[4].va.at(-1))}, och valideringsförlusten <b>stiger</b> ju längre den tränar. Modellen har pluggat in sina fyra bilder utantill. Med 40 bilder håller kunskapen även för nya: ${pct(st.runs[40].va.at(-1))} på validering.` }));
      };
      const run = (n) => {
        if (busy) return; busy = true; const h = newHist(PIPE.net); const net = ML.makeNet(49, PIPE.hidden, PIPE.net); const cv = curves(h);
        charts.innerHTML = ''; charts.append(el('h3', { text: `Träning på ${n} bilder, 60 varv` }), cv.el);
        runTraining(S, net, st.d.train.slice(0, n), st.d.val, h, 60, () => cv.draw(), () => { busy = false; st.runs[n] = h; showTable(); });
      };
      box.append(el('p', { class: 'task' }, 'Vad händer om modellen bara får fyra bilder att träna på – och tränar länge? Gissa först, kör sedan båda.'),
        el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => run(4) }, 'Träna på 4 bilder'), el('button', { type: 'button', class: 'secondary', onclick: () => run(40) }, 'Träna på alla 40')),
        el('div', { class: 'card' }, charts, table),
        el('div', { class: 'explain', html: '<p><b>Överanpassning</b> är som att plugga in facit till fyra provfrågor: perfekt på just dem, men inte på nya frågor. Valideringsdatan i valvet avslöjar det. Botemedel: mer och mer varierad data, en mindre modell, eller att sluta träna när valideringen slutar bli bättre.</p>' }));
      showTable();
    } },
    { title: 'Snedvriden data', render(box, S) {
      const st = S.state; const out = el('div'); const sl = DATA.slantedOnes(8, 5);
      const testSlanted = (net) => sl.map((ex) => ML.forward(net, ex.x).p >= 0.5);
      const train = (withSlanted) => {
        const base = [...DATA.straightOnes(12, 4), ...DATA.othersMix(12, 54)]; const tr = withSlanted ? [...base, ...DATA.slantedOnes(6, 94)] : base;
        const net = ML.makeNet(49, 0, 4); const r = ML.rng(4); for (let e = 0; e < 20; e++) ML.epoch(net, tr, 0.5, r);
        st.skew[withSlanted ? 'after' : 'before'] = { hits: testSlanted(net), tr }; draw();
      };
      const draw = () => {
        out.innerHTML = '';
        for (const [k, title] of [['before', 'Tränad på bara raka ettor'], ['after', 'Tränad om, med 6 sneda ettor till']]) {
          const r = st.skew[k]; if (!r) continue; const found = r.hits.filter(Boolean).length;
          out.append(el('div', { class: 'card' }, el('h3', { text: title }), el('p', { class: 'big-result ' + (found >= 6 ? 'yes' : 'no') }, `Hittade ${found} av 8 sneda ettor`),
            el('div', { class: 'thumbs' }, sl.map((ex, i) => thumb(ex.x, r.hits[i] ? { text: '✓ hittad', cls: 'hit yes' } : { text: '✗ missad', cls: 'miss no' }, 7, 40)))));
        }
        if (st.skew.before && !st.skew.after) out.append(el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => train(true) }, 'Lägg till 6 sneda ettor och träna om')));
      };
      box.append(el('p', { class: 'task' }, 'Den här modellen har bara sett raka ettor (och andra tecken, bland annat sjuor). Hur går det när någon skriver sina ettor sneda?'),
        el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => train(false) }, 'Träna och testa på sneda ettor')), out,
        el('div', { class: 'explain', html: '<p>Modellen kan bara det som finns i datan. Ser den bara raka ettor blir en sned etta något okänt – och sjuornas sneda streck har lärt den att sneda streck betyder <i>inte</i> 1:a.</p><p>Samma sak händer i stort: ett ansiktsigenkänningssystem som mest tränats på vissa sorters ansikten blir sämre på andra, och en språkmodell med lite svenska i datan blir sämre på svenska. Därför spelar det roll vem som samlar datan och vad som kommer med.</p>' }));
      draw();
    } },
    { title: 'Öppna testsetet', render(box, S) {
      const st = S.state; const out = el('div');
      const open = () => {
        if (!st.hist.ta.length) { let e = 30; while (e--) { const t = ML.epoch(st.net, st.d.train, PIPE.lr, st.hist.r); const v = ML.evaluate(st.net, st.d.val); st.hist.tl.push(t.loss); st.hist.ta.push(t.acc); st.hist.vl.push(v.loss); st.hist.va.push(v.acc); } }
        st.testOpened = true; const hits = st.d.test.map((ex) => (ML.forward(st.net, ex.x).p >= 0.5 ? 1 : 0) === ex.y); const ok = hits.filter(Boolean).length;
        out.innerHTML = ''; out.append(el('div', { class: 'card' }, el('p', { class: 'big-result ' + (ok >= 8 ? 'yes' : 'no') }, `${ok} av 10 rätt på testsetet`),
          el('div', { class: 'thumbs' }, st.d.test.map((ex, i) => thumb(ex.x, { text: `${ex.y ? '1:a' : 'inte'} ${hits[i] ? '✓' : '✗'}`, cls: hits[i] ? 'hit yes' : 'miss no' }, 7, 40))),
          el('p', { class: 'explain', text: `Modellen från steg 2 (${st.hist.ta.length} varv) fick ${ok * 10} % rätt på bilder som ingen – varken modellen eller vi – tittat på under arbetet. Det är det ärligaste måttet. Öppnar man testsetet många gånger och justerar efter det blir det bara ännu en valideringsdata.` })));
      };
      box.append(el('p', { class: 'task' }, 'Nu, allra sist, öppnar vi testsetet. En gång.'), el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: open }, '🔓 Öppna testsetet')), out);
      if (st.testOpened) open();
    } },
  ],
  quiz: [
    ['Varför låser man in valideringsdata?', 'För att se om modellen klarar exempel den inte tränat på', 'För att spara minne', 'För att den är hemlig', 'För att träningen ska gå snabbare', 'Valideringen visar om modellen förstått mönstret eller bara kommit ihåg exemplen.'],
    ['100 % rätt på träningsdatan, 50 % på valideringen. Vad kallas det?', 'Överanpassning', 'Perfekt modell', 'För hög inlärningstakt', 'Snedvriden etikett', 'Modellen har pluggat utantill. Den kan sina exempel men inte nya.', 'Vad händer när man pluggar facit utantill?'],
    ['Vad är bästa sättet att minska överanpassning?', 'Mer och mer varierad träningsdata', 'Träna mycket längre', 'Ta bort valideringsdatan', 'Använda färre exempel', 'Fler olika exempel gör det svårare att plugga utantill och lättare att hitta det verkliga mönstret.'],
    ['Modellen har bara sett raka ettor och missar sneda. Vad är problemet?', 'Snedvriden data – det sneda fanns inte med', 'Modellen är trasig', 'Sneda ettor är inga riktiga siffror', 'Inlärningstakten är fel', 'En modell kan bara det som finns i datan. Saknas en sorts exempel blir modellen sämre på just dem.'],
    ['När ska testsetet öppnas?', 'En gång, allra sist', 'Efter varje varv', 'Innan man börjar träna', 'Aldrig', 'Används testsetet för att justera modellen slutar det vara ett ärligt prov.'],
    ['Man delar 50 exempel 80/20. Hur många hamnar i valvet?', '10', '20', '40', '8', '20 % av 50 är 10. De andra 40 blir träningsdata.'],
  ],
  now: 'Det här kan du nu: förklara skillnaden mellan tränings-, validerings- och testdata, känna igen överanpassning och se hur snedvriden data gör modeller sämre för vissa.',
  teacher: { questions: ['Var i skolan finns ”valideringsdata” – prov med frågor man inte sett förut? Varför är de viktiga?', 'Vem bestämmer vilken data som samlas in till en AI, och vem kan bli bortglömd?', 'Varför räcker det inte att en modell har 100 % rätt på träningsdatan?'],
    lesson: 'Gör steget ”Plugga utantill” på projektorn: låt klassen gissa resultatet för 4 bilder innan ni kör. Jämför tabellen. Diskutera sedan snedvriden data med ett eget exempel ur elevernas vardag (röststyrning, ansiktsfilter, översättning).' },
});
