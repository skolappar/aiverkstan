'use strict';
// Station 1: Ordvikter – the pupil labels sentences glad or sur, and every word gets a weight that moves.
// A logistic regression on a bag of words: the sum of the words' weights plus a bias, through a sigmoid.

function wordBars(box, model, { limit = 14 } = {}) {
  box.innerHTML = '';
  const entries = Object.entries(model.w).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, limit);
  if (!entries.length) { box.append(el('p', { class: 'fine', text: 'Inga vikter än – märk en mening.' })); return; }
  const M = 4;
  box.append(el('p', { class: 'barscale', 'aria-hidden': 'true' }, el('span', { text: '← sur' }), el('span', { text: 'glad →' })));
  const add = (name, v, cls) => {
    const w = Math.min(50, Math.abs(v) / M * 50);
    box.append(el('div', { class: 'wbar ' + (cls || ''), role: 'img', 'aria-label': `${name}: vikt ${sign(v)}, drar mot ${v >= 0 ? 'glad' : 'sur'}` },
      el('span', { class: 'w', text: name }),
      el('span', { class: 'track' }, el('span', { class: 'fill ' + (v >= 0 ? 'pos' : 'neg'), style: `left:${v >= 0 ? 50 : 50 - w}%;width:${w}%` })),
      el('span', { class: 'v', text: sign(v) })));
  };
  for (const [k, v] of entries) add(k, v);
  add('(bias)', model.b, 'biasrow');
  const more = Object.keys(model.w).length - entries.length;
  if (more > 0) box.append(el('p', { class: 'fine', text: `+ ${more} ord till med mindre vikt.` }));
}

function sigmoidCurve(cv, z) {
  const w = 260; const h = 120; const g = sharp(cv, w, h); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const X = (v) => 10 + (w - 20) * (v + 6) / 12; const Y = (p) => 10 + (h - 30) * (1 - p);
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#0002'; g.beginPath(); g.moveTo(X(0), 5); g.lineTo(X(0), h - 20); g.moveTo(10, Y(0.5)); g.lineTo(w - 10, Y(0.5)); g.stroke();
  g.strokeStyle = '#1f3a5f'; g.lineWidth = 3; g.beginPath(); for (let v = -6; v <= 6; v += 0.1) { const p = ML.sig(v); v === -6 ? g.moveTo(X(v), Y(p)) : g.lineTo(X(v), Y(p)); } g.stroke();
  const zc = Math.max(-6, Math.min(6, z)); g.fillStyle = '#c2410c'; g.beginPath(); g.arc(X(zc), Y(ML.sig(z)), 7, 0, 7); g.fill();
  g.fillStyle = '#4a5578'; g.font = '12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('summa z →', w / 2, h - 5); g.textAlign = 'left'; g.fillText('100 %', 12, 14); g.fillText('0 %', 12, h - 24);
}

function explainSentence(model, text) {
  const r = ML.predictWords(model, text); const z = Math.log(r.p / (1 - r.p));
  const glad = r.p >= 0.5; const conf = glad ? r.p : 1 - r.p;
  const cv = el('canvas', { 'aria-hidden': 'true' }); sigmoidCurve(cv, z);
  return { r, glad, node: el('div', { class: 'card' },
    el('p', { class: 'big-result ' + (glad ? 'glad' : 'sur'), 'aria-live': 'polite' }, `${glad ? '😊 glad' : '😠 sur'} – ${pct(conf)}`),
    el('p', {}, ...r.parts.map((p) => el('span', { class: 'chip ' + (!p.known ? 'zero' : p.weight >= 0 ? 'pos' : 'neg') }, `${p.word} ${p.known ? sign(p.weight) : '0 (okänt)'}`))),
    el('div', { class: 'split' }, el('p', { class: 'explain' }, `Summan: bias ${sign(r.bias)} + orden = ${sign(z)}. Sigmoiden gör om summan till ${pct(r.p)} glad. `,
      el('b', {}, glad ? 'Över 50 % = glad.' : 'Under 50 % = sur.')), cv)) };
}

