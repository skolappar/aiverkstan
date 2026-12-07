'use strict';
// Station 6: Träna din egen modell – pre-training, fine-tuning and prompting; LoRA; distillation as a game;
// data as question/answer pairs; the six steps; the tools that exist today (checked December 2026).

const JSONL = `{"messages": [{"role": "user", "content": "Vad är fotosyntes?"},
  {"role": "assistant", "content": "Växter gör socker av koldioxid och vatten med hjälp av solljus. Syre blir över."}]}
{"messages": [{"role": "user", "content": "Vad är en vikt i en AI-modell?"},
  {"role": "assistant", "content": "Ett tal som säger hur mycket något i indatan påverkar svaret."}]}`;

function distillSetup() {
  const teacher = ML.makeNet(49, 8, 21); const tr = DATA.many(80, 21, { noise: 1 }); const r = ML.rng(21);
  for (let e = 0; e < 60; e++) ML.epoch(teacher, tr, 1, r);
  return { teacher, pool: DATA.many(40, 33, { noise: 1 }), test: DATA.many(40, 44, { noise: 1 }), student: ML.makeNet(49, 0), asked: [], r: ML.rng(5) };
}

station({
  id: 'egen', num: 6, emoji: '🛠️', title: 'Träna din egen modell', sub: 'finjustering, LoRA och destillering',
  state: () => ({ dist: null }),
  steps: [
    { title: 'Tre sätt', terms: ['fortraning', 'finjustering'], render(box, S) {
      S.lock('Sortera alla kort.');
      const items = [
        { text: 'Lära en helt ny modell språk och allmänbildning från biljoner ord', group: 'pre', why: 'Det är förträning – den stora, dyra grundutbildningen.', hint: 'Biljoner ord från noll – vilket steg är så stort?' },
        { text: 'Bygga en grundmodell med tusentals grafikkort i flera månader', group: 'pre', why: 'Så mycket datorkraft krävs bara för förträning.', hint: 'Tusentals grafikkort i månader – det är det största steget.' },
        { text: 'Lära en färdig modell en skolas sätt att ge återkoppling, med 2 000 egna exempel', group: 'fine', why: 'Egna exempel som tränar vidare en färdig modell = finjustering.', hint: 'Vikterna ändras, men med få exempel och en färdig modell.' },
        { text: 'Få en färdig modell att alltid svara i ett visst format, med egna fråga–svar-par', group: 'fine', why: 'Fråga–svar-par som tränar vidare = finjustering.', hint: 'Ändras modellens vikter? Ja – men den var redan färdig.' },
        { text: 'Skriva ”Svara kort och på enkel svenska” före frågan', group: 'prompt', why: 'Ingen träning alls – bara en instruktion i frågan.', hint: 'Ändras några vikter när du skriver en instruktion?' },
        { text: 'Klistra in skolans regler i frågan och be modellen svara utifrån dem', group: 'prompt', why: 'Texten följer med frågan; modellen ändras inte.', hint: 'Tränas modellen om – eller får den bara mer text i frågan?' },
      ];
      box.append(el('p', { class: 'task' }, 'Dra varje kort till rätt grupp – eller tryck på kortet och sedan på gruppen. Ett kort räknas när du släpper det.'),
        sortGame(ML.shuffled(items, ML.rng(2)), [
          { id: 'pre', name: '1. Förträning', sub: 'som en utbildning: lär sig allt från början' },
          { id: 'fine', name: '2. Finjustering', sub: 'som en specialisering: tränar vidare på egna exempel' },
          { id: 'prompt', name: '3. Prompt', sub: 'som en instruktion: ingen träning, bara text i frågan' },
        ], (clean, fb) => { fb.className = 'feedback ok'; fb.innerHTML = clean ? 'Alla rätt på första försöket! Förträning ändrar allt, finjustering ändrar lite, en prompt ändrar ingenting i modellen.' : 'Klart! Förträning ändrar allt, finjustering ändrar lite, en prompt ändrar ingenting i modellen.'; G.right(); S.unlock(); }),
        el('div', { class: 'explain', html: '<p>Prova alltid en bra prompt först – den är gratis. Finjustera när du har många bra exempel på exakt det du vill ha och prompten inte räcker. Förträna gör nästan bara stora företag och forskningslabb.</p>' }));
    } },
    { title: 'LoRA – små tilläggsvikter', terms: ['lora'], render(box, S) {
      const ds = [1024, 2048, 4096, 8192]; const rs = [1, 2, 4, 8, 16, 32, 64];
      const dIn = el('input', { type: 'range', min: '0', max: '3', step: '1', value: '2', 'aria-label': 'Matrisens storlek' }); const rIn = el('input', { type: 'range', min: '0', max: '6', step: '1', value: '3', 'aria-label': 'Rang (bredd på tilläggen)' });
      const dOut = el('output'); const rOut = el('output'); const pic = el('div', { class: 'lora', 'aria-hidden': 'true' }); const res = el('div', { class: 'stats' });
      const show = () => {
        const d = ds[+dIn.value]; const r = rs[+rIn.value]; dOut.textContent = `${num(d)} × ${num(d)}`; rOut.textContent = num(r);
        const full = d * d; const lora = 2 * d * r; const W = Math.min(120, Math.floor((pic.clientWidth || 300) - 60) / 2.4); const t = Math.max(3, Math.round(W * r / d * 8));
        const part = (cls, w, h, inner, cap) => el('figure', {}, el('div', { class: cls, style: `width:${w}px;height:${h}px` }, inner), el('figcaption', { text: cap }));
        pic.innerHTML = ''; pic.append(part('mat', W, W, '🔒', 'låsta vikter'), el('b', { text: '+' }),
          part('ab', t, W, '', 'B'), el('b', { text: '×' }), part('ab', W, t, '', 'A'));
        res.innerHTML = '';
        for (const [v, s] of [[num(full), 'vikter i matrisen (låsta)'], [num(lora), 'tränas med LoRA'], [`${num(lora / full * 100, lora / full < 0.01 ? 2 : 1)} %`, 'andel som tränas']]) res.append(el('div', { class: 'stat' }, el('b', { text: v }), el('small', { text: s })));
      };
      dIn.addEventListener('input', show); rIn.addEventListener('input', show);
      box.append(el('p', { class: 'task' }, 'En språkmodell består av stora matriser med vikter. Att träna om alla kräver många grafikkort. LoRA låser dem och tränar bara två smala tillägg. Dra i reglagen.'),
        el('div', { class: 'card' }, pic, el('label', { class: 'slider' }, el('span', {}, 'Matrisens storlek: ', dOut), dIn), el('label', { class: 'slider' }, el('span', {}, 'Rang – tilläggens bredd: ', rOut), rIn), res),
        el('div', { class: 'explain', html: '<p><b>LoRA</b> (Hu m.fl., 2021): de stora vikterna låses. Bredvid tränas två smala matriser, B och A, vars produkt läggs till. Med rang 8 i en matris på 4 096 × 4 096 tränas under en halv procent av vikterna – och tillägget blir en liten fil som kan bytas.</p><p><b>QLoRA</b> (Dettmers m.fl., 2023) lagrar dessutom den låsta modellen med 4 bitar per vikt i stället för 16. Då räckte ett enda grafikkort med 48 GB minne för att finjustera en modell med 65 miljarder parametrar.</p>' }));
      show();
    } },
    { title: 'Destillering – ett spel', terms: ['destillering'], render(box, S) {
      const st = S.state; if (!st.dist) st.dist = distillSetup(); const D = st.dist; const area = el('div'); const answers = el('div', { class: 'thumbs' });
      const teachAcc = ML.evaluate(D.teacher, D.test).acc;
      const draw = () => {
        const sAcc = ML.evaluate(D.student, D.test).acc; area.innerHTML = '';
        area.append(el('div', { class: 'stats' },
          el('div', { class: 'stat' }, el('b', { text: pct(teachAcc) }), el('small', { text: `läraren rätt på 40 nya bilder · ${num(ML.countWeights(D.teacher))} vikter` })),
          el('div', { class: 'stat' }, el('b', { text: D.asked.length ? pct(sAcc) : '–' }), el('small', { text: `eleven rätt · ${num(ML.countWeights(D.student))} vikter` })),
          el('div', { class: 'stat' }, el('b', { text: `${D.asked.length} av ${D.pool.length}` }), el('small', { text: 'bilder läraren svarat på' }))),
          D.asked.length >= 20 ? el('p', { class: 'explain', html: `Eleven har <b>${num(ML.countWeights(D.student))}</b> vikter mot lärarens <b>${num(ML.countWeights(D.teacher))}</b> – ungefär ${Math.round(ML.countWeights(D.teacher) / ML.countWeights(D.student))} gånger mindre, och lika mycket snabbare och billigare att köra. Ändå får den ${pct(sAcc)} rätt mot lärarens ${pct(teachAcc)}. Ingen människa behövde märka en enda bild: läraren gjorde det.` }) : null);
      };
      const ask = () => {
        const batch = D.pool.slice(D.asked.length, D.asked.length + 10); if (!batch.length) return;
        answers.innerHTML = '';
        for (const ex of batch) { const p = ML.forward(D.teacher, ex.x).p; D.asked.push({ x: ex.x, p }); answers.append(thumb(ex.x, { text: `1:a ${pct(p)}`, cls: p >= 0.5 ? 'yes' : 'no' }, 7, 44)); }
        for (let e = 0; e < 30; e++) for (const a of ML.shuffled(D.asked, D.r)) ML.learnSoft(D.student, a.x, a.p, 0.5);
        btn.disabled = D.asked.length >= D.pool.length; if (D.asked.length >= 20) S.unlock(); draw();
      };
      const btn = el('button', { type: 'button', class: 'primary', onclick: ask }, 'Läraren svarar på 10 nya bilder');
      box.append(el('p', { class: 'task' }, 'En stor lärarmodell (ett nät med dolt lager, tränat på 80 märkta bilder) svarar på omärkta bilder. En liten elevmodell – en enda neuron – lär sig av lärarens svar och sannolikheter.'),
        el('div', { class: 'card' }, el('div', { class: 'toolbar' }, btn), el('p', { class: 'fine', text: 'Lärarens svar (eleven tränar på procenten, inte bara ja/nej):' }), answers, area),
        el('div', { class: 'explain', html: '<p><b>Destillering</b> (Hinton, Vinyals & Dean, 2015): eleven lär sig inte bara lärarens svar utan hur säker läraren är. ”1:a – 60 %” säger mer än bara ”1:a”. Så görs små, snabba modeller som fungerar på en mobil – nästan lika bra som den stora, inom sitt område.</p>' }));
      if (D.asked.length) draw(); else S.lock('Låt läraren svara minst två gånger.');
    } },
    { title: 'Data och sex steg', render(box, S) {
      S.lock('Lägg stegen i ordning.');
      const steps = ['Bestäm målet: vad ska modellen bli bra på?', 'Samla data: fråga–svar-par som visar exakt det du vill ha', 'Städa och dela upp: träning, validering och test', 'Träna: finjustera, gärna med LoRA', 'Utvärdera mot valideringsdata – och mot grundmodellen utan finjustering', 'Driftsätt och följ upp: hur fungerar den på riktigt?'];
      box.append(el('p', { class: 'task' }, 'Finjusteringsdata är ofta en fil med en rad per exempel (JSONL): en fråga och svaret du vill ha.'),
        el('pre', { class: 'code', 'aria-label': 'Exempel på JSONL-data' }, JSONL),
        el('p', { class: 'task' }, 'Lägg de sex stegen i rätt ordning. Dra raderna eller använd pilarna.'),
        orderGame(steps.map((t, i) => ({ text: t, rank: i })), (first, fb) => { fb.className = 'feedback ok'; fb.textContent = `${first ? 'Rätt på första försöket!' : 'Rätt!'} Lägg märke till steg 5: en finjusterad modell måste jämföras med grundmodellen – annars vet man inte om träningen hjälpte.`; G.right(); S.unlock(); }));
    } },
    { title: 'Verktygen som finns', render(box) {
      const P = [
        ['Unsloth', 'Öppen källkod. Snabb finjustering med LoRA och QLoRA som kräver lite grafikminne – många modeller går att finjustera på ett enda grafikkort.'],
        ['Hugging Face TRL', 'Öppen källkod. Ett bibliotek med färdiga tränare för finjustering. (Hugging Face AutoTrain underhålls inte längre.)'],
        ['Axolotl', 'Öppen källkod. Finjustering som styrs av en inställningsfil, med LoRA, QLoRA och full träning.'],
        ['LlamaFactory', 'Öppen källkod (tidigare LLaMA-Factory). Finjustering av över hundra modeller, även via ett webbgränssnitt.'],
        ['Google Cloud', 'Finjustering av Gemini-modeller i molnet. Vertex AI ingår sedan april 2026 i Gemini Enterprise Agent Platform.'],
        ['Amazon Bedrock och SageMaker AI', 'Finjustering av utvalda modeller i Amazons moln.'],
        ['Together AI', 'Finjustering av öppna modeller i molnet, med LoRA som standard.'],
        ['Fireworks AI', 'Finjustering av öppna modeller i molnet, med LoRA.'],
      ];
      box.append(el('p', { class: 'task' }, 'Vill du prova på riktigt? De här verktygen finns (kontrollerat december 2026). Ingen rangordning – de öppna först, sedan molntjänster.'),
        el('div', { class: 'platforms' }, P.map(([n, t]) => el('div', { class: 'platform' }, el('b', { text: n }), el('span', { text: t })))),
        el('p', { class: 'fine', text: 'Ändrat nyligen: OpenAI meddelade i maj 2026 att deras finjusteringstjänst avvecklas och inte tar emot nya användare, och Mistral AI har märkt sin finjustering som utfasad. Tjänster ändras snabbt – kolla alltid det senaste.' }),
        el('div', { class: 'explain', html: '<p>Tänk på: data du tränar på kan komma tillbaka i svaren. Använd aldrig personuppgifter, prov med elevsvar eller annat känsligt i träningsdata utan lov – och läs vad tjänsten gör med din data.</p>' }));
    } },
  ],
  quiz: [
    ['Vad är skillnaden mellan finjustering och en prompt?', 'Finjustering ändrar modellens vikter, en prompt gör det inte', 'Det är samma sak', 'En prompt ändrar alla vikter', 'Finjustering kräver ingen data', 'En prompt är bara text i frågan. Finjustering tränar vidare och ändrar vikterna.', 'Vad händer med vikterna i varje fall?'],
    ['Vad gör LoRA?', 'Låser de stora vikterna och tränar små tilläggsmatriser', 'Tränar om hela modellen från början', 'Tar bort hälften av vikterna', 'Översätter modellen till svenska', 'Bara tilläggen tränas – ofta under en procent av vikterna.'],
    ['Vad lär sig eleven av läraren vid destillering?', 'Lärarens svar och hur säker läraren är', 'Bara lärarens namn', 'Lärarens träningsdata ord för ord', 'Ingenting – den gissar', 'Sannolikheterna innehåller mer information än bara rätt eller fel.'],
    ['Varför jämför man en finjusterad modell med grundmodellen?', 'För att se om finjusteringen faktiskt gjorde den bättre', 'För att grundmodellen ska bli avundsjuk', 'Det behövs inte', 'För att räkna vikterna', 'Annars vet man inte om träningen hjälpte – eller rentav gjorde modellen sämre.'],
    ['Vilken data bör du INTE finjustera på utan lov?', 'Personuppgifter och elevers provsvar', 'Fråga–svar-par du skrivit själv', 'Fakta från läroboken med egna ord', 'Exempel på bra återkoppling du formulerat', 'Det modellen tränats på kan komma tillbaka i svaren.'],
  ],
  now: 'Det här kan du nu: skilja förträning, finjustering och prompt, förklara LoRA och destillering och beskriva stegen för att träna en egen modell.',
  teacher: { questions: ['När räcker en bra prompt – och när är finjustering värt jobbet?', 'Vad kan gå fel om man finjusterar på elevtexter eller annan känslig data?', 'Varför vill företag ha små, destillerade modeller?'],
    lesson: 'Sortera korten i steg 1 tillsammans på projektorn – låt klassen rösta innan ni drar. Skriv sedan tre egna fråga–svar-par i JSONL-format för ett ämne ni läser just nu, och diskutera vad modellen skulle lära sig av dem (och vad den inte skulle lära sig).' },
});
