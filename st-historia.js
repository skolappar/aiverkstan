'use strict';
// Station 7: Historia och framtid – a swipeable timeline from 1943 to today, attention to try with a finger,
// the events in order, and a sober look at quantum computers and encryption.

const TIMELINE = [
  ['1943', 'Den konstgjorda neuronen', 'Warren McCulloch och Walter Pitts beskriver en nervcell som matematik. Hjärnans nervceller tar emot signaler genom synapser och ”tänder” när summan blir stor nog – deras neuron gör samma sak med tal.'],
  ['1958', 'Perceptronen', 'Frank Rosenblatt bygger en neuron med vikter som lär sig av exempel. Det är precis din pixelneuron i station 2.'],
  ['1986', 'Backpropagation', 'David Rumelhart, Geoffrey Hinton och Ronald Williams visar i tidskriften Nature hur felet kan skickas bakåt genom flera lager. Nu kan nät med dolda lager tränas.'],
  ['Tidigt 1990-tal', 'Neurala nätverk i läroböckerna', 'Neurala nätverk blir kurslitteratur, ofta med bilder av synapser och nervceller. Men datorerna är långsamma och datan liten – stora nät går inte att träna.', 'En av dem som gjort appen började med neurala nätverk 1992 – då var det bilder av synapser i boken.'],
  ['2006', '”Deep learning”', 'Hinton och kollegor visar hur nät med många lager kan tränas, ett lager i taget. Ordet djupinlärning sprids.'],
  ['2012', 'AlexNet och grafikkorten', 'Ett djupt nät vinner bildtävlingen ImageNet med 15,3 % fel mot 26,2 % för tvåan. Det tränades i 5–6 dygn på två grafikkort. Parallell räkning gjorde möjligt det som inte gick förut.'],
  ['2017', 'Transformern', 'Google-forskare publicerar ”Attention Is All You Need”. Varje ord tittar på alla andra och väger vilka som hör ihop – attention. Allt läses samtidigt, så modellen kan skalas upp på tusentals grafikkort.'],
  ['2018', 'GPT-1 och BERT', 'OpenAI (juni) och Google (oktober) visar att en transformer som först förtränas på mycket text sedan kan finjusteras för nya uppgifter.'],
  ['2022–', 'Generativ AI för alla', 'ChatGPT släpps den 30 november 2022. Språkmodeller blir något alla kan prova – byggda på samma principer som i den här appen, fast enormt mycket större.'],
];

// made-up attention weights that show the idea; a real transformer learns its own
const ATT = {
  a: { words: ['Katten', 'satt', 'på', 'mattan', 'eftersom', 'den', 'var', 'trött'], focus: { 5: [0.55, 0.05, 0.02, 0.14, 0.04, 0, 0.05, 0.15], 7: [0.42, 0.08, 0.02, 0.06, 0.06, 0.3, 0.06, 0], 1: [0.45, 0, 0.15, 0.3, 0.03, 0.03, 0.02, 0.02] } },
  b: { words: ['Katten', 'satt', 'på', 'mattan', 'eftersom', 'den', 'var', 'mjuk'], focus: { 5: [0.12, 0.04, 0.03, 0.55, 0.04, 0, 0.05, 0.17], 7: [0.06, 0.04, 0.02, 0.45, 0.05, 0.32, 0.06, 0], 1: [0.45, 0, 0.15, 0.3, 0.03, 0.03, 0.02, 0.02] } },
};
function attWeights(s, i) {
  const f = ATT[s].focus[i]; if (f) return f;
  const n = ATT[s].words.length; const w = ATT[s].words.map((_, j) => (j === i ? 0 : 1 / (1 + Math.abs(j - i)))); const t = w.reduce((a, b) => a + b, 0); return w.map((v) => v / t);
}