station({
  id: 'ord', num: 1, emoji: '⚖️', title: 'Ordvikter', sub: 'glad eller sur? varje ord väger',
  state: () => ({ labels: [], model: { w: {}, b: 0 } }),
  steps: [
    { title: 'Märk meningar', terms: ['vikt', 'bias'], render(box, S) {
      const st = S.state; const sent = el('p', { class: 'sentence', 'aria-live': 'polite' }); const cnt = el('p', { class: 'fine' }); const bars = el('div', { class: 'bars' });
      const train = () => { st.model = ML.trainWords(st.labels.map(([t, y]) => ({ text: t, y }))); wordBars(bars, st.model); };
      const show = () => {
        const n = st.labels.length; const nextS = DATA.SENTENCES[n];
        sent.textContent = nextS ? `”${nextS[0]}”` : 'Alla 20 meningar är märkta!';
        gladB.disabled = surB.disabled = !nextS; undo.disabled = !n;
        cnt.textContent = `${n} av 20 märkta${n < 10 ? ` – märk minst 10` : ''}.`;
        if (n >= 10) S.unlock(n < 20 ? 'Märk fler eller gå vidare.' : ''); else S.lock(`Märk ${10 - n} till.`);
      };
      const mark = (y) => { const s = DATA.SENTENCES[st.labels.length]; if (!s) return; st.labels.push([s[0], y]); train(); show(); G.tone(y ? 700 : 330, 0.08, 0.12); };
      const gladB = el('button', { type: 'button', class: 'glad', onclick: () => mark(1) }, '😊 Glad');
      const surB = el('button', { type: 'button', class: 'sur', onclick: () => mark(0) }, '😠 Sur');
      const undo = el('button', { type: 'button', class: 'mini', onclick: () => { st.labels.pop(); train(); show(); } }, '↶ Ångra');
      box.append(
        el('p', { class: 'task' }, 'Är meningen glad eller sur? Du bestämmer – modellen lär sig av dina svar. Se hur orden får vikter efter varje mening.'),
        el('div', { class: 'card' }, sent, el('div', { class: 'labelbtns' }, gladB, surB), el('div', { class: 'toolbar' }, cnt, undo)),
        el('div', { class: 'card' }, el('h3', { text: 'Ordens vikter' }), bars),
        el('div', { class: 'explain', html: '<p><b>Så räknar modellen:</b> varje ord har en <b>vikt</b>. Blå stapel (+) drar mot glad, orange (−) mot sur. Efter varje mening tränar modellen om: orden i glada meningar puttas uppåt, orden i sura nedåt. <b>Bias</b> är startläget innan något ord räknas.</p>' }));
      train(); show();
    } },
    { title: 'Fråga modellen', terms: ['sigmoid'], render(box, S) {
      const st = S.state; const out = el('div', { class: 'stepout' });
      const input = el('input', { type: 'text', 'aria-label': 'Skriv en egen mening', placeholder: 'Skriv en egen mening …', maxlength: '120' });
      const ask = (t) => { const text = (t ?? input.value).trim(); if (!text) return; if (t) input.value = t; out.innerHTML = ''; out.append(explainSentence(st.model, text).node); };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(); });
      box.append(
        el('p', { class: 'task' }, 'Skriv en mening – modellen har aldrig sett den. Vilka ord drar åt vilket håll?'),
        el('div', { class: 'card' }, el('div', { class: 'row' }, input, el('button', { type: 'button', class: 'primary', onclick: () => ask() }, 'Fråga')),
          el('p', { class: 'fine', text: 'Det du skriver stannar på den här enheten.' }),
          el('div', { class: 'suggest' }, ...['Det var en rolig och bra dag', 'Läxan var tråkig och dålig', 'Maten var god igen'].map((t) => el('button', { type: 'button', onclick: () => ask(t) }, t)))),
        out);
      if (!st.labels.length) out.append(el('p', { class: 'explain', text: 'Modellen har inte tränat än – gå tillbaka och märk några meningar.' }));
    } },
    { title: 'Tre saker den inte förstår', render(box, S) {
      const st = S.state;
      const tests = [
        { name: '1. Ett ord den aldrig sett', text: 'Helt fantastiskt', why: (r) => `Orden ”helt” och ”fantastiskt” fanns inte i dina meningar, så deras vikt är <b>0</b> – modellen vet ingenting om dem. Kvar blir bara bias, och svaret hamnar nära 50 % (${pct(r.p)} glad). En människa vet att fantastiskt är positivt; modellen kan bara det den tränat på.` },
        { name: '2. Ironi', text: 'Jag älskar att vänta, bästa dagen', why: (r) => `Sagt med en suck är meningen sur. Men modellen ser bara orden ”älskar” och ”bästa”, som drar mot glad (${pct(r.p)} glad). Ironi kräver att man förstår situationen och tonfallet – det finns inte i orden.` },
        { name: '3. Ordföljden', pair: ['Inte bra utan dålig', 'Inte dålig utan bra'], why: (a, b) => `Meningarna betyder motsatta saker, men modellen ger <b>exakt samma svar</b> (${pct(a.p)} och ${pct(b.p)} glad). Den räknar bara vilka ord som finns – ordföljden syns inte. Stora språkmodeller löser det med attention (station 7).` },
      ];
      box.append(el('p', { class: 'task' }, 'Tryck på en knapp och se vad din modell svarar. Svaren ligger kvar.'));
      for (const t of tests) {
        const out = el('div');
        const b = el('button', { type: 'button', class: 'secondary', onclick: () => {
          out.innerHTML = '';
          if (t.pair) {
            const [a, c] = t.pair.map((s) => ML.predictWords(st.model, s));
            out.append(el('p', {}, ...t.pair.map((s, i) => el('span', { class: 'chip' }, `”${s}” → ${pct([a, c][i].p)} glad`))), el('p', { class: 'explain', html: t.why(a, c) }));
          } else { const e = explainSentence(st.model, t.text); out.append(el('p', {}, `”${t.text}”`), e.node, el('p', { class: 'explain', html: t.why(e.r) })); }
        } }, t.name);
        box.append(el('div', { class: 'card' }, b, out));
      }
    } },
  ],
  quiz: [
    ['Ordet ”superkul” fanns inte i träningsmeningarna. Vilken vikt får det?', '0 – modellen vet ingenting om det', 'Positiv, eftersom det låter glatt', 'Negativ', 'Samma som ordet ”kul”', 'Ett ord modellen aldrig sett har ingen vikt. Den kan bara det den tränat på.', 'Har modellen sett ordet förut?'],
    ['Vad gör sigmoid-funktionen?', 'Gör om en summa till ett tal mellan 0 och 1', 'Räknar hur många ord meningen har', 'Sorterar orden i bokstavsordning', 'Tar bort okända ord', 'Sigmoiden gör om summan av vikterna till en sannolikhet: 0 % till 100 %.'],
    ['”Inte bra utan dålig” och ”Inte dålig utan bra” får samma svar. Varför?', 'Modellen ser bara vilka ord som finns, inte ordföljden', 'Modellen förstår inte ordet ”inte”', 'Meningarna är för korta', 'Det är ett slumpfel', 'En ordviktsmodell räknar orden som en påse ord. Samma ord → samma summa.'],
    ['Vad händer med ordet ”tråkig” när du märker ”Filmen var tråkig” som sur?', 'Vikten flyttas mot sur (minus)', 'Vikten flyttas mot glad (plus)', 'Ordet tas bort', 'Ingenting', 'Orden i en mening som märkts sur puttas nedåt, mot minus.'],
    ['Du märkte meningarna själv. Vad händer om du märker fel med flit?', 'Modellen lär sig fel – den gör som datan säger', 'Modellen märker felet och rättar det', 'Modellen vägrar träna', 'Det spelar ingen roll', 'En modell vet inte vad som är sant. Den lär sig mönstret i datan, också felen.'],
  ],
  now: 'Det här kan du nu: förklara hur en modell väger ord, varför okända ord får vikten 0 och varför ironi och ordföljd lurar den.',
  teacher: { questions: ['Vilka ord fick störst vikt – och varför just de?', 'Om alla märker samma meningar olika – blir modellerna olika? Vad säger det om vem som bestämmer vad en AI tycker?', 'Var i verkligheten används liknande modeller (skräppostfilter, recensioner, moderering)?'],
    lesson: 'Låt halva klassen märka ”Bussen var sen igen” som glad och halva som sur (projektorn i lärarläge). Jämför vikterna för ”igen”. Fem minuter samtal: vem påverkar en AI:s svar, och hur märks det?' },
});
