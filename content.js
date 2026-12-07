'use strict';
// Words for the glossary (they unlock as the pupil meets them) and the sources page.

const GLOSSARY = {
  vikt: { term: 'Vikt', st: 1, def: 'Ett tal som säger hur mycket en sak (ett ord, en pixel) drar åt det ena eller andra hållet. Träning betyder att vikterna justeras lite i taget.' },
  bias: { term: 'Bias', st: 1, def: 'Ett extra tal som läggs till summan oavsett vad som kommer in – modellens utgångsläge. Ordet bias används också om snedvriden data (station 4).' },
  sigmoid: { term: 'Sigmoid', st: 1, def: 'En funktion som gör om vilken summa som helst till ett tal mellan 0 och 1 – en sannolikhet. Stor positiv summa → nära 100 %, stor negativ → nära 0 %.' },
  epok: { term: 'Epok (varv)', st: 2, def: 'Ett varv genom alla träningsexempel. Efter varje exempel flyttas vikterna en liten bit.' },
  inlarningstakt: { term: 'Inlärningstakt', st: 2, def: 'Hur stort steg vikterna tar efter varje exempel. För liten: det går långsamt. För stor: vikterna hoppar fram och tillbaka.' },
  forlust: { term: 'Förlust', st: 2, def: 'Ett mått på hur fel modellen har. Träningen försöker göra förlusten så liten som möjligt.' },
  dolt: { term: 'Dolt lager', st: 2, def: 'Neuroner mellan in- och utdata. Varje neuron lär sig ett eget mönster, och nästa lager bygger vidare på dem. Många lager = djupinlärning.' },
  knn: { term: 'Närmaste grannar', st: 3, def: 'En enkel metod: jämför den nya bilden med alla sparade och se vilka den liknar mest. Majoriteten bland de närmaste bestämmer.' },
  validering: { term: 'Validering', st: 4, def: 'Att testa modellen på data som den inte tränat på. Valideringsdata används för att välja inställningar; testdata öppnas bara en gång, allra sist.' },
  overanpassning: { term: 'Överanpassning', st: 4, def: 'Modellen pluggar in träningsexemplen utantill – nästan 100 % på dem – men klarar sig sämre på nya exempel.' },
  token: { term: 'Token', st: 5, def: 'Den bit text en språkmodell läser i taget: ett ord eller en del av ett ord. På engelska är en token ungefär tre fjärdedelar av ett ord.' },
  parameter: { term: 'Parameter', st: 5, def: 'Samma sak som en vikt eller bias. Stora språkmodeller har miljarder parametrar.' },
  fortraning: { term: 'Förträning', st: 6, def: 'Den första, enorma träningen på massor av text. Modellen lär sig språk och fakta genom att gissa nästa token.' },
  finjustering: { term: 'Finjustering', st: 6, def: 'Att träna vidare en färdig modell på en mindre mängd egna exempel, så att den blir bra på en viss sak.' },
  lora: { term: 'LoRA', st: 6, def: 'Low-Rank Adaptation: de stora vikterna låses och bara två smala tilläggsmatriser tränas. QLoRA gör samma sak med modellen lagrad i 4 bitar.' },
  destillering: { term: 'Destillering', st: 6, def: 'En stor lärarmodell svarar, och en mindre elevmodell lär sig av svaren och sannolikheterna. Eleven blir mindre, snabbare och billigare.' },
  transformer: { term: 'Transformer', st: 7, def: 'Den sorts nätverk som dagens språkmodeller bygger på (2017). Den läser alla ord samtidigt och använder attention.' },
  attention: { term: 'Attention', st: 7, def: 'Varje ord tittar på alla andra ord och väger vilka som hör ihop – så förstår modellen vad "den" syftar på.' },
};