station({
  id: 'historia', num: 7, emoji: '🕰️', title: 'Historia och framtid', sub: 'från 1943 till i dag – och kvantdatorer',
  state: () => ({ card: 0, sent: 'a', word: 5 }),
  steps: [
    { title: 'Tidslinjen', render(box, S) {
      const st = S.state; const strip = el('div', { class: 'timeline', tabindex: '0', 'aria-label': 'Tidslinje. Svep eller använd piltangenterna.' }); const pos = el('span', { class: 'pos', 'aria-live': 'polite' });
      TIMELINE.forEach(([y, h, t, note]) => strip.append(el('article', { class: 'tcard' }, el('span', { class: 'year', text: y }), el('h4', { text: h }), el('p', { text: t }), note ? el('p', { class: 'note', text: note }) : null)));
      const go = (i, smooth = true) => { st.card = Math.max(0, Math.min(TIMELINE.length - 1, i)); const c = strip.children[st.card]; strip.scrollTo({ left: c.offsetLeft - (strip.clientWidth - c.clientWidth) / 2, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); pos.textContent = `${st.card + 1} / ${TIMELINE.length}`; if (st.card === TIMELINE.length - 1) S.unlock(); };
      let t = 0; strip.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const mid = strip.scrollLeft + strip.clientWidth / 2; let best = 0; [...strip.children].forEach((c, i) => { if (Math.abs(c.offsetLeft + c.clientWidth / 2 - mid) < Math.abs(strip.children[best].offsetLeft + strip.children[best].clientWidth / 2 - mid)) best = i; }); st.card = best; pos.textContent = `${best + 1} / ${TIMELINE.length}`; if (best === TIMELINE.length - 1) S.unlock(); }, 120); });
      strip.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(st.card + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(st.card - 1); } });
      box.append(el('p', { class: 'task' }, 'Svep genom AI:ns historia – eller använd pilarna. Lägg märke till hur länge idéerna fanns innan datorerna hann ikapp.'), strip,
        el('div', { class: 'tnav' }, el('button', { type: 'button', class: 'mini', 'aria-label': 'Föregående', onclick: () => go(st.card - 1) }, '‹'), pos, el('button', { type: 'button', class: 'mini', 'aria-label': 'Nästa på tidslinjen', onclick: () => go(st.card + 1) }, '›')));
      S.lock('Bläddra till slutet.'); requestAnimationFrame(() => go(st.card, false));
    } },
    { title: 'Attention – prova', terms: ['transformer', 'attention'], render(box, S) {
      const st = S.state; const words = el('div', { class: 'words' }); const out = el('p', { class: 'explain', 'aria-live': 'polite' }); const pick = el('div', { class: 'toolbar' });
      const draw = () => {
        const A = ATT[st.sent]; const w = attWeights(st.sent, st.word); words.innerHTML = '';
        A.words.forEach((t, j) => { const b = el('button', { type: 'button', class: j === st.word ? 'from' : '', 'aria-pressed': String(j === st.word), 'aria-label': `${t}${j === st.word ? '' : `, ${pct(w[j])} uppmärksamhet`}`, onclick: () => { st.word = j; draw(); } },
          t, el('span', { class: 'pc', text: j === st.word ? 'tittar' : pct(w[j]) }), j === st.word ? null : el('span', { class: 'att', style: `transform:scaleX(${Math.min(1, w[j] / 0.55)})` })); words.append(b); });
        const best = w.indexOf(Math.max(...w)); const from = A.words[st.word];
        out.innerHTML = st.word === 5 ? `Ordet <b>”den”</b> tittar mest på <b>”${A.words[best]}”</b> (${pct(w[best])}). ${st.sent === 'a' ? 'Det är katten som är trött.' : 'Det är mattan som är mjuk.'} Byt mening och se vad som händer.` : `<b>”${from}”</b> tittar mest på <b>”${A.words[best]}”</b> (${pct(w[best])}). Tryck på ”den” för det intressanta fallet.`;
        pick.innerHTML = ''; for (const [k, t] of [['a', '… den var trött'], ['b', '… den var mjuk']]) pick.append(el('button', { type: 'button', class: st.sent === k ? 'primary' : 'secondary', onclick: () => { st.sent = k; st.word = 5; draw(); } }, t));
      };
      box.append(el('p', { class: 'task' }, 'Tryck på ett ord. Staplarna visar hur mycket ordet ”tittar” på vart och ett av de andra.'), pick, el('div', { class: 'card' }, words, out),
        el('div', { class: 'explain', html: '<p>I station 1 såg din modell bara en påse ord – ordföljd och sammanhang fanns inte. <b>Attention</b> låter varje ord väga alla andra: ”den” får sin betydelse av ”katten” eller ”mattan” beroende på resten av meningen. En <b>transformer</b> gör det i många lager samtidigt, för alla ord på en gång, och därför går den att skala upp.</p><p class="fine">Procenten här är påhittade för att visa idén. I en riktig transformer lär sig modellen sina egna vikter under träningen.</p>' }));
      draw();
    } },
    { title: 'Lägg i ordning', render(box, S) {
      S.lock('Lägg händelserna i ordning.');
      const ev = ['Den konstgjorda neuronen beskrivs', 'Perceptronen lär sig av exempel', 'Backpropagation tränar flera lager', 'AlexNet vinner med grafikkort', 'Transformern och attention', 'ChatGPT släpps för alla'];
      box.append(el('p', { class: 'task' }, 'Vilken ordning hände det i? Dra raderna eller använd pilarna, och tryck Rätta.'),
        orderGame(ev.map((t, i) => ({ text: t, rank: i })), (first, fb) => { fb.className = 'feedback ok'; fb.textContent = `${first ? 'Rätt på första försöket!' : 'Rätt!'} 1943, 1958, 1986, 2012, 2017, 2022. Idéerna fanns länge – det var datakraft och data som saknades.`; G.right(); S.unlock(); }));
    } },
    { title: 'Kvantdatorer och kryptering', render(box, S) {
      const rows = [
        ['AI kan i dag knäcka krypteringen som skyddar bankappar och meddelanden.', false, 'Nej. Krypteringen bygger på matematiska problem som tar orimligt lång tid att lösa – också för AI. AI gör inte matematiken lättare.'],
        ['En tillräckligt stor kvantdator skulle kunna knäcka RSA och elliptiska kurvor.', true, 'Ja. Peter Shor visade 1994 en algoritm för kvantdatorer som löser just de problem RSA och elliptiska kurvor vilar på. Dagens kvantdatorer är långt ifrån stora nog.'],
        ['Det finns redan standarder för kryptering som ska tåla kvantdatorer.', true, 'Ja. NIST i USA godkände i augusti 2024 de första: ML-KEM för att utbyta nycklar och ML-DSA för digitala signaturer (och SLH-DSA).'],
        ['Postkvantkryptografi bygger på AI.', false, 'Nej, det är matematik: problem i så kallade gitter och hashfunktioner, som inte heller kvantdatorer vet hur man löser snabbt.'],
      ];
      let left = rows.length; S.lock('Svara på alla fyra.');
      box.append(el('p', { class: 'task' }, 'Sant eller falskt? Ett vanligt missförstånd är att AI hotar all kryptering. Vad stämmer?'),
        el('div', { class: 'tf' }, rows.map(([q, truth, why]) => {
          const fb = el('p', { class: 'feedback', 'aria-live': 'polite' }); let done = false;
          const ans = (said) => { if (done) return; const ok = said === truth; if (ok) { done = true; left--; [t, f].forEach((b) => { b.disabled = true; }); G.feedback(fb, true, `Rätt! ${why}`); if (!left) S.unlock(); } else { G.feedback(fb, false, 'Inte riktigt – tänk efter en gång till.'); window.skolappar?.event?.('hint'); } };
          const t = el('button', { type: 'button', class: 'secondary', onclick: () => ans(true) }, '✔ Sant'); const f = el('button', { type: 'button', class: 'secondary', onclick: () => ans(false) }, '✘ Falskt');
          return el('div', { class: 'tfrow' }, el('p', { text: q }), el('div', { class: 'row' }, t, f), fb);
        })),
        el('div', { class: 'explain', html: '<p><b>Hotet är kvantdatorer, inte AI.</b> Svaret är också matematik: nya algoritmer som byts in i webbläsare, banker och mobiler under de kommande åren. AI:s roll här är mindre – den kan hjälpa till att hitta programmeringsfel i hur krypteringen byggts in, och hjälpa matematiker att pröva idéer.</p>' }));
    } },
  ],
  quiz: [
    ['Vilket år beskrev McCulloch och Pitts den konstgjorda neuronen?', '1943', '1958', '1986', '2012', 'Den första matematiska modellen av en nervcell kom 1943 – inspirerad av hjärnans synapser.'],
    ['Vad gjorde AlexNet möjligt 2012?', 'Grafikkort som räknar parallellt – och mycket bilddata', 'En ny sorts kvantdator', 'Att man slutade använda vikter', 'Internet blev snabbare', 'Nätet tränades på två grafikkort. Parallell räkning gjorde stora nät möjliga.'],
    ['Vad gör attention i en transformer?', 'Varje ord väger alla andra ord och ser vilka som hör ihop', 'Modellen läser ett ord i taget och glömmer resten', 'Den räknar hur många ord som finns', 'Den markerar viktiga ord i fetstil', 'Så får ”den” sin betydelse av rätt ord i meningen.'],
    ['Vad hotar dagens kryptering på sikt?', 'Stora kvantdatorer med Shors algoritm', 'AI-chattbottar', 'Snabbare internet', 'Fler grafikkort', 'AI gör inte matematiken lättare. Kvantdatorer skulle kunna lösa just de problem RSA bygger på.', 'Vilken sorts dator gäller Shors algoritm?'],
    ['Vad är ML-KEM?', 'En standard för kryptering som ska tåla kvantdatorer (NIST 2024)', 'En stor språkmodell', 'Ett sätt att träna AI snabbare', 'En kvantdator', 'NIST godkände ML-KEM och ML-DSA i augusti 2024 – postkvantkryptografi.'],
    ['Vad publicerades 2017 i ”Attention Is All You Need”?', 'Transformern', 'Perceptronen', 'Backpropagation', 'ChatGPT', 'Transformern är grunden för dagens språkmodeller.'],
  ],
  now: 'Det här kan du nu: berätta hur AI utvecklats från 1943 till i dag, förklara attention i en mening och skilja på hotet från kvantdatorer och myten om AI som kodknäckare.',
  teacher: { questions: ['Perceptronen fanns 1958 men genombrottet kom 2012. Vad hände däremellan?', 'Varför tror många att AI hotar krypteringen? Vad är det som faktiskt hotar den?', 'Vilken teknik i dag kan vara ”1958” – en idé som väntar på att datorerna ska hinna ikapp?'],
    lesson: 'Visa tidslinjen på projektorn och låt eleverna para ihop varje år med en station i appen (1958 = station 2, 2017 = attention). Gör sant-eller-falskt om kryptering tillsammans – låt klassen rösta innan ni svarar.',
    extra: 'Årtal och källor: se Källor. NIST:s standarder FIPS 203, 204 och 205 publicerades i augusti 2024.' },
});
