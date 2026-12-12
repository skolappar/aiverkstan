# AI-verkstan – träna en AI själv och se hur den lär sig

AI-verkstan – träna en AI själv och se hur den lär sig is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://aiverkstan.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/aiverkstan

> Träna en AI själv i webbläsaren: rita, märk och se vikterna växa – från en neuron till språkmodeller, data, finjustering och AI:s historia.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Träna en AI själv i webbläsaren: rita, märk och se vikterna växa – från en neuron till språkmodeller, data, finjustering och AI:s historia.

![AI-verkstan – träna en AI själv och se hur den lär sig](https://www.skolappar.org/images/60d79503239b5e3c81684f3a98948396.png)

**Spela:** https://aiverkstan.skolappar.org · **På Skolappar:** [skolappar.org/app/aiverkstan](https://www.skolappar.org/app/aiverkstan) · öppen källkod (MIT)

## Om appen

AI-verkstan låter gymnasieelever träna små AI-modeller själva och se exakt vad som händer: varje ord och pixel får en vikt som syns som staplar och värmekartor. Eleverna tränar en ordviktsmodell, en pixelneuron med inlärningstakt och dolt lager och en kameramodell som känner igen tre saker. Sedan delar de upp data i träning, validering och test, ser överanpassning och skev data och jämför sina 20 meningar med de biljoner tokens som stora språkmodeller tränas på. De provar finjustering, LoRA och destillering och följer idéerna från 1943 till transformern och kvantdatorernas hot mot kryptering. Lärarläge för projektor och en lektionsidé per station. Allt räknas i webbläsaren: inget konto, ingen AI-tjänst, och kamerabilderna sparas aldrig.

## Läroplanen

AI-verkstan följer Lgr22 och tränar det här centrala innehållet:

- **Matematik, åk 7–9 – Taluppfattning och tals användning:** Tal i potensform. Grundpotensform för att uttrycka små och stora tal samt användning av prefix. (MA.7-9.1.3)
- **Matematik, åk 7–9 – Algebra:** Programmering i visuell och textbaserad programmeringsmiljö. Hur algoritmer skapas, testas och förbättras vid programmering. (MA.7-9.2.5)
- **Matematik, åk 7–9 – Problemlösning:** Enkla matematiska modeller och hur de kan användas i olika situationer. (MA.7-9.6.3)
- **Teknik, åk 7–9 – Teknik, människa, samhälle och miljö:** Möjligheter, risker och säkerhet vid teknikanvändning i samhället, däribland vid lagring av data. (TK.7-9.1.2)
- **Teknik, åk 7–9 – Teknik, människa, samhälle och miljö:** Hur tekniken möjliggjort vetenskapliga upptäckter och hur vetenskapen har möjliggjort tekniska innovationer. (TK.7-9.1.4)

## Om Skolappar

AI-verkstan är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. AI-verkstan körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