// [group, [html items]] – neutral credits: papers, model cards, organisations
const SOURCES = [
  { title: 'Historia', items: [
    'W. S. McCulloch & W. Pitts: "A logical calculus of the ideas immanent in nervous activity", <i>Bulletin of Mathematical Biophysics</i> 5, 1943.',
    'F. Rosenblatt: "The perceptron: a probabilistic model for information storage and organization in the brain", <i>Psychological Review</i> 65(6), 1958.',
    'D. E. Rumelhart, G. E. Hinton & R. J. Williams: "Learning representations by back-propagating errors", <i>Nature</i> 323, 1986.',
    'G. E. Hinton, S. Osindero & Y.-W. Teh: "A fast learning algorithm for deep belief nets", <i>Neural Computation</i> 18(7), 2006.',
    'A. Krizhevsky, I. Sutskever & G. E. Hinton: "ImageNet classification with deep convolutional neural networks", NIPS 2012 – tränades 5–6 dygn på två grafikkort (GTX 580).',
    'A. Vaswani m.fl.: "Attention Is All You Need", arXiv:1706.03762, juni 2017.',
    'A. Radford m.fl. (OpenAI): "Improving Language Understanding by Generative Pre-Training", juni 2018 (GPT-1).',
    'J. Devlin m.fl. (Google): "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding", arXiv:1810.04805, oktober 2018.',
    'OpenAI: "Introducing ChatGPT", 30 november 2022.',
  ] },
  { title: 'Kvantdatorer och kryptering', items: [
    'P. W. Shor: "Algorithms for quantum computation: discrete logarithms and factoring", FOCS 1994.',
    'NIST: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) och FIPS 205 (SLH-DSA), de första färdiga standarderna för postkvantkryptografi, augusti 2024.',
  ] },
  { title: 'Hur mycket data (station 5)', items: [
    'Meta: modellkortet för Llama 3.1 (juli 2024) – cirka 15 biljoner tokens; 30,84 miljoner GPU-timmar för 405B och 39,3 miljoner för alla tre storlekarna, på H100-80GB (högst 700 W); 11 390 ton CO₂e platsbaserat (0 ton marknadsbaserat enligt Meta).',
    'Meta: "Introducing Llama 3.1" (juli 2024) – träningen kördes på över 16 000 H100-grafikkort.',
    'Qwen-teamet (Alibaba): "Qwen3 Technical Report", arXiv:2505.09388, maj 2025 – förtränad på 36 biljoner tokens.',
    'T. Brown m.fl. (OpenAI): "Language Models are Few-Shot Learners", arXiv:2005.14165, 2020 – GPT-3, 175 miljarder parametrar, 300 miljarder tokens.',
    'Wikipedia: "Size of Wikipedia" – engelska Wikipedia passerade 5 miljarder ord i september 2025.',
    'OpenAI Help Center: "What are tokens and how to count them" – på engelska är 1 token ungefär ¾ ord.',
    'M. Brysbaert: "How many words do we read per minute?", <i>Journal of Memory and Language</i> 109, 2019 – vuxna läser i snitt 238 ord per minut (facktext) tyst.',
    'Wikipedia: "Word count" – en roman är oftast mellan cirka 60 000 och 100 000 ord.',
    'Energimarknadsinspektionens typkunder: en villa med elvärme använder ungefär 20 000 kWh el per år.',
    'Jordens omkrets vid ekvatorn: cirka 40 075 km (Encyclopædia Britannica).',
    'Antagande i appen: en bok på 100 000 ord tar cirka 3 cm i bokhyllan. Grafikkortens el räknas med högsta effekten (700 W), så den är en övre gräns för korten – kylning och resten av datorhallen ingår inte.',
  ] },
  { title: 'Träna din egen modell (station 6)', items: [
    'E. J. Hu m.fl.: "LoRA: Low-Rank Adaptation of Large Language Models", arXiv:2106.09685, 2021.',
    'T. Dettmers m.fl.: "QLoRA: Efficient Finetuning of Quantized LLMs", arXiv:2305.14314, 2023 – finjusterade en modell med 65 miljarder parametrar på ett grafikkort med 48 GB.',
    'G. Hinton, O. Vinyals & J. Dean: "Distilling the Knowledge in a Neural Network", arXiv:1503.02531, 2015.',
    'Dokumentationen för Unsloth, Hugging Face TRL, Axolotl och LlamaFactory (tidigare LLaMA-Factory), läst december 2026. Hugging Face AutoTrain underhålls inte längre; dess dokumentation hänvisar till TRL och Axolotl.',
    'Molntjänsternas dokumentation, läst december 2026: Google Cloud (övervakad finjustering av Gemini; Vertex AI ingår sedan april 2026 i Gemini Enterprise Agent Platform), Amazon Bedrock och Amazon SageMaker AI, Together AI och Fireworks AI.',
    'OpenAI (uppdatering 8 maj 2026): finjusteringstjänsten avvecklas och tar inte emot nya användare. Mistral AI: finjusterings-API:t är märkt som utfasat i dokumentationen.',
  ] },
  { title: 'Kameran (station 3)', items: [
    'Google Creative Lab: Teachable Machine (2017, version 2.0 2019) – tränar en modell på bilder, ljud eller kroppsställningar direkt i webbläsaren. Prova också.',
  ] },
];
