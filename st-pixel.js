'use strict';
// Station 2: Pixelneuronen – draw on a 7×7 grid, label "1:a" or "inte 1:a", train one neuron and watch its
// 49 weights grow into a heat map. Then a hidden layer of three neurons: what "deep" means.

const LRS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
function heatFig(w, n, size, caption, opts) {
  const cv = el('canvas', { role: 'img', 'aria-label': caption }); cv.style.width = cv.style.height = size + 'px'; heatMap(cv, w, n, size, opts);
  return el('figure', { class: 'heatfig' }, cv, el('div', { class: 'heatlegend', 'aria-hidden': 'true', style: `width:${size}px` }, el('span', { class: 'n', text: '− inte 1:a' }), el('span', { class: 'p', text: '+ 1:a' })), el('figcaption', { text: caption }));
}
function padCard(pad, title) { return el('div', { class: 'padwrap' }, title ? el('p', { class: 'fine', text: title }) : null, pad.el); }
function answer1(p, big = true) { const yes = p >= 0.5; return el('p', { class: (big ? 'big-result ' : '') + (yes ? 'yes' : 'no'), 'aria-live': 'polite' }, `${yes ? '1:a' : 'inte 1:a'} – ${pct(yes ? p : 1 - p)}`); }

station({
  id: 'pixel', num: 2, emoji: '🔢', title: 'Pixelneuronen', sub: 'rita, träna och se vikterna växa',
  state: () => ({ data: [], net: ML.makeNet(49, 0), r: ML.rng(1), epochs: 0, lossSteps: [], lr: 0.5, deep: null, deepSeed: 1, drawn: null }),
  steps: [
    { title: 'Rita och märk', render(box, S) {
      const st = S.state; const pad = pixelPad(7, { label: 'Rita en siffra' }); const thumbs = el('div', { class: 'thumbs' }); const cnt = el('p', { class: 'fine' });
      const show = () => {
        thumbs.innerHTML = ''; st.data.forEach((d) => thumbs.append(thumb(d.x, d.y ? { text: '✓ 1:a', cls: 'yes' } : { text: '✗ inte', cls: 'no' })));
        const ones = st.data.filter((d) => d.y).length; cnt.textContent = `${st.data.length} exempel: ${ones} ettor, ${st.data.length - ones} andra.`;
        if (ones && st.data.length - ones) S.unlock(); else S.lock('Spara minst en 1:a och en annan.');
      };
      const save = (y) => { if (!pad.count()) { msg.textContent = 'Rita något först.'; return; } st.data.push({ x: pad.get(), y }); pad.clear(); msg.textContent = y ? 'Sparad som 1:a.' : 'Sparad som inte 1:a.'; show(); };
      const msg = el('p', { class: 'feedback', 'aria-live': 'polite' });
      box.append(el('p', { class: 'task' }, 'Rita en 1:a eller något annat (en 0:a, en 7:a …) och tala om vad det är. Det blir modellens träningsdata.'),
        el('div', { class: 'split' }, el('div', { class: 'card' }, padCard(pad),
          el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => save(1) }, 'Spara som 1:a'), el('button', { type: 'button', class: 'secondary', onclick: () => save(0) }, 'Spara som inte 1:a'), el('button', { type: 'button', class: 'mini', onclick: () => pad.clear() }, 'Rensa')), msg),
        el('div', { class: 'card' }, el('h3', { text: 'Träningsdata' }), cnt, thumbs,
          el('button', { type: 'button', class: 'secondary', onclick: () => { st.data.push(...DATA.starter()); show(); } }, '+ Lägg till 14 färdiga exempel'),
          el('p', { class: 'fine', text: 'Tips: fler och olika exempel ger en bättre modell. Med tangentbordet: Tab till rutnätet, pilar och mellanslag.' }))));
      show();
    } },
    { title: 'Träna', terms: ['epok', 'inlarningstakt', 'forlust'], render(box, S) {
      const st = S.state; const heat = el('div', { class: 'heatwrap' }); const stats = el('div', { class: 'stats' }); const chart = el('canvas', { role: 'img', 'aria-label': 'Förlusten efter varje träningssteg' });
      const cbox = el('div', { class: 'chartbox' }, chart); let anim = 0; let running = false;
      const lrIn = el('input', { type: 'range', min: '0', max: String(LRS.length - 1), step: '1', value: String(LRS.indexOf(st.lr)), 'aria-label': 'Inlärningstakt' });
      const lrOut = el('output', { text: num(st.lr, st.lr < 0.1 ? 2 : 1) });
      const epIn = el('input', { type: 'range', min: '1', max: '50', step: '1', value: '10', 'aria-label': 'Antal varv' }); const epOut = el('output', { text: '10' });
      const many = el('button', { type: 'button', class: 'primary' }, 'Träna 10 varv');
      lrIn.addEventListener('input', () => { st.lr = LRS[+lrIn.value]; lrOut.textContent = num(st.lr, st.lr < 0.1 ? 2 : 1); });
      epIn.addEventListener('input', () => { epOut.textContent = epIn.value; many.textContent = `Träna ${epIn.value} varv`; });
      const draw = () => {
        heat.innerHTML = ''; heat.append(heatFig(st.net.w, 7, Math.min(280, box.clientWidth - 40), `Neuronens 49 vikter efter ${st.epochs} varv. Bias ${sign(st.net.b)}.`, { max: 3 }));
        const ev = ML.evaluate(st.net, st.data); stats.innerHTML = '';
        for (const [v, t] of [[st.epochs, 'varv'], [num(ev.loss, 2), 'förlust'], [pct(ev.acc), 'rätt på träningsdatan'], [num(st.lr, st.lr < 0.1 ? 2 : 1), 'inlärningstakt']]) stats.append(el('div', { class: 'stat' }, el('b', { text: v }), el('small', { text: t })));
        lineChart(chart, [{ values: st.lossSteps, color: '#c2410c' }], { ylabel: 'förlust efter varje exempel →', ymax: Math.max(1, ...st.lossSteps.slice(-200)) * 1.05, height: 150 });
      };
      const oneEpoch = () => { for (const ex of ML.shuffled(st.data, st.r)) { ML.learn(st.net, ex.x, ex.y, st.lr); st.lossSteps.push(ML.evaluate(st.net, st.data).loss); } st.epochs++; if (st.lossSteps.length > 1200) st.lossSteps.splice(0, st.lossSteps.length - 1200); };
      const train = (n) => {
        if (running || !st.data.length) return; running = true; let left = n;
        const tick = () => { oneEpoch(); draw(); left--; if (left > 0 && running) anim = requestAnimationFrame(tick); else { running = false; } };
        anim = requestAnimationFrame(tick);
      };
      many.onclick = () => train(+epIn.value);
      S.onLeave(() => { running = false; cancelAnimationFrame(anim); });
      box.append(el('p', { class: 'task' }, 'Tryck på Träna och titta på rutnätet: blå rutor (+) är pixlar som talar för en 1:a, orange (−) talar emot.'),
        el('div', { class: 'split' }, el('div', { class: 'card' }, heat),
          el('div', { class: 'card' }, el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'secondary', onclick: () => train(1) }, 'Träna 1 varv'), many,
            el('button', { type: 'button', class: 'mini', onclick: () => { running = false; st.net = ML.makeNet(49, 0); st.r = ML.rng(1); st.epochs = 0; st.lossSteps = []; draw(); } }, '↺ Börja om')),
          el('label', { class: 'slider' }, el('span', {}, 'Inlärningstakt: ', lrOut), lrIn), el('label', { class: 'slider' }, el('span', {}, 'Varv per tryck: ', epOut), epIn),
          stats)),
        el('div', { class: 'card' }, el('h3', { text: 'Förlusten – hur fel modellen har' }), cbox),
        el('div', { class: 'explain', html: '<p><b>Ett varv (epok)</b> = modellen ser varje exempel en gång. Efter varje exempel flyttas vikterna lite: pixlar i en 1:a uppåt om modellen sa för lite, pixlar i en 0:a nedåt om den sa för mycket. Steget är lika stort som <b>inlärningstakten</b>.</p><p><b>Prova:</b> börja om, sätt inlärningstakten på 10 och träna 1 varv. Kurvan hoppar upp och ner – stegen är så stora att vikterna slår över. Med 0,05 går det i stället långsamt.</p>' }));
      draw();
    } },
    { title: 'Testa en ny', terms: ['sigmoid'], render(box, S) {
      const st = S.state; const pad = pixelPad(7, { label: 'Rita en ny siffra att testa' }); const out = el('div'); const heat = el('div', { class: 'heatwrap' });
      if (st.drawn) pad.set(st.drawn);
      const test = () => {
        if (!pad.count()) { out.innerHTML = ''; out.append(el('p', { class: 'feedback no', text: 'Rita något först.' })); return; }
        const x = pad.get(); st.drawn = x; const p = ML.forward(st.net, x).p; let z = st.net.b; x.forEach((v, i) => { z += v * st.net.w[i]; });
        out.innerHTML = ''; out.append(answer1(p), el('p', { class: 'explain' }, `Modellen lägger ihop vikterna för pixlarna du ritat (inramade): ${sign(z - st.net.b)}, plus bias ${sign(st.net.b)} = ${sign(z)}. Sigmoiden gör om det till ${pct(p)} för 1:a.`));
        heat.innerHTML = ''; heat.append(heatFig(st.net.w, 7, Math.min(240, box.clientWidth - 40), 'Vikterna – dina pixlar inramade', { max: 3, marks: x }));
      };
      box.append(el('p', { class: 'task' }, 'Rita en siffra som modellen aldrig sett och tryck Testa. Hur säker är den?'),
        el('div', { class: 'split' }, el('div', { class: 'card' }, padCard(pad), el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: test }, 'Testa'), el('button', { type: 'button', class: 'mini', onclick: () => { pad.clear(); out.innerHTML = ''; heat.innerHTML = ''; } }, 'Rensa')), out), el('div', { class: 'card' }, heat)),
        el('p', { class: 'fine', text: st.epochs ? `Modellen har tränat ${st.epochs} varv.` : 'Modellen har inte tränat än – då svarar den 50 % på allt. Gå tillbaka ett steg och träna.' }));
      if (st.drawn) test();
    } },
    { title: 'Djupare: ett dolt lager', terms: ['dolt'], render(box, S) {
      const st = S.state; const out = el('div', { class: 'heatwrap' }); const res = el('div'); const seedOut = el('output'); let anim = 0;
      const fresh = () => { st.deep = ML.makeNet(49, 3, st.deepSeed); st.deepR = ML.rng(st.deepSeed); st.deepEp = 0; };
      if (!st.deep) fresh();
      const draw = () => {
        out.innerHTML = ''; const sz = Math.floor(Math.min(150, (box.clientWidth - 110) / 3));
        st.deep.W1.forEach((w, j) => out.append(heatFig(w, 7, sz, `Neuron ${j + 1} → utdata ${sign(st.deep.w2[j])}`, { max: 3 })));
        const ev = ML.evaluate(st.deep, st.data); seedOut.textContent = `frö ${st.deepSeed} · ${st.deepEp} varv · ${pct(ev.acc)} rätt på träningsdatan`;
        res.innerHTML = '';
        if (st.drawn && st.drawn.some(Boolean)) { const f = ML.forward(st.deep, st.drawn); res.append(el('div', { class: 'row' }, thumb(st.drawn, { text: 'din teckning' }), answer1(f.p)), el('p', { class: 'fine', text: `De tre neuronerna svarar ${f.a.map((a) => pct(a)).join(', ')} – utdata väger ihop dem.` })); }
      };
      const train = (n) => { cancelAnimationFrame(anim); let left = n; const tick = () => { ML.epoch(st.deep, st.data, 1, st.deepR); st.deepEp++; left--; draw(); if (left > 0) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); };
      S.onLeave(() => cancelAnimationFrame(anim));
      box.append(el('p', { class: 'task' }, 'Nu får tre neuroner titta på bilden först, och en fjärde väger ihop deras svar. Träna och se vad var och en hittar.'),
        el('div', { class: 'card' }, el('div', { class: 'toolbar' }, el('button', { type: 'button', class: 'primary', onclick: () => train(20) }, 'Träna 20 varv'),
          el('button', { type: 'button', class: 'mini', onclick: () => { st.deepSeed = st.deepSeed % 9 + 1; fresh(); draw(); } }, 'Nytt frö'), seedOut), out, res),
        el('div', { class: 'explain', html: '<p>Varje neuron i det <b>dolda lagret</b> lär sig ett eget mönster – kanske ”streck i mitten” eller ”inget till vänster”. Utdataneuronen väger ihop dem. Felet skickas bakåt genom vikterna (<b>backpropagation</b>), så alla lager lär sig samtidigt.</p><p>Det är vad <b>djup</b> betyder: många lager efter varandra, där varje lager bygger på det förra. Stora bildmodeller har tiotals lager och miljontals neuroner – men varje neuron räknar precis som din: vikter gånger indata, plus bias, genom en funktion.</p><p class="fine">Startvikterna slumpas från ett frö. Samma frö ger samma resultat – bra när man visar för en klass.</p>' }));
      draw();
    } },
  ],
  quiz: [
    ['En pixel har vikten +2,5. Vad betyder det?', 'En ifylld pixel där talar starkt för 1:a', 'Pixeln är ifylld i 2,5 av bilderna', 'Pixeln talar emot 1:a', 'Pixeln ignoreras', 'Positiv vikt drar summan uppåt, mot 1:a. Ju större tal, desto starkare.', 'Tänk på färgerna: blå (+) och orange (−).'],
    ['Vad är ett varv (en epok)?', 'Att modellen ser alla träningsexempel en gång', 'Att man ritar en ny bild', 'Att modellen testas en gång', 'En sekunds träning', 'Under ett varv går modellen igenom varje exempel och justerar vikterna efter vart och ett.'],
    ['Du sätter inlärningstakten väldigt högt. Vad händer?', 'Vikterna slår över och förlusten hoppar upp och ner', 'Modellen blir genast perfekt', 'Ingenting ändras', 'Modellen glömmer alla exempel', 'För stora steg gör att vikterna passerar det bästa läget, fram och tillbaka.', 'Vad gör för stora steg när man ska stanna på rätt ställe?'],
    ['Modellen svarar ”1:a – 70 %”. Vad betyder det?', 'Sigmoiden gav 0,70 – modellen lutar åt 1:a men är inte säker', 'Bilden är till 70 % ifylld', '70 % av vikterna är blå', 'Den har rätt 70 % av gångerna', 'Procenten är sigmoidens svar för just den här bilden, inte en garanti.'],
    ['Vad menas med ett ”djupt” nätverk?', 'Det har flera lager av neuroner efter varandra', 'Det har tränat väldigt länge', 'Det är byggt för undervattensbilder', 'Det har bara en neuron', 'Djup = många lager. Varje lager bygger vidare på mönstren som lagret före hittade.'],
  ],
  now: 'Det här kan du nu: förklara vikter, epoker, inlärningstakt och förlust – och vad ett dolt lager gör.',
  teacher: { questions: ['Varför blev vissa pixlar orange fast ingen 1:a någonsin ritats där?', 'Vilken sorts teckning lurar er modell? Varför?', 'Vad är skillnaden mellan att en modell är 70 % säker och att den har rätt 70 % av gångerna?'],
    lesson: 'Lärarläge på projektorn. Lägg till de färdiga exemplen, träna 1 varv i taget och låt klassen gissa var nästa blå ruta dyker upp. Sätt inlärningstakten på 10 och träna igen – vad hände med kurvan? Avsluta med att en elev ritar en ”elak” 1:a som modellen missar.' },
});
