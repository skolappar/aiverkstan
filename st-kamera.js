'use strict';
// Station 3: Kameran – teach three classes with the camera (or with drawn pictures when the camera is blocked).
// Every frame is shrunk to 16×16 grey pixels – that is all the model sees – and compared with the saved
// pictures: the nearest neighbours vote. No frame leaves the device; nothing is saved.

const CAM_N = 16;
const CAM_NAMES = ['Hand upp', 'Tummen upp', 'Ingenting'];
const PIC_NAMES = ['Sol', 'Hus', 'Fisk'];

// a drawn picture in the same form as a camera frame: 16×16 brightness values, 0 = dark, 1 = light
function makePicture(kind, r) {
  const S = 64; const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  const light = 0.75 + r() * 0.25; g.fillStyle = `rgb(${255 * light},${255 * light},${245 * light})`; g.fillRect(0, 0, S, S);
  g.save(); g.translate(S / 2 + (r() - 0.5) * 8, S / 2 + (r() - 0.5) * 8); const sc = 0.88 + r() * 0.24; g.scale(sc, sc); g.rotate((r() - 0.5) * 0.3);
  g.fillStyle = '#222'; g.strokeStyle = '#222'; g.lineWidth = 5; g.lineCap = 'round';
  if (kind === 0) { g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); g.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); g.stroke(); } }
  else if (kind === 1) { g.fillRect(-16, -4, 32, 24); g.beginPath(); g.moveTo(-22, -4); g.lineTo(0, -24); g.lineTo(22, -4); g.closePath(); g.fill(); }
  else { g.beginPath(); g.ellipse(-4, 0, 18, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(10, 0); g.lineTo(26, -12); g.lineTo(26, 12); g.closePath(); g.fill(); }
  g.restore();
  return shrink(cv, S, S);
}
// any picture or video frame → 16×16 grey values (a square from the middle)
const shrinkCv = document.createElement('canvas'); shrinkCv.width = shrinkCv.height = CAM_N;
function shrink(src, w, h) {
  const g = shrinkCv.getContext('2d', { willReadFrequently: true }); const s = Math.min(w, h);
  g.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, CAM_N, CAM_N);
  const d = g.getImageData(0, 0, CAM_N, CAM_N).data; const v = new Array(CAM_N * CAM_N);
  for (let i = 0; i < v.length; i++) v[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  return v;
}
function showGray(cv, v, size = 160, mirror = false) {
  cv.width = cv.height = CAM_N; const g = cv.getContext('2d'); const img = g.createImageData(CAM_N, CAM_N);
  for (let i = 0; i < v.length; i++) { const x = i % CAM_N; const y = Math.floor(i / CAM_N); const k = (y * CAM_N + (mirror ? CAM_N - 1 - x : x)) * 4; const c = Math.round(v[i] * 255); img.data[k] = img.data[k + 1] = img.data[k + 2] = c; img.data[k + 3] = 255; }
  g.putImageData(img, 0, 0); cv.style.width = cv.style.height = size + 'px'; return cv;
}

