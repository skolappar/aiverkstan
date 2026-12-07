# AI-verkstan

Träna en AI själv och se hur den lär sig. För lärare och elever på gymnasiet (fungerar även i åk 9).
Ren HTML, CSS och JavaScript utan byggsteg, paket, konto eller AI-tjänst. All träning räknas i webbläsaren
med fasta frön, så en demo blir likadan varje gång. Byggd på Skolappars startmall med stationer (`core.js`
är mallens motor).

## Stationerna
1. **Ordvikter** – märk meningar glad/sur, träna en ordviktsmodell (logistisk regression) och se varje ords vikt;
   lär dig var den går fel (okända ord, ironi, ordföljd).
2. **Pixelneuronen** – rita 7×7-tecken, träna en neuron och se vikterna växa som en värmekarta; inlärningstakt,
   varv och förlustkurva; sedan ett dolt lager med tre neuroner (backpropagation).
3. **Kameran** – lär datorn känna igen tre saker med kameran (16×16 gråskala, närmaste grannar). Kameran startar
   bara på knapptryck och stängs när eleven lämnar stationen; inget sparas. Utan kamera: ritade bilder.
4. **Data, träning, validering** – dela data i träning/validering/test, se kurvorna, överanpassning (4 mot 40
   bilder) och snedvriden data (raka ettor hittar inte sneda).
5. **Hur mycket data?** – från elevens 20 meningar till Qwen3:s 36 biljoner tokens som bokhylla; grafikkort,
   el och utsläpp för Llama 3.1.
6. **Träna din egen modell** – förträning, finjustering och prompt; LoRA/QLoRA; destillering som spel; JSONL och
   sex steg; verktyg som finns (Unsloth först).
7. **Historia och framtid** – tidslinje 1943–2022, attention, kvantdatorer och kryptering.
8. **Slutquiz** – åtta frågor från alla stationer.

Varje station har ett quiz med 5–6 frågor, ord till ordlistan som växer, och "Till läraren" (diskussionsfrågor
och en lektion på tio minuter). Lärarläget (🎓) ger större text för projektorn och öppnar lärartexterna.
Det eleven tränat ligger kvar på skärmen tills hen trycker "Nästa"; inget går vidare av sig självt.

## Läroplanen (Lgr22)
- **MA.7-9.2.5** – Programmering i visuell och textbaserad programmeringsmiljö. Hur algoritmer skapas, testas och förbättras vid programmering.
- **MA.7-9.6.3** – Enkla matematiska modeller och hur de kan användas i olika situationer.
- **MA.7-9.1.3** – Tal i potensform. Grundpotensform för att uttrycka små och stora tal samt användning av prefix.
- **TK.7-9.1.2** – Möjligheter, risker och säkerhet vid teknikanvändning i samhället, däribland vid lagring av data.
- **TK.7-9.1.4** – Hur tekniken möjliggjort vetenskapliga upptäckter och hur vetenskapen har möjliggjort tekniska innovationer.

Id:na finns också i `curriculum.json`.

**Gymnasiet (Gy25):** appen passar i programmering (algoritmer, modeller som tränas och testas), matematik
(funktioner som sigmoid, vikter och summor, potenser för stora tal, sannolikhet och statistik i validering) och
teknik (hur AI-system byggs, deras risker, energi och data). Inga id:n anges för gymnasiet.

## Filerna
- `ml.js` – frö-styrd slump, logistisk regression, små nät med backpropagation, närmaste grannar, destillering.
- `data.js` – meningar och 7×7-tecken. `ui.js` – ritplatta, värmekarta, kurvor, sorterings- och ordningsspel.
- `content.js` – ordlistan och källorna. `st-*.js` – en fil per station. `app.js` – stationsramen och quizen.
- `core.js` – startmallens motor. `index.html`, `style.css`, `icon.svg`, `manifest.webmanifest`, `card.png`.

## Källor
Alla siffror har källor på sidan "Källor" i appen (modellkort och rapporter från Meta och Qwen, GPT-3-artikeln,
Wikipedia om Wikipedias storlek och ordantal, OpenAI om tokens, Brysbaert 2019 om läshastighet,
Energimarknadsinspektionens typkunder, NIST FIPS 203–205, artiklarna om LoRA, QLoRA och destillering, samt
verktygens egen dokumentation läst december 2026).

Kodsnutten `kotten.js` rapporterar `round_start`, `level`, `round_done` och `sound_off`. Inget annat
lämnar enheten; stjärnor, ordlista och lärarläge sparas i `localStorage`.
