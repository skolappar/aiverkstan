'use strict';
// Station 5: Hur mycket data? From the pupil's 20 sentences to trillions of tokens, as shelf metres of books.
// Every number has a source and a year (content.js, SOURCES); "ungefär" where it is an estimate.

const BOOK_WORDS = 100000; const BOOK_CM = 3; const WPM = 238; const WORDS_PER_TOKEN = 0.75; const EARTH_KM = 40075;
const myWords = DATA.SENTENCES.reduce((a, [s]) => a + s.split(/\s+/).length, 0);
const LEVELS = [
  { name: 'Dina 20 meningar', words: myWords, src: 'Station 1 i den här appen.', note: 'Det räckte för en modell med några tiotal vikter.' },
  { name: 'En roman', words: 100000, src: 'Wikipedia, ”Word count”: en roman är oftast cirka 60 000–100 000 ord.', approx: true },
  { name: 'Allt du läser under ett liv', words: WPM * 60 * 365 * 60, src: 'Räkneexempel: en timme om dagen i 60 år, 238 ord i minuten (Brysbaert 2019).', approx: true },
  { name: 'Hela engelska Wikipedia', words: 5e9, src: 'Wikipedia, ”Size of Wikipedia”: över 5 miljarder ord i september 2025.' },
  { name: 'GPT-3 (2020)', tokens: 300e9, src: 'Brown m.fl. 2020: 300 miljarder tokens.' },
  { name: 'Llama 3.1 (2024)', tokens: 15e12, src: 'Metas modellkort, juli 2024: cirka 15 biljoner tokens.' },
  { name: 'Qwen3 (2025)', tokens: 36e12, src: 'Qwen3 Technical Report, maj 2025: 36 biljoner tokens.' },
];
for (const L of LEVELS) { if (L.tokens) { L.words = L.tokens * WORDS_PER_TOKEN; L.approx = true; } L.m = L.words / BOOK_WORDS * BOOK_CM / 100; }

const sup = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function pow10(n) { if (n < 1000) return num(n); const e = Math.floor(Math.log10(n)); const m = n / 10 ** e; return `${num(m, m < 10 && m % 1 ? 1 : 0)} · 10${String(e).split('').map((c) => sup[c]).join('')}`; }
function bigWords(n) {
  if (n >= 1e12) return `${num(n / 1e12, n < 1e13 ? 1 : 0)} biljoner`; if (n >= 1e9) return `${num(n / 1e9, n < 1e10 ? 1 : 0)} miljarder`;
  if (n >= 1e6) return `${num(n / 1e6, 0)} miljoner`; return num(Math.round(n));
}
function length(m) {
  if (m >= 1000) return `${num(m / 1000, m < 10000 ? 1 : 0)} km`; if (m >= 1) return `${num(m, m < 10 ? 1 : 0)} m`; if (m >= 0.01) return `${num(m * 100, 1)} cm`; return `${num(m * 1000, 2)} mm`;
}
function readTime(words) {
  const min = words / WPM; const h = min / 60; const d = h / 24; const y = d / 365.25;
  if (y >= 1) return `${y >= 100 ? num(Math.round(y / 100) * 100) : num(y, y < 10 ? 1 : 0)} år`; if (d >= 1) return `${num(d, 0)} dygn`; if (h >= 1) return `${num(h, 0)} timmar`; return `${num(Math.max(1, min), 0)} minut${min >= 1.5 ? 'er' : ''}`;
}
const shelfPct = (m) => Math.max(0.5, Math.min(100, (Math.log10(m) + 5) / 12 * 100));
function levelCard(L) {
  const round = L.m >= 100000 ? ` – ${num(L.m / 1000 / EARTH_KM * 100, 0)} % av vägen runt jorden` : '';
  return el('div', { class: 'level' }, el('h4', { text: L.name }),
    el('p', {}, el('span', { class: 'big', text: `${L.approx ? 'ungefär ' : ''}${length(L.m)}` }), ` bokhylla${round}`),
    el('div', { class: 'shelf', role: 'img', 'aria-label': `Bokhylla på ${length(L.m)} (logaritmisk skala)` }, el('i', { style: `width:${shelfPct(L.m)}%` })),
    el('p', {}, `${L.tokens ? `${bigWords(L.tokens)} tokens ≈ ` : ''}${bigWords(L.words)} ord${L.words >= 1e6 ? ` (${pow10(L.words)})` : ''} ≈ ${L.words < BOOK_WORDS * 0.95 ? 'en bråkdel av en bok' : L.words < BOOK_WORDS * 1.5 ? 'en bok' : `${bigWords(L.words / BOOK_WORDS)} böcker`}. Att läsa allt dygnet runt: ${readTime(L.words)}.`),
    L.note ? el('p', { class: 'fine', text: L.note }) : null, el('p', { class: 'src', text: `Källa: ${L.src}` }));
}