function camLab(box, S, { near = false } = {}) {
  const st = S.state;
  const video = el('video', { autoplay: true, muted: true, playsinline: true, 'aria-label': 'Kamerabilden' }); video.hidden = true;
  const seen = el('canvas', { class: 'seen', role: 'img', 'aria-label': 'Det modellen ser: 16 gånger 16 grå pixlar' }); showGray(seen, new Array(256).fill(0.9));
  const status = el('p', { class: 'fine', 'aria-live': 'polite' }); const probs = el('div', { class: 'probs' }); const nearBox = el('div', { class: 'thumbs' }); const truth = el('p', { class: 'fine' });
  const modeRow = el('div', { class: 'toolbar' }); const classes = el('div', { class: 'classes' }); const testRow = el('div', { class: 'toolbar' });
  let loop = 0; let current = null; let recording = -1; let recTimer = 0;
  const names = () => st.names;

  const predict = (v) => {
    current = v; showGray(seen, v, 160, st.mode === 'cam');
    const ready = new Set(st.samples.map((s) => s.c)).size >= 2;
    const p = ready ? ML.knn(st.samples, ML.normalise(v), 3, 5) : [0, 0, 0];
    probs.innerHTML = '';
    names().forEach((n, c) => probs.append(el('div', { class: 'prob', role: 'img', 'aria-label': `${n}: ${pct(p[c])}` }, el('span', { class: 'name', text: n }), el('span', { class: 'track' }, el('span', { class: 'fill', style: `width:${p[c] * 100}%` })), el('span', { class: 'v', text: ready ? pct(p[c]) : '–' }))));
    if (!ready) probs.append(el('p', { class: 'fine', text: 'Spela in bilder i minst två klasser, så börjar modellen gissa.' }));
    if (near) {
      nearBox.innerHTML = '';
      if (st.samples.length) {
        const nv = ML.normalise(v);
        const d = st.samples.map((s) => { let t = 0; for (let i = 0; i < nv.length; i++) { const e = s.v[i] - nv[i]; t += e * e; } return { s, d: t }; }).sort((a, b) => a.d - b.d).slice(0, 3);
        d.forEach(({ s }) => { const cv = el('canvas', { class: 'seen', 'aria-hidden': 'true' }); showGray(cv, s.raw, 56, st.mode === 'cam'); nearBox.append(el('figure', { class: 'thumbfig' }, cv, el('figcaption', { text: names()[s.c] }))); });
      }
    }
  };
  const countEls = [];
  const showCounts = () => countEls.forEach((e, c) => { e.textContent = `${st.samples.filter((s) => s.c === c).length} bilder`; });
  const addSample = (c, v) => { if (!v) return; st.samples.push({ c, v: ML.normalise(v), raw: v }); showCounts(); };
  function drawClasses() {
    classes.innerHTML = ''; countEls.length = 0;
    names().forEach((n, c) => {
      const count = st.samples.filter((s) => s.c === c).length; const countEl = el('span', { class: 'fine', text: `${count} bilder` }); countEls.push(countEl);
      const input = el('input', { type: 'text', value: n, maxlength: '18', 'aria-label': `Namn på klass ${c + 1}` }); input.addEventListener('change', () => { st.names[c] = input.value.trim() || n; if (current) predict(current); });
      const btn = el('button', { type: 'button', class: 'rec', disabled: !st.mode }, !st.mode ? 'Välj kamera eller bilder först' : st.mode === 'cam' ? 'Håll in: spela in' : `Visa 8 bilder av ${n.toLowerCase()}`);
      if (st.mode === 'cam') {
        let added = 0;
        const start = (e) => { if (e.button > 0) return; e.preventDefault(); added = 0; recording = c; btn.classList.add('recording'); clearInterval(recTimer); recTimer = setInterval(() => { if (current) { addSample(c, current); added++; } }, 120); };
        const stop = () => { if (recording !== c) return; recording = -1; clearInterval(recTimer); btn.classList.remove('recording'); if (added < 6) burst(c, 8); };
        btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop); btn.addEventListener('pointercancel', stop);
        btn.addEventListener('click', (e) => { if (e.detail === 0) burst(c, 10); });
      } else if (st.mode) btn.addEventListener('click', () => { for (let k = 0; k < 8; k++) addSample(c, makePicture(c, st.picR)); predict(current || makePicture(c, st.picR)); });
      classes.append(el('div', { class: 'klass' }, input, countEl, btn));
    });
  }
  const burst = (c, n) => { let k = 0; const t = setInterval(() => { if (current) addSample(c, current); if (++k >= n) clearInterval(t); }, 100); };

  async function startCam() {
    status.textContent = 'Startar kameran …';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
      st.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false });
      video.srcObject = st.stream; video.hidden = false; await video.play().catch(() => {});
      if (st.mode !== 'cam') { st.mode = 'cam'; st.names = [...CAM_NAMES]; st.samples = []; }
      status.textContent = 'Kameran är på. Bilderna stannar i den här webbläsaren och sparas inte.';
      const tick = () => { if (video.readyState >= 2) predict(shrink(video, video.videoWidth, video.videoHeight)); loop = setTimeout(tick, 100); };
      tick(); drawModes(); drawClasses();
    } catch (err) {
      st.camFailed = true; status.textContent = 'Kameran gick inte att starta – den kan vara spärrad på datorn eller nekad i webbläsaren. Vi använder ritade bilder i stället; det fungerar likadant.';
      usePictures();
    }
  }
  function stopCam() { clearTimeout(loop); clearInterval(recTimer); if (st.stream) { st.stream.getTracks().forEach((t) => t.stop()); st.stream = null; } video.srcObject = null; video.hidden = true; }
  function usePictures() {
    stopCam(); if (st.mode !== 'pic') { st.mode = 'pic'; st.names = [...PIC_NAMES]; st.samples = []; }
    drawModes(); drawClasses(); testPic();
  }
  function testPic() { const c = Math.floor(st.picR() * 3); const v = makePicture(c, st.picR); predict(v); truth.textContent = `Testbilden föreställer: ${st.names[c].toLowerCase()}.`; }
  function drawModes() {
    modeRow.innerHTML = '';
    if (st.mode !== 'cam') modeRow.append(el('button', { type: 'button', class: 'primary', onclick: startCam }, '📷 Starta kameran'));
    if (st.mode !== 'pic') modeRow.append(el('button', { type: 'button', class: 'secondary', onclick: usePictures }, '🖼️ Använd ritade bilder i stället'));
    testRow.innerHTML = '';
    if (st.mode === 'pic') {
      const darker = el('button', { type: 'button', class: 'mini', onclick: () => { if (current) { predict(current.map((v) => v * 0.55)); truth.textContent = 'Samma bild, men mörkare – som när någon släcker lampan.'; } } }, 'Mörkare');
      const moved = el('button', { type: 'button', class: 'mini', onclick: () => { if (current) { const v = current.map((_, i) => (i % CAM_N >= 4 ? current[i - 4] : current[i - (i % CAM_N)])); predict(v); truth.textContent = 'Samma bild, flyttad åt höger.'; } } }, 'Flytta');
      testRow.append(el('button', { type: 'button', class: 'primary', onclick: testPic }, 'Ny testbild'), darker, moved);
    }
  }
  S.onLeave(stopCam);
  box.append(
    el('p', { class: 'privacy' }, '🔒 Kameran startar bara när du trycker på knappen. Ingen bild lämnar enheten och inget sparas – allt räknas här i webbläsaren och försvinner när du lämnar stationen.'),
    modeRow, status,
    el('div', { class: 'card' }, el('div', { class: 'camrow' }, video, el('figure', { class: 'heatfig' }, seen, el('figcaption', { text: 'Det modellen ser: 16 × 16 grå pixlar – 256 tal' }))), testRow, truth),
    el('div', { class: 'card' }, el('h3', { text: 'Klasserna' }), classes),
    el('div', { class: 'card' }, el('h3', { text: 'Modellens gissning just nu' }), probs, near ? el('div', {}, el('p', { class: 'fine', text: 'Mest lik de här sparade bilderna:' }), nearBox) : null));
  if (st.mode === 'cam' && !st.camFailed) startCam(); else if (st.mode === 'pic') usePictures(); else { drawModes(); drawClasses(); predict(new Array(256).fill(0.9)); }
}