station({
  id: 'mangd', num: 5, emoji: '📚', title: 'Hur mycket data?', sub: 'från 20 meningar till biljoner ord',
  state: () => ({ guess: null, shown: 1, gpus: 4 }),
  steps: [
    { title: 'Gissa först', terms: ['token'], render(box, S) {
      const st = S.state; const opts = [1, 10, 100, 1000, 10000, 100000]; const q = LEVELS[LEVELS.length - 1];
      const range = el('input', { type: 'range', min: '0', max: '5', step: '1', value: String(st.guess ?? 2), 'aria-label': 'Din gissning: bokhyllans längd' });
      const out = el('output', {}); const res = el('div'); let pointer = false;
      const label = () => { out.textContent = `${num(opts[+range.value])} km`; };
      const commit = () => {
        st.guess = +range.value; const ans = q.m / 1000; const best = opts.reduce((b, o) => (Math.abs(Math.log10(o) - Math.log10(ans)) < Math.abs(Math.log10(b) - Math.log10(ans)) ? o : b), 1);
        const ok = opts[st.guess] === best; res.innerHTML = '';
        res.append(el('div', { class: 'card' }, el('p', { class: 'big-result ' + (ok ? 'yes' : 'no') }, `${ok ? '✓ Nära!' : 'Inte riktigt.'} Svaret: ungefär ${num(Math.round(ans / 100) * 100)} km`),
          el('p', {}, `Du gissade ${num(opts[st.guess])} km. Qwen3 tränades på 36 biljoner tokens – ungefär 27 biljoner ord. Som böcker på 100 000 ord och 3 cm blir det cirka 270 miljoner böcker: en hylla på omkring ${num(Math.round(ans / 100) * 100)} km, ungefär en femtedel av vägen runt jorden (40 075 km).`),
          el('p', { class: 'fine', text: 'Källa: Qwen3 Technical Report (2025). En token är ett ord eller en orddel – på engelska ungefär ¾ ord (OpenAI). Bokens tjocklek är ett antagande.' })));
        if (ok) G.right(); else G.wrong(); S.unlock();
      };
      range.addEventListener('input', label); range.addEventListener('pointerdown', () => { pointer = true; });
      range.addEventListener('change', () => { if (pointer) { pointer = false; commit(); } });
      range.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(); });
      box.append(el('p', { class: 'task' }, 'En stor språkmodell från 2025, Qwen3, tränades på 36 biljoner tokens text. Om allt trycktes som vanliga böcker och ställdes i en enda bokhylla – hur lång blir hyllan?'),
        el('div', { class: 'card' }, el('label', { class: 'slider' }, el('span', {}, 'Min gissning: ', out), range),
          el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: commit }, 'Det är min gissning'), el('span', { class: 'fine', text: 'Dra och släpp – eller välj med piltangenterna och tryck Enter.' }))), res);
      label(); if (st.guess !== null) commit(); else S.lock('Gissa först.');
    } },
    { title: 'Från 20 meningar till biljoner', terms: ['parameter'], render(box, S) {
      const st = S.state; const list = el('div', { class: 'levels' }); const more = el('button', { type: 'button', class: 'primary' });
      const draw = () => {
        list.innerHTML = ''; LEVELS.slice(0, st.shown).forEach((L) => list.append(levelCard(L)));
        more.hidden = st.shown >= LEVELS.length; more.textContent = `Nästa nivå: ${LEVELS[st.shown]?.name || ''} ↓`;
        if (st.shown >= LEVELS.length) S.unlock(); else S.lock('Visa alla nivåer.');
      };
      more.onclick = () => { st.shown++; draw(); list.lastChild.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); };
      box.append(el('p', { class: 'task' }, 'Samma princip som din ordviktsmodell – men med mer text. Hur mycket mer? En bok med 100 000 ord räknas som 3 cm i hyllan.'),
        el('p', { class: 'fine', text: 'Staplarna har logaritmisk skala: varje steg åt höger är tio gånger längre.' }), list, el('div', { class: 'toolbar' }, more),
        el('div', { class: 'explain', html: '<p>Ingen människa hinner läsa ens en promille av det en stor språkmodell tränas på. Men modellen <i>förstår</i> inte texten som du gör: den har lärt sig vilka tokens som brukar följa på vilka – med miljarder <b>parametrar</b> (vikter), där din modell hade några tiotal.</p>' }));
      draw();
    } },
    { title: 'Datorkraft och el', render(box, S) {
      const st = S.state; const opts = [1, 10, 100, 1000, 16000];
      const t0 = performance.now(); for (let k = 0; k < 10; k++) ML.trainWords(DATA.SENTENCES.map(([t, y]) => ({ text: t, y }))); const myMs = (performance.now() - t0) / 10;
      const range = el('input', { type: 'range', min: '0', max: '4', step: '1', value: String(st.gpus), 'aria-label': 'Antal grafikkort' }); const out = el('output'); const res = el('p', { class: 'big-result', 'aria-live': 'polite' });
      const show = () => { st.gpus = +range.value; const n = opts[st.gpus]; out.textContent = num(n); const h = 30.84e6 / n; const d = h / 24; res.textContent = d > 730 ? `ungefär ${num(Math.round(d / 365.25))} år` : `ungefär ${num(Math.round(d))} dygn`; };
      range.addEventListener('input', show);
      const kwh = 39.3e6 * 0.7;
      box.append(el('p', { class: 'task' }, 'Din modell i station 1 tränade på ' + num(myMs, myMs < 10 ? 2 : 0) + ' millisekunder i den här webbläsaren. Hur länge räknade de stora?'),
        el('div', { class: 'card' }, el('h3', { text: 'Llama 3.1 405B: 30,84 miljoner GPU-timmar' }),
          el('label', { class: 'slider' }, el('span', {}, 'Om träningen delas på ', out, ' grafikkort tar den'), range), res,
          el('p', { class: 'fine', text: 'Meta körde träningen på över 16 000 grafikkort av typen H100. Räkningen här antar att alla räknar hela tiden – i verkligheten blir det lite längre. Källa: Metas modellkort och blogg, juli 2024.' })),
        el('div', { class: 'card' }, el('h3', { text: 'El och utsläpp' }),
          el('div', { class: 'stats' },
            el('div', { class: 'stat' }, el('b', { text: `högst ${num(kwh / 1e6, 1)} GWh` }), el('small', { text: 'el till grafikkorten, alla tre Llama 3.1-storlekarna (39,3 milj. GPU-timmar × 700 W)' })),
            el('div', { class: 'stat' }, el('b', { text: `≈ ${num(Math.round(kwh / 20000 / 25) * 25)} villor` }), el('small', { text: 'med elvärme använder lika mycket på ett år (20 000 kWh var)' })),
            el('div', { class: 'stat' }, el('b', { text: '11 390 ton CO₂e' }), el('small', { text: 'Metas uppskattning för träningen (platsbaserat)' }))),
          el('p', { class: 'fine', text: 'Elen är en övre gräns för själva korten – kylning och resten av datorhallen ingår inte. Meta köper förnybar el och anger 0 ton räknat marknadsbaserat. Källor: Metas modellkort (2024), Energimarknadsinspektionens typkund för villa med elvärme.' })),
        el('div', { class: 'explain', html: '<p>Varför går det alls? För att grafikkort räknar tusentals multiplikationer <b>parallellt</b> – samma sorts räkning som i din pixelneuron, vikter gånger pixlar, fast biljoner gånger om. Det var just grafikkorten som gjorde djupinlärningen möjlig kring 2012 (station 7).</p>' }));
      show();
    } },
  ],
  quiz: [
    ['Vad är en token?', 'Ett ord eller en del av ett ord som modellen läser i taget', 'En hel bok', 'En bild', 'Ett lösenord', 'Språkmodeller delar texten i tokens. På engelska är en token ungefär ¾ ord.'],
    ['Ungefär hur lång blir bokhyllan av Qwen3:s träningstext (36 biljoner tokens)?', 'Omkring 8 000 km', 'Omkring 8 km', 'Omkring 800 m', 'Runt hela jorden tio gånger', 'Cirka 270 miljoner böcker à 3 cm – ungefär en femtedel av vägen runt jorden.', 'Tänk: biljoner ord, 100 000 ord per bok, 3 cm per bok.'],
    ['Hur skrivs 15 biljoner i grundpotensform?', '1,5 · 10¹³', '1,5 · 10¹²', '15 · 10⁹', '1,5 · 10¹⁵', 'En biljon = 10¹². 15 biljoner = 15 · 10¹² = 1,5 · 10¹³.', 'En biljon är en etta med tolv nollor.'],
    ['Varför kan stora modeller tränas alls?', 'Grafikkort räknar väldigt många multiplikationer parallellt', 'De tränas av människor för hand', 'De läser bara sammanfattningar', 'Moderna datorer behöver ingen el', 'Samma räkning som i pixelneuronen – vikter gånger indata – fast på tusentals grafikkort samtidigt.'],
    ['Varför står det ”ungefär” vid bokhyllan?', 'Bokens tjocklek och ord per token är uppskattningar', 'Siffrorna är påhittade', 'Ingen vet hur långa böcker är', 'För att det låter bättre', 'Antalet tokens kommer från rapporterna; omräkningen till böcker bygger på antaganden.'],
  ],
  now: 'Det här kan du nu: jämföra datamängder med grundpotensform, förklara vad en token är och resonera om datorkraft och el bakom stora modeller.',
  teacher: { questions: ['Vad betyder det att en modell ”läst” mer än någon människa kan – betyder det att den vet mer?', 'Vems text finns i träningsdatan? Vems saknas?', 'Är elanvändningen för att träna en modell stor eller liten? Jämfört med vad?'],
    lesson: 'Börja med gissningen i steg 1 – låt alla skriva sin gissning på ett papper innan ni visar svaret. Gå igenom nivåerna tillsammans och räkna om en av dem i grundpotensform på tavlan (MA.7-9.1.3). Avsluta med frågan om el och vad som är värt den.',
    extra: 'Alla siffror har källa och årtal under Källor. Tokens till ord: ¾ ord per token gäller engelska (OpenAI); bokens tjocklek (3 cm per 100 000 ord) är ett antagande.' },
});