station({
  id: 'kamera', num: 3, emoji: '📷', title: 'Kameran', sub: 'lär datorn känna igen det du visar',
  state: () => ({ mode: null, names: [...CAM_NAMES], samples: [], stream: null, picR: ML.rng(3) }),
  steps: [
    { title: 'Lär upp tre klasser', terms: ['knn'], render(box, S) {
      box.append(el('p', { class: 'task' }, 'Visa tre olika saker för kameran – till exempel hand upp, tummen upp och ingenting – och spela in några bilder av varje. Visa sedan något och se staplarna.'));
      camLab(box, S);
      box.append(el('p', { class: 'fine', text: 'Inspiration: Googles Teachable Machine bygger på samma idé, med fler möjligheter. Prova också den.' }));
    } },
    { title: 'Så tänker den', render(box, S) {
      box.append(el('p', { class: 'task' }, 'Modellen letar upp de sparade bilder som liknar den nya mest. Se vilka – och prova att lura den.'));
      camLab(box, S, { near: true });
      box.append(el('div', { class: 'explain', html: '<p><b>Närmaste grannar:</b> den nya bilden jämförs pixel för pixel med varje sparad bild. De fem mest lika röstar – det blir procenten. Modellen vet inte vad en hand är. Den vet bara vilka sparade bilder som har ungefär samma ljusa och mörka fläckar.</p><p><b>Prova:</b> byt ljus, flytta dig åt sidan eller ändra bakgrunden. Om svaret ändras har modellen lärt sig ljuset och bakgrunden – inte handen. Därför behövs många och olika exempel. Stora bildmodeller lär sig av miljontals bilder och många lager, men grundidén är densamma: mönster i siffror.</p>' }));
    } },
  ],
  quiz: [
    ['Vad ”ser” modellen i den här stationen?', '256 tal: hur ljus varje pixel är i en 16 × 16-bild', 'Samma bild som du ser i full upplösning', 'Former och färger med namn', 'Bara om du rör dig', 'Varje bild krymps till 16 × 16 grå pixlar. Det är allt modellen har.'],
    ['Modellen svarar fel när du tänder en lampa. Varför?', 'Den har lärt sig ljuset i bilderna, inte bara handen', 'Kameran går sönder av ljus', 'Lampor stör internet', 'Modellen är trött', 'Ljusare pixlar ger andra tal. Spela in bilder i olika ljus så lär den sig att ljuset inte spelar roll.', 'Vad ändras i de 256 talen när det blir ljusare?'],
    ['Hur fungerar ”närmaste grannar”?', 'Den nya bilden jämförs med sparade bilder, och de mest lika röstar', 'Modellen frågar en server', 'Den läser namnet på klassen', 'Den slumpar ett svar', 'Inget mer magiskt än så: jämför, sortera efter likhet, rösta.'],
    ['Vart tar kamerabilderna vägen i den här appen?', 'Ingenstans – de räknas i webbläsaren och sparas inte', 'De laddas upp för att träna en stor AI', 'De sparas i en molntjänst', 'De skickas till läraren', 'Allt sker på enheten. Därför kan modellen också försvinna när du lämnar stationen.'],
    ['Vad är det bästa sättet att göra modellen säkrare?', 'Fler och mer olika exempel i varje klass', 'Färre exempel så att den inte blir förvirrad', 'Bara en bild per klass', 'Byta namn på klasserna', 'Olika vinklar, ljus och bakgrunder lär modellen vad som faktiskt skiljer klasserna åt.'],
  ],
  now: 'Det här kan du nu: förklara hur en bild blir siffror, hur en enkel bildklassare jämför och röstar, och varför varierad data behövs.',
  teacher: { questions: ['Vad lärde sig modellen egentligen – handen, ljuset eller bakgrunden? Hur kan ni ta reda på det?', 'Vilka risker finns med ansiktsigenkänning om träningsbilderna bara visar vissa sorters ansikten?', 'Varför är det en fördel att allt räknas på den egna datorn?'],
    lesson: 'Starta kameran på lärardatorn i lärarläge. Låt klassen bestämma tre klasser (t.ex. penna, sudd, ingenting). Spela in tio bilder av varje. Byt bakgrund eller ljus och låt eleverna förutsäga vad som händer innan ni tittar. Saknas kamera: ritade bilder, knappen ”Mörkare”.',
    extra: 'Är kameran spärrad på elevernas datorer fungerar läget med ritade bilder likadant.' },
});
