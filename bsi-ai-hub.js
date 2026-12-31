/* =====================================================================
   SPECTRA — il copilota AI di BioSpecInfo (v2)
   Non solo una chat: un assistente agentico che conosce e OPERA
   davvero l'app — naviga sezioni, apre strumenti, cerca molecole —
   oltre a Chat, Esame Orale, Ripassa Oggi (spaced repetition SM-2
   vero) e Genera Guida.
   Un solo punto d'accesso dal menu ✨ (chiave 'aihub'), niente doppioni.
   File separato (non minificato) per restare leggibile e riusabile.
   ===================================================================== */
(function(){
'use strict';

/* ---------------------------------------------------------------------
   0. Storage helpers (usa le guardie già presenti in index.html se ci
      sono; altrimenti fallback locale sicuro)
--------------------------------------------------------------------- */
function loadJSON(key, fallback){
  try{
    if(typeof window.bsiLoadJSON === 'function') return window.bsiLoadJSON(key, fallback);
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function saveJSON(key, val){
  try{
    if(typeof window.bsiSaveJSON === 'function') return window.bsiSaveJSON(key, val);
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  }catch(e){ return false; }
}

/* ---------------------------------------------------------------------
   1. Provider engine — 5 servizi, tutti chiamati direttamente dal
      browser con la chiave dell'utente (nessun server BioSpecInfo nel
      mezzo). Formati di richiesta/streaming diversi per famiglia.
--------------------------------------------------------------------- */
var PROVIDERS = {
  groq: {
    rango: 50,
    name: 'Groq — velocissimo', family: 'openai', free: true,
    // Nome NON cablato: Groq ha ritirato llama-3.3-70b-versatile il 17/06/2026
    // e l'app rispondeva "The model does not exist or you do not have access
    // to it". I candidati sono solo un ripiego: il modello vero lo sceglie
    // risolviModelloOpenai() interrogando GET /models.
    model: null,
    // Verificato 09/2026 sulla pagina delle dismissioni di Groq:
    // llama-3.3-70b-versatile NON e' piu' servito da agosto 2026 e
    // llama-3.1-8b-instant e' deprecato. Restano solo i sostituti indicati
    // da Groq stesso.
    modelliCandidati: ['openai/gpt-oss-120b', 'qwen/qwen3.6-27b', 'openai/gpt-oss-20b'],
    url: 'https://api.groq.com/openai/v1/chat/completions',
    authHeader: function(k){ return { Authorization: 'Bearer ' + k }; },
    keyLink: 'console.groq.com → API Keys', placeholder: 'gsk_...',
    note: 'Il modello viene scelto da solo fra quelli che la tua chiave vede davvero.'
  },
  gemini: {
    rango: 40,
    name: 'Google Gemini Flash', family: 'gemini', free: true,
    // Il nome del modello NON e' cablato. Google ritira i modelli dall'endpoint
    // e un nome fisso prima o poi restituisce 404 ("models/gemini-1.5-flash is
    // not found for API version v1beta"): e' esattamente cio' che e' successo.
    // Viene risolto a runtime interrogando ListModels (vedi
    // risolviModelloGemini), con una cascata statica di riserva.
    model: null,
    // Ordine scelto per DURATA, non per potenza: 'gemini-flash-latest' e' un
    // alias, e un alias non viene ritirato — segue Google da solo. Sta primo
    // apposta. Poi il nome che l'API stessa ha indicato quando ha ritirato il
    // 2.5 ("Please update your code to use models/gemini-3.6-flash"): non e'
    // una mia congettura, e' cio' che ha risposto il fornitore.
    // I vecchi restano in coda: se un giorno la chiave vede solo quelli,
    // meglio un modello sorpassato che nessun modello.
    modelliCandidati: ['gemini-flash-latest', 'gemini-3.6-flash', 'gemini-2.5-flash',
                       'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-flash'],
    // La preferenza va DICHIARATA, non lasciata al bonus implicito: senza,
    // un modello di generazione successiva ma a pagamento (gemini-3-pro)
    // batterebbe il flash gratuito, e questa configurazione sceglierebbe un
    // modello che la chiave gratuita non puo' usare.
    preferisci: /flash/,
    keyLink: 'aistudio.google.com → Get API key', placeholder: 'AIza...',
    note: 'Il modello viene scelto da solo fra quelli che la tua chiave vede davvero: se Google ne ritira uno, Spectra passa al successivo senza che tu debba fare niente.'
  },
  // ── Gratuito "serio": fascia alta senza pagare nulla ────────────────────
  // NB: qui c'era anche NVIDIA NIM, tolta a settembre 2026. Il servizio e'
  // vivo e i modelli pure, ma non manda gli header CORS: dentro una pagina
  // web la chiamata non parte proprio, e nessuna correzione lato app puo'
  // cambiarlo — lo decide il server di NVIDIA. Restava in tendina solo per
  // far perdere 45 secondi a chi la sceglieva. Torna utile solo dietro il
  // proxy, dove la chiamata parte da un server (vedi proxy/README.md).
  zai: {
    rango: 45,
    name: 'Z.AI GLM-4.7-Flash', family: 'openai', free: true,
    // Gratuito SENZA scadenza (non crediti a esaurimento) e con function
    // calling vero: la combinazione che serve a un agente come Spectra.
    model: null,
    modelliCandidati: ['glm-4.7-flash', 'glm-4.5-flash', 'glm-4-flash'],
    preferisci: /flash/,
    url: 'https://api.z.ai/api/paas/v4/chat/completions',
    authHeader: function(k){ return { Authorization: 'Bearer ' + k }; },
    keyLink: 'z.ai → profilo → API Keys',
    placeholder: 'chiave alfanumerica',
    note: 'Gratuito e senza scadenza, forte su ragionamento e codice. Buon rincalzo quando gli altri hanno finito il minuto.'
  },
  // ── Frontiera, a pagamento ───────────────────────────────────────────────
  // Qui non si scelgono i modelli "grandi" ma quelli che vanno meglio su
  // GPQA Diamond: domande di livello dottorato in fisica, chimica e biologia.
  // E' l'unico banco che misura davvero cio' che serve a quest'app.
  openai: {
    rango: 98,
    name: 'OpenAI GPT-5.6 — record su GPQA', family: 'openai', free: false,
    model: null,
    // Sol e' in accesso limitato: se la chiave non lo vede, il risolutore
    // scala a Terra e poi a Luna senza che l'utente debba saperlo.
    modelliCandidati: ['gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna',
                       'gpt-5.5', 'gpt-5.1'],
    preferisci: /^gpt-5/,
    url: 'https://api.openai.com/v1/chat/completions',
    authHeader: function(k){ return { Authorization: 'Bearer ' + k }; },
    keyLink: 'platform.openai.com → API keys',
    placeholder: 'sk-proj-...',
    note: 'Il punteggio piu' + "'" + ' alto al mondo su GPQA Diamond (94,6%), il banco di domande scientifiche di livello dottorato: e' + "'" + ' il piu' + "'" + ' adatto a questa app. Circa 4$ per milione di token in ingresso.'
  },
  gemini_pro: {
    rango: 90,
    name: 'Google Gemini 3 Pro', family: 'gemini', free: false,
    model: null,
    // Stesso criterio del Flash: l'alias per primo, perche' non scade.
    modelliCandidati: ['gemini-pro-latest', 'gemini-3-pro', 'gemini-3.1-pro-preview',
                       'gemini-2.5-pro'],
    preferisci: /pro/,
    // Stessa chiave di AI Studio del Gemini gratuito: cambia solo che serve
    // la fatturazione attiva sul progetto.
    chiaveCondivisaCon: 'gemini',
    keyLink: 'aistudio.google.com → Get API key (serve la fatturazione attiva)',
    placeholder: 'AIza...',
    note: 'Frontiera con la finestra piu' + "'" + ' ampia: oltre 1 milione di token, quindi tesi intere in una sola richiesta. Usa la stessa chiave del Gemini gratuito.'
  },
  deepseek: {
    rango: 78,
    name: 'DeepSeek V4 — potenza a poco', family: 'openai', free: false,
    model: null,
    modelliCandidati: ['deepseek-v4-pro', 'deepseek-reasoner', 'deepseek-v4-flash',
                       'deepseek-chat'],
    preferisci: /pro|reasoner/,
    url: 'https://api.deepseek.com/v1/chat/completions',
    authHeader: function(k){ return { Authorization: 'Bearer ' + k }; },
    keyLink: 'platform.deepseek.com → API keys',
    placeholder: 'sk-...',
    note: 'Ragionamento di fascia alta a una frazione del costo: circa 0,66$ per milione di token in ingresso fuori dalle ore di punta. Il miglior rapporto qualita' + "'" + '/prezzo se paghi a consumo.'
  },
  // ── Gamma Claude, dal massimo all'economico ──────────────────────────────
  // Ogni modello ha vincoli API diversi: mandare a uno un parametro che non
  // supporta significa 400 secco. In particolare Haiku 4.5 NON accetta
  // output_config.effort e non ha la ricerca web di nuova generazione.
  claude_fable: {
    rango: 100,
    name: 'Claude Fable 5.1 — il massimo', family: 'anthropic', free: false,
    // Anthropic era l'UNICO fornitore col nome cablato: se un giorno ritira
    // questo modello, o la chiave non lo vede, non c'e' riserva. Ora ha i
    // candidati come tutti gli altri — costa una GET in piu', in cache 7
    // giorni, e toglie l'ultimo punto in cui l'app poteva fermarsi.
    model: null,
    modelliCandidati: ['claude-fable-5-1', 'claude-fable-5', 'claude-opus-5'],
    preferisci: /fable/,
    urlModelli: 'https://api.anthropic.com/v1/models',
    // Su Fable il ragionamento e' sempre attivo: si controlla solo la profondita'.
    thinking: { type: 'adaptive', display: 'summarized' },
    effort: 'xhigh',                 // il livello consigliato per il lavoro agentico
    webSearch: true, webSearchMaxUses: 8,
    // I classificatori di sicurezza possono declinare una richiesta (HTTP 200 con
    // stop_reason "refusal"). Con i fallback la stessa richiesta viene ripresa da
    // un altro modello nella stessa chiamata, invece di interrompersi e basta.
    fallbacks: 'default', beta: 'server-side-fallback-2026-07-01',
    maxTokens: 32000,
    url: 'https://api.anthropic.com/v1/messages',
    authHeader: function(k){ return { 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }; },
    keyLink: 'console.anthropic.com → API Keys', placeholder: 'sk-ant-...',
    note: 'Il modello più capace, per i problemi più difficili. Anche il più costoso.'
  },
  claude: {
    rango: 95,
    name: 'Claude Opus 5 (Anthropic)', family: 'anthropic', free: false,
    model: null,
    // Opus 4.8 e 4.7 stanno QUI e non nella tendina: costano quanto Opus 5
    // e sono una generazione indietro, quindi come scelta non convengono
    // mai — ma come riserva, se Opus 5 sparisce o la chiave non lo vede,
    // valgono esattamente quanto lui.
    modelliCandidati: ['claude-opus-5', 'claude-opus-4-8', 'claude-opus-4-7'],
    preferisci: /opus/,
    urlModelli: 'https://api.anthropic.com/v1/models',
    chiaveCondivisaCon: 'claude_fable',
    // Opus 5 ragiona di suo (adaptive thinking sempre attivo): e' il modello
    // piu' capace nell'incatenare strumenti, quindi il migliore per il Copilota.
    // display:'summarized' e' voluto — con il valore predefinito ('omitted') il
    // modello pensa in silenzio e l'utente vede solo una lunga pausa.
    thinking: { type: 'adaptive', display: 'summarized' },
    effort: 'high',
    webSearch: true, webSearchMaxUses: 6,
    maxTokens: 16000,
    url: 'https://api.anthropic.com/v1/messages',
    authHeader: function(k){ return { 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }; },
    keyLink: 'console.anthropic.com → API Keys', placeholder: 'sk-ant-...',
    note: 'A pagamento e separato dall\'abbonamento di claude.ai: serve credito API su console.anthropic.com.'
  },
  claude_sonnet: {
    rango: 85,
    name: 'Claude Sonnet 5 — equilibrato', family: 'anthropic', free: false,
    model: null,
    modelliCandidati: ['claude-sonnet-5', 'claude-sonnet-4-6'],
    preferisci: /sonnet/,
    urlModelli: 'https://api.anthropic.com/v1/models',
    chiaveCondivisaCon: 'claude_fable',
    thinking: { type: 'adaptive', display: 'summarized' },
    effort: 'high',
    webSearch: true, webSearchMaxUses: 5,
    maxTokens: 16000,
    url: 'https://api.anthropic.com/v1/messages',
    authHeader: function(k){ return { 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }; },
    keyLink: 'console.anthropic.com → API Keys', placeholder: 'sk-ant-...',
    note: 'Quasi la qualità di Opus a meno della metà del costo: la scelta di tutti i giorni.'
  },
  grok: {
    rango: 80,
    name: 'Grok 4.6 (xAI) — il migliore sugli agenti', family: 'openai', free: false,
    model: null,
    // Aggiornati 09/2026: la 4.6 e' uscita il 12/08/2026 e i candidati
    // precedenti (grok-4-fast, grok-3...) erano di due generazioni prima.
    modelliCandidati: ['grok-4.6', 'grok-4.5', 'grok-4.3', 'grok-4.1-fast', 'grok-4'],
    preferisci: /^grok-4/,
    url: 'https://api.x.ai/v1/chat/completions',
    authHeader: function(k){ return { Authorization: 'Bearer ' + k }; },
    keyLink: 'console.x.ai → API Keys', placeholder: 'xai-...',
    note: 'Il migliore sugli agenti che concatenano strumenti — cioè esattamente ciò che fa Spectra — e con il tasso di allucinazione più basso. Circa 2$ per milione di token in ingresso. Le versioni precedenti restano raggiungibili e arrivano a 1-2 milioni di token di contesto.'
  }
};
// Ogni configurazione porta la propria chiave di registro: serve a sapere,
// dato il solo oggetto provider, verso quale fornitore reale instradare.
Object.keys(PROVIDERS).forEach(function(k){ PROVIDERS[k].id = k; });
window.BSI_AI_PROVIDERS = PROVIDERS;

/* ---------------------------------------------------------------------
   1a-bis. PROXY OPZIONALE — Spectra senza chiave
   Se PROXY_URL punta a un Worker (vedi proxy/spectra-proxy.js), le chiavi
   stanno sul server e il browser non ne vede nessuna: chi apre il sito usa
   Spectra e basta. Se non e' configurato, tutto funziona come prima, con la
   chiave dell'utente salvata in locale — le due strade convivono.
   L'indirizzo del proxy NON e' un segreto: e' solo un URL. Il segreto e' la
   chiave, e quella resta su Cloudflare.
--------------------------------------------------------------------- */
var PROXY_URL = '';   // <-- incolla qui l'indirizzo del Worker dopo il deploy
                      //     es. 'https://spectra-proxy.tuonome.workers.dev'

// Da quale fornitore reale dipende ciascuna configurazione di modello.
var UPSTREAM = {
  groq: 'groq', gemini: 'gemini', grok: 'xai', zai: 'zai',
  openai: 'openai', deepseek: 'deepseek', gemini_pro: 'gemini',
  claude_fable: 'anthropic', claude: 'anthropic',
  claude_sonnet: 'anthropic'
};

function proxyUrl(){
  var u = '';
  // L'override locale serve a provare un proxy senza ripubblicare il sito.
  try{ u = localStorage.getItem('bsi_proxy_url') || ''; }catch(e){}
  if(!u) u = window.BSI_PROXY_URL || PROXY_URL || '';
  return String(u).replace(/\/+$/, '');
}

/* Quali fornitori il proxy copre davvero. Lo dice lui stesso da /stato: cosi'
   Spectra non offre come "senza chiave" un modello per cui il proxy non ha
   una chiave, che fallirebbe solo al primo messaggio. In attesa della
   risposta si assume nessuno, e la UI chiede la chiave come sempre. */
var _proxyFornitori = null;
var _proxyAtteso = null;
function proxyStato(){
  if(_proxyAtteso) return _proxyAtteso;
  var base = proxyUrl();
  if(!base){ _proxyFornitori = []; return Promise.resolve([]); }
  _proxyAtteso = fetch(base + '/stato', { method: 'GET' })
    .then(function(r){ return r.ok ? r.json() : { fornitori: [] }; })
    .then(function(j){ _proxyFornitori = (j && j.fornitori) || []; return _proxyFornitori; })
    .catch(function(){ _proxyFornitori = []; return []; });
  return _proxyAtteso;
}
// Sincrona: usata dove non si puo' aspettare (costruzione richiesta, UI).
// Vale solo dopo che proxyStato() ha risposto almeno una volta.
function proxyCopre(providerId){
  if(!proxyUrl() || !_proxyFornitori) return false;
  return _proxyFornitori.indexOf(UPSTREAM[providerId]) >= 0;
}
// Rotta verso il proxy per un percorso del fornitore, oppure null se il
// proxy non e' attivo per questo provider (allora si chiama diretto).
function viaProxy(providerId, percorso){
  if(!proxyCopre(providerId)) return null;
  return proxyUrl() + '/' + UPSTREAM[providerId] + percorso;
}
/* Rilegge lo stato del proxy. Serve quando l'indirizzo cambia a pagina gia'
   aperta (override in localStorage): senza, resterebbe valido l'elenco di
   fornitori del proxy precedente. */
function proxyRicarica(){ _proxyAtteso = null; _proxyFornitori = null; return proxyStato(); }
window.bsiProxy = { url: proxyUrl, stato: proxyStato, copre: proxyCopre, ricarica: proxyRicarica };

/* ---------------------------------------------------------------------
   1a. RISOLUZIONE DEL MODELLO — nessun nome cablato, per NESSUN fornitore
   I fornitori ritirano i modelli senza preavviso e l'app si ferma con un
   404. E' successo due volte:
     · Google: "models/gemini-1.5-flash is not found for API version v1beta"
     · Groq:   "The model llama-3.3-70b-versatile does not exist or you do
                not have access to it" (ritirato il 17/06/2026)
   Su OpenRouter e' anche peggio: gli id dei modelli gratuiti cambiano di
   continuo per costruzione.
   La correzione non e' scrivere il nome nuovo — sarebbe la stessa bomba a
   orologeria con la miccia piu' lunga — ma togliere il nome e chiederlo
   all'API, che sa quali modelli esistono per QUELLA chiave. (Il che risolve
   anche l'ambiguita' del messaggio di Groq: "non esiste" OPPURE "non ci hai
   accesso" sono casi diversi, e l'elenco per chiave li distingue.)
   La scelta va in cache una settimana, legata all'impronta della chiave.
--------------------------------------------------------------------- */
var GEMINI_ROOT = 'https://generativelanguage.googleapis.com/v1beta';
var MODELLO_CACHE_TTL = 7 * 24 * 3600 * 1000;
var GEMINI_META_TIMEOUT = 12000;

// Impronta a 32 bit (FNV-1a) della chiave: serve solo a non riusare la cache
// di una chiave per un'altra. La chiave in chiaro non viene mai duplicata qui.
function _improntaChiave(k){
  var h = 0x811c9dc5;
  for(var i = 0; i < k.length; i++){
    h ^= k.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h.toString(16);
}

function _cacheKey(provId){ return 'bsi_modello_' + provId; }
function modelloCacheLeggi(provId, apiKey){
  var c = loadJSON(_cacheKey(provId), null);
  if(!c || !c.model || c.k !== _improntaChiave(apiKey || '')) return null;
  if(!c.ts || (Date.now() - c.ts) > MODELLO_CACHE_TTL) return null;
  return c.model;
}
function modelloCacheScrivi(provId, apiKey, model){
  saveJSON(_cacheKey(provId), { model: model, k: _improntaChiave(apiKey || ''), ts: Date.now() });
}
function modelloCacheInvalida(provId){
  try{
    if(provId) localStorage.removeItem(_cacheKey(provId));
    else Object.keys(PROVIDERS).forEach(function(k){ localStorage.removeItem(_cacheKey(k)); });
  }catch(e){}
}
/* ---------------------------------------------------------------------
   MODELLI BOCCIATI — l'unica prova che un modello si puo' usare davvero
   Il catalogo NON basta. Google ha risposto:
     «This model models/gemini-2.5-flash is no longer available to new
      users. Please update your code to use models/gemini-3.6-flash»
   cioe' il modello ESISTE, i metadati rispondono, ListModels lo elenca —
   e generare da' 404. "Esiste" e "lo puoi usare tu, con questa chiave"
   sono due cose diverse, e solo la chiamata vera distingue.
   Senza memoria, la ri-risoluzione dopo il 404 ridava lo STESSO nome
   (il punteggio e' deterministico), quindi nuovo === vecchio e l'app si
   arrendeva. Ora il nome che ha fallito viene escluso: ogni tentativo
   prova per forza un modello diverso, e la ricerca termina.
   Legato all'impronta della chiave come la cache: "non disponibile per i
   nuovi utenti" dipende dalla chiave, non dal modello.
--------------------------------------------------------------------- */
// Quanti modelli diversi provare prima di arrendersi. Ogni tentativo e'
// garantito diverso dal precedente (il fallito viene bocciato), quindi il
// numero e' un tetto di lavoro, non una protezione da un ciclo infinito.
var TENTATIVI_MODELLO = 4;
/* ---------------------------------------------------------------------
   IL TETTO DI TOKEN, LETTO DAL FORNITORE
   Groq sul piano gratuito risponde:
     413 — Request too large ... on tokens per minute (TPM):
     Limit 8000, Requested 9568
   Il TETTO NON E' LA FINESTRA DI CONTESTO. Groq dichiara 131.000 token di
   contesto ed e' vero, ma il piano gratuito ne lascia passare 8.000 AL
   MINUTO: due numeri diversi, e quello che conta e' il secondo. Il costo
   fisso di Spectra — prompt di sistema piu' 35 definizioni di strumenti —
   supera gia' quel tetto da solo.
   Il budget per stringere la richiesta esisteva gia', ma era spento perche'
   nessun fornitore dichiarava un tetto. Scriverci 8000 a mano sarebbe
   l'ennesimo valore destinato a scadere: i piani cambiano, e cambiano per
   organizzazione. Il numero lo dice il fornitore nell'errore — si legge da
   li' e si ricorda, legato all'impronta della chiave perche' dipende dal
   piano di QUELLA chiave.
--------------------------------------------------------------------- */
var TETTI = 'bsi_tetti';
var TETTI_TTL = 30 * 24 * 60 * 60 * 1000;
/* MISURATO, non scelto a caso. Sullo stesso corpo Groq ha contato 9.568
   token dove stimaToken() ne dava 6.887: la stima a 4 caratteri per token
   sottovaluta di circa il 30% sugli schemi degli strumenti, che sono JSON
   fitto di parentesi e virgolette — ogni simbolo un token.
   Quindi il tetto dichiarato dal fornitore NON si usa tal quale: si punta al
   70%, altrimenti si ricadrebbe nello stesso 413 credendo di starci dentro.
   Meglio qualche strumento in meno di un turno che fallisce. */
var MARGINE_TETTO = 0.7;
function tettoUtile(t){ return t ? Math.floor(t * MARGINE_TETTO) : null; }

function tettoLeggi(provId, apiKey){
  var m = loadJSON(TETTI, {}) || {}, v = m[provId];
  if(!v || v.k !== _improntaChiave(apiKey || '')) return null;
  if(!v.ts || (Date.now() - v.ts) > TETTI_TTL) return null;
  return v.max || null;
}
function tettoScrivi(provId, apiKey, max){
  var m = loadJSON(TETTI, {}) || {};
  m[provId] = { k: _improntaChiave(apiKey || ''), max: max, ts: Date.now() };
  saveJSON(TETTI, m);
}
/* Estrae il tetto dal messaggio d'errore. Si accetta solo un numero
   plausibile: un "Limit 3" preso da una frase a caso renderebbe l'app
   inutilizzabile in modo molto peggiore del problema che risolve. */
function tettoDaErrore(msg){
  if(!msg) return null;
  var s = String(msg), m;
  var schemi = [
    /limit\s+(\d{3,7})[,\s]+requested/i,                 // Groq: "Limit 8000, Requested 9568"
    /maximum\s+(?:context\s+length|input)\s+is\s+(\d{3,7})/i,
    /tokens?\s+per\s+minute[^0-9]{0,40}(\d{3,7})/i,
    /reduce\s+(?:your\s+)?(?:message|input)[^0-9]{0,40}(\d{3,7})/i
  ];
  for(var i = 0; i < schemi.length; i++){
    m = s.match(schemi[i]);
    if(m && m[1]){
      var n = parseInt(m[1], 10);
      if(n >= 1000 && n <= 2000000) return n;
    }
  }
  return null;
}
window.bsiTetti = { leggi: tettoLeggi, scrivi: tettoScrivi, daErrore: tettoDaErrore, utile: tettoUtile };

var MODELLI_KO = 'bsi_modelli_ko';
var MODELLI_KO_TTL = 7 * 24 * 60 * 60 * 1000;

function _bocciatiTutti(){ return loadJSON(MODELLI_KO, {}) || {}; }
function bocciatiDi(provId, apiKey){
  var v = _bocciatiTutti()[provId];
  if(!v || v.k !== _improntaChiave(apiKey || '')) return {};
  var m = v.m || {}, ora = Date.now(), out = {};
  // Scadono: un modello puo' tornare disponibile, e tenerlo escluso per
  // sempre significherebbe perdere il migliore per un guasto di un giorno.
  Object.keys(m).forEach(function(n){ if(ora - m[n] <= MODELLI_KO_TTL) out[n] = m[n]; });
  return out;
}
function bocciaModello(provId, apiKey, nome){
  if(!provId || !nome) return;
  var tutti = _bocciatiTutti();
  var m = bocciatiDi(provId, apiKey);
  m[nome] = Date.now();
  tutti[provId] = { k: _improntaChiave(apiKey || ''), m: m };
  saveJSON(MODELLI_KO, tutti);
}
function modelloBocciato(provId, apiKey, nome){
  return !!bocciatiDi(provId, apiKey)[nome];
}
window.bsiModelliBocciati = { elenco: bocciatiDi, boccia: bocciaModello, e: modelloBocciato };

/* Il fornitore a volte dice QUALE usare al suo posto. E' la fonte piu'
   attendibile che esista — piu' di qualunque punteggio scritto da me,
   perche' viene dal fornitore, e' aggiornata al momento e non puo'
   scadere. Va letta prima di provare a indovinare. */
function modelloSuggeritoDaErrore(msg){
  if(!msg) return null;
  var s = String(msg);
  var schemi = [
    /use\s+models\/([A-Za-z0-9._\-]+)/i,          // Gemini: "use models/gemini-3.6-flash"
    /use\s+`([^`]+)`/i,                            // "use `gpt-5.6` instead"
    /use\s+([A-Za-z0-9._\/\-]+)\s+instead/i,
    /switch\s+to\s+([A-Za-z0-9._\/\-]+)/i,
    /replaced\s+by\s+([A-Za-z0-9._\/\-]+)/i
  ];
  for(var i = 0; i < schemi.length; i++){
    var m = s.match(schemi[i]);
    if(!m || !m[1]) continue;
    var nome = m[1].replace(/^models\//, '').replace(/[.,;:'")\]]+$/, '');
    // Un nome di modello ha sempre una cifra o un trattino. Senza questo
    // filtro "We recommend you to use the Interactions API" diventerebbe
    // un modello chiamato "the".
    if(!/[0-9]/.test(nome) && nome.indexOf('-') < 0) continue;
    if(/^[A-Za-z0-9][A-Za-z0-9._\/\-]{2,60}$/.test(nome)) return nome;
  }
  return null;
}
window.bsiModelloSuggerito = modelloSuggeritoDaErrore;

// nomi storici, mantenuti per non toccare i richiami esistenti
function geminiCacheLeggi(apiKey){ return modelloCacheLeggi('gemini', apiKey); }
function geminiCacheScrivi(apiKey, model){ modelloCacheScrivi('gemini', apiKey, model); }
function geminiCacheInvalida(){ modelloCacheInvalida('gemini'); }

/* UN CONTROLLER CHE ASCOLTA DUE VOCI.
   Le chiamate di servizio (elenco dei modelli, metadati) avevano ciascuna il
   proprio timeout ma NON il segnale dell'utente: premere Stop mentre erano in
   corso non faceva nulla, e si restava fermi fino allo scadere del loro
   timeout. Misurato: Stop premuto a 1,5 s, pulsante Invia di nuovo
   disponibile solo dopo ~10 s — cioe' la richiesta non si fermava affatto,
   scadeva.
   Questo aiutante fonde le due condizioni: annulla allo scadere del tempo
   OPPURE quando l'utente lo chiede, quale che arrivi prima. */
function _annullaCon(timeoutMs, abortSignal){
  var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
  if(!ctrl) return { signal: undefined, stop: function(){} };
  var t = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, timeoutMs);
  var suAbort = function(){ try{ ctrl.abort(); }catch(e){} };
  if(abortSignal){
    if(abortSignal.aborted) suAbort();
    else abortSignal.addEventListener('abort', suAbort);
  }
  return {
    signal: ctrl.signal,
    stop: function(){
      clearTimeout(t);
      if(abortSignal && abortSignal.removeEventListener)
        abortSignal.removeEventListener('abort', suAbort);
    }
  };
}

// GET con timeout: senza, una richiesta appesa bloccherebbe l'invio del
// messaggio per sempre, prima ancora che parta il timeout di inattivita'.
async function _getConTimeout(url, abortSignal){
  var a = _annullaCon(GEMINI_META_TIMEOUT, abortSignal);
  try{
    return await fetch(url, a.signal ? { method: 'GET', signal: a.signal } : { method: 'GET' });
  } finally { a.stop(); }
}

/* Percorso dei metadati Gemini: via proxy quando c'e' (nessuna chiave nel
   browser), altrimenti diretto con la chiave dell'utente. */
function geminiMetaUrl(percorso, apiKey){
  var p = viaProxy('gemini', '/v1beta' + percorso);
  if(p) return p;
  return GEMINI_ROOT + percorso +
         (percorso.indexOf('?') >= 0 ? '&' : '?') + 'key=' + encodeURIComponent(apiKey);
}

async function geminiListModels(apiKey, abortSignal){
  var out = [], token = '', giri = 0;
  while(giri++ < 5){
    var u = geminiMetaUrl('/models?pageSize=200' +
            (token ? '&pageToken=' + encodeURIComponent(token) : ''), apiKey);
    var r = await _getConTimeout(u, abortSignal);
    if(!r.ok) throw new Error('ListModels HTTP ' + r.status);
    var j = await r.json();
    if(j && j.models && j.models.length) out = out.concat(j.models);
    token = (j && j.nextPageToken) || '';
    if(!token) break;
  }
  return out;
}

async function geminiEsiste(apiKey, nome, abortSignal){
  try{
    var r = await _getConTimeout(geminiMetaUrl('/models/' + encodeURIComponent(nome), apiKey), abortSignal);
    return !!(r && r.ok);
  }catch(e){ return false; }
}

/* Punteggio di un modello restituito da ListModels. -1 = da scartare.
   Criteri, in ordine di peso: versione piu' recente, famiglia flash
   (gratuita e veloce), niente varianti sperimentali o specializzate. */
function punteggioGemini(m, p){
  if(!m || !m.name) return -1;
  var n = String(m.name).replace(/^models\//, '');
  if(!/^gemini-/.test(n)) return -1;
  var meth = m.supportedGenerationMethods || [];
  // Spectra parla solo in streaming: un modello che non lo espone e' inutile.
  if(meth.indexOf('streamGenerateContent') < 0) return -1;
  // Modelli non conversazionali o con protocollo diverso (audio nativo, Live
  // API, generazione di immagini/video): risponderebbero, ma non a noi.
  if(/embedding|aqa|imagen|veo|tts|image-generation|native-audio|live-|learnlm|gemma/.test(n)) return -1;
  var s = 0;
  // Il numero minore e' OPZIONALE: dalla generazione 3 Google lo ha tolto dai
  // nomi ("gemini-3-pro", non "gemini-3.0-pro"). Pretendendo il punto, i
  // modelli PIU' NUOVI non venivano riconosciuti come versioni e valevano
  // quanto un alias generico — quindi perdevano contro i vecchi, e
  // l'aggiornamento automatico non sarebbe mai scattato.
  var v = n.match(/^gemini-(\d+)(?:\.(\d+))?/);
  if(v) s += parseInt(v[1], 10) * 100 + (v[2] ? parseInt(v[2], 10) * 10 : 0);
  else s += 150;                       // alias tipo 'gemini-flash-latest'
  // La preferenza dichiarata dalla configurazione vince su tutto: e' cio' che
  // distingue "Gemini Flash" da "Gemini 3 Pro", che condividono famiglia,
  // endpoint e chiave ma vogliono modelli opposti.
  if(p && p.preferisci && p.preferisci.test(n)) s += 200;
  if(/flash/.test(n)) s += 40;
  else if(/pro/.test(n)) s += 10;
  if(/-lite/.test(n)) s -= 15;
  if(/(exp|preview|-\d{3,})/.test(n)) s -= 30;
  if(/thinking/.test(n)) s -= 5;
  if(/-8b/.test(n)) s -= 20;
  return s;
}

async function risolviModelloGemini(p, apiKey, forzaRefresh, abortSignal){
  // p era cablato a PROVIDERS.gemini: con due configurazioni sulla stessa
  // famiglia (Flash gratuito e 3 Pro a pagamento) avrebbe risolto entrambe
  // sui candidati del Flash.
  if(!p) p = PROVIDERS.gemini;
  var riserva = p.modelliCandidati || [p.model];
  // Col proxy la chiave non c'e' (sta sul server) ma la risoluzione funziona
  // lo stesso, passando di li'. Senza ne' chiave ne' proxy non c'e' niente da
  // interrogare: si torna subito la riserva.
  if(!apiKey && !proxyCopre(p.id)) return riserva[0];
  if(!forzaRefresh){
    var c = modelloCacheLeggi(p.id, apiKey);
    if(c) return c;
  }
  var scelto = null;
  try{
    var lista = await geminiListModels(apiKey, abortSignal);
    var best = null, bestS = -1;
    for(var i = 0; i < lista.length; i++){
      var nomeI = String(lista[i] && lista[i].name || '').replace(/^models\//, '');
      // Gia' bocciato dalla chiamata vera: il catalogo lo elenca ancora, ma
      // generare da' 404. Il catalogo dice cosa esiste, non cosa e' usabile.
      if(modelloBocciato(p.id, apiKey, nomeI)) continue;
      var s = punteggioGemini(lista[i], p);
      if(s > bestS){ bestS = s; best = lista[i]; }
    }
    if(best && bestS >= 0) scelto = String(best.name).replace(/^models\//, '');
  }catch(e){ /* ListModels non raggiungibile: si passa alla cascata */ }

  if(!scelto){
    for(var j = 0; j < riserva.length; j++){
      if(modelloBocciato(p.id, apiKey, riserva[j])) continue;
      if(await geminiEsiste(apiKey, riserva[j], abortSignal)){ scelto = riserva[j]; break; }
    }
  }
  // Ultimo ripiego: il primo candidato NON bocciato. Restituire uno gia'
  // fallito manderebbe la ri-risoluzione a sbattere sullo stesso 404.
  if(!scelto){
    for(var q = 0; q < riserva.length; q++){
      if(!modelloBocciato(p.id, apiKey, riserva[q])) return riserva[q];
    }
  }
  // Se anche le sonde falliscono (rete giu', chiave non valida) si usa il primo
  // candidato: meglio l'errore vero della chiamata di generazione — "API key
  // not valid" — di un errore inventato qui che nasconde la causa.
  if(!scelto) return riserva[0];
  modelloCacheScrivi(p.id, apiKey, scelto);
  return scelto;
}
/* --- Fornitori OpenAI-compatibili (Groq, OpenRouter, xAI) ------------
   Tutti espongono GET <base>/models con l'elenco di cio' che la chiave
   vede. Qui i candidati contano di piu' che su Gemini: i nomi non seguono
   uno schema di versione confrontabile ("openai/gpt-oss-120b" contro
   "qwen/qwen3.6-27b"), quindi l'ordine dei candidati E' la preferenza, e
   l'elenco serve a saltare quelli spariti. */

// L'endpoint dei modelli si ricava da quello della chat, quando seguono la
// convenzione OpenAI. Chi non la segue (GitHub Models tiene il catalogo su un
// percorso diverso dall'inferenza) lo dichiara con urlModelli.
function urlModelliOpenai(p){
  var diretto = p.urlModelli || p.url.replace(/\/chat\/completions$/, '/models');
  try{
    var viaP = viaProxy(p.id, new URL(diretto).pathname);
    if(viaP) return viaP;
  }catch(e){}
  return diretto;
}

async function listaModelliOpenai(p, apiKey, abortSignal){
  var h = {};
  // Col proxy l'autenticazione la mette il Worker: non va aggiunta qui.
  if(!proxyCopre(p.id)) h = p.authHeader(apiKey);
  var a = _annullaCon(GEMINI_META_TIMEOUT, abortSignal);
  var r;
  try{
    var opz = { method: 'GET', headers: h };
    if(a.signal) opz.signal = a.signal;
    r = await fetch(urlModelliOpenai(p), opz);
  } finally { a.stop(); }
  if(!r.ok) throw new Error('models HTTP ' + r.status);
  var j = await r.json();
  // Tre forme in circolazione: {data:[...]} (OpenAI), {models:[...]} e la
  // lista nuda (il catalogo di GitHub Models).
  var dati = Array.isArray(j) ? j : ((j && (j.data || j.models)) || []);
  return dati.map(function(m){
    if(typeof m === 'string') return m;
    return (m && (m.id || m.name)) || '';
  }).filter(Boolean);
}

/* Usato solo quando NESSUN candidato esiste piu': fra i modelli disponibili
   se ne sceglie uno plausibile per una chat con strumenti. */
function punteggioOpenai(id, p){
  var n = String(id).toLowerCase();
  // Modelli che non servono a una conversazione: trascrizione, sintesi vocale,
  // classificatori di sicurezza, embedding, immagini.
  if(/whisper|tts|audio|embed|guard|moderat|rerank|image|vision-only|dall-e|sdxl|flux/.test(n)) return -1;
  var s = 0;
  if(p.preferisci && p.preferisci.test(id)) s += 100;
  // A parita' d'altro un modello piu' grande ragiona meglio: 120b > 70b > 8b.
  var b = n.match(/(\d+(?:\.\d+)?)\s*b(?![a-z0-9])/);
  if(b) s += Math.min(parseFloat(b[1]), 200) / 2;
  if(/instruct|chat|-it\b/.test(n)) s += 10;
  if(/preview|alpha|beta|experimental|-exp/.test(n)) s -= 20;
  return s;
}

async function risolviModelloOpenai(p, apiKey, forzaRefresh, abortSignal){
  var riserva = p.modelliCandidati || [p.model];
  if(!apiKey && !proxyCopre(p.id)) return riserva[0];
  if(!forzaRefresh){
    var c = modelloCacheLeggi(p.id, apiKey);
    if(c) return c;
  }
  var scelto = null;
  try{
    var disponibili = await listaModelliOpenai(p, apiKey, abortSignal);
    var insieme = {};
    disponibili.forEach(function(id){ insieme[id] = true; });
    // 1. il primo candidato ancora esistente e non gia' bocciato
    for(var i = 0; i < riserva.length && !scelto; i++){
      if(insieme[riserva[i]] && !modelloBocciato(p.id, apiKey, riserva[i])) scelto = riserva[i];
    }
    // 2. nessun candidato sopravvissuto: si sceglie fra cio' che c'e'
    if(!scelto){
      // bestS parte da -1, non da 0: solo -1 significa "da scartare". Un
      // modello valido ma senza indizi nel nome (nessuna taglia, nessun
      // "instruct") vale 0, e va comunque preso se e' l'unico rimasto.
      var best = null, bestS = -1;
      for(var j = 0; j < disponibili.length; j++){
        if(modelloBocciato(p.id, apiKey, disponibili[j])) continue;
        var s = punteggioOpenai(disponibili[j], p);
        if(s > bestS){ bestS = s; best = disponibili[j]; }
      }
      scelto = best;
    }
  }catch(e){ /* elenco non raggiungibile: si usa la riserva */ }
  // 3. si lascia parlare l'errore vero della chiamata di generazione, invece
  //    di inventarne uno qui che nasconderebbe la causa. Si parte pero' dal
  //    primo candidato NON bocciato: tornare uno gia' fallito manderebbe la
  //    ri-risoluzione a sbattere sullo stesso 404, all'infinito.
  if(!scelto){
    for(var q = 0; q < riserva.length; q++){
      if(!modelloBocciato(p.id, apiKey, riserva[q])) return riserva[q];
    }
    return riserva[0];
  }
  modelloCacheScrivi(p.id, apiKey, scelto);
  return scelto;
}

/* Punto unico: dato un provider, restituisce il modello da usare. Per
   Anthropic i nomi sono stabili e scelti esplicitamente dall'utente
   (sono a pagamento), quindi restano come sono. */
async function risolviModello(p, apiKey, forzaRefresh, abortSignal){
  if(!p.modelliCandidati) return p.model;
  if(p.family === 'gemini') return risolviModelloGemini(p, apiKey, forzaRefresh, abortSignal);
  return risolviModelloOpenai(p, apiKey, forzaRefresh, abortSignal);
}

// esposti per i test e per un eventuale "ricontrolla i modelli" dalla UI
window.bsiGeminiRisolvi = function(apiKey, forza){ return risolviModelloGemini(PROVIDERS.gemini, apiKey, forza); };
window.bsiRisolviModello = risolviModello;
window.bsiGeminiReset = function(provId){ modelloCacheInvalida(provId); };

/* ---------------------------------------------------------------------
   1b-ter. MEMORIA DEI FORNITORI IRRAGGIUNGIBILI
   Un servizio puo' esistere, essere attivo, avere una chiave valida ed
   essere comunque inutilizzabile QUI: dentro una pagina web la chiamata
   parte solo se il fornitore manda gli header CORS. Il browser, per non
   dare informazioni a chi sonda la rete, non dice mai PERCHE' un fetch e'
   fallito: rete assente, CORS negato e servizio ritirato arrivano tutti
   come lo stesso "failed".
   Non basta cercarlo una volta e scriverlo in un elenco: la risposta cambia
   senza preavviso, e comunque vale per quella rete, quel browser, quella
   estensione che blocca le richieste. Quindi non lo decido io: lo impara
   l'app, sul campo, per l'utente che la sta usando.
     · ogni fallimento di rete viene annotato con data e conteggio;
     · una risposta HTTP qualsiasi — anche un 401 — cancella l'annotazione,
       perche' dimostra che il browser al server ci arriva;
     · gli annotati finiscono in fondo alla lista di riserva e Modalita'
       Nucleo non li sceglie piu';
     · dopo 24 ore si ritentano lo stesso: una rete giu' per un minuto non
       e' un servizio incompatibile, e cancellare per sempre un fornitore
       per un guasto passeggero sarebbe peggio del problema.
   Non vengono MAI rimossi dall'elenco: se e' l'unico fornitore configurato
   dev'essere provato comunque.
--------------------------------------------------------------------- */
var KO_MEMORIA = 'bsi_prov_ko';
var KO_TTL_MS = 24 * 60 * 60 * 1000;

function koLeggi(){
  try{
    var m = JSON.parse(localStorage.getItem(KO_MEMORIA) || '{}');
    return (m && typeof m === 'object') ? m : {};
  }catch(e){ return {}; }
}
function koScrivi(m){
  try{
    if(Object.keys(m).length) localStorage.setItem(KO_MEMORIA, JSON.stringify(m));
    else localStorage.removeItem(KO_MEMORIA);   // niente voci = niente chiave
  }catch(e){}
}
/* Annota il fallimento. Si conta anche quante volte di fila e' successo:
   una volta puo' essere la rete, tre volte e' il servizio. */
function segnaIrraggiungibile(id){
  if(!id || !PROVIDERS[id]) return;
  var m = koLeggi();
  var v = (m[id] && typeof m[id] === 'object') ? m[id] : null;
  // Il conteggio riparte se l'ultimo fallimento e' vecchio: sommare episodi
  // lontani mesi farebbe sembrare cronico un guasto capitato due volte.
  var n = (v && v.t && (Date.now() - v.t) <= KO_TTL_MS) ? (v.n || 1) : 0;
  m[id] = { t: Date.now(), n: n + 1 };
  koScrivi(m);
}
function segnaRaggiungibile(id){
  var m = koLeggi();
  if(m[id] === undefined) return;
  delete m[id];
  koScrivi(m);
}
function irraggiungibileDaPoco(id){
  var v = koLeggi()[id];
  return !!(v && v.t && (Date.now() - v.t) <= KO_TTL_MS);
}
/* Quante volte di fila, dentro la finestra. Da 2 in su vale la pena dirlo
   all'utente invece di limitarsi a scavalcare il fornitore in silenzio. */
function volteIrraggiungibile(id){
  var v = koLeggi()[id];
  if(!v || !v.t || (Date.now() - v.t) > KO_TTL_MS) return 0;
  return v.n || 1;
}
window.bsiIrraggiungibili = {
  segna: segnaIrraggiungibile, ok: segnaRaggiungibile,
  recente: irraggiungibileDaPoco, volte: volteIrraggiungibile,
  elenco: koLeggi
};

/* ---------------------------------------------------------------------
   1b-quater. LA PROVA — misurare invece di scoprirlo per sbaglio
   Aspettare il primo messaggio per sapere se un fornitore risponde e' il
   modo peggiore: si scopre DOPO aver creato l'account e la chiave, e si
   paga con 45 secondi di attesa.
   La cosa si puo' misurare in anticipo, e per giunta SENZA CHIAVE: la
   domanda «questo browser riesce a contattare il server?» ha risposta
   affermativa anche quando il server risponde 401. Se la fetch si conclude
   in qualunque modo, il vincolo CORS e' passato; se viene respinta prima,
   no. Con una chiave finta si prova esattamente lo stesso.
   Si usa la STESSA url e le STESSE intestazioni della chiamata vera
   (buildRequest, quindi anche il proxy quando c'e'): il preflight dipende
   da quelle, e provare un indirizzo diverso non dimostrerebbe niente. Il
   corpo invece e' minimo — un token — perche' su una chiave valida la
   prova non deve costare quota.
--------------------------------------------------------------------- */
var PROVA_TIMEOUT_MS = 12000;

function corpoMinimo(p){
  var mod = p.model || (p.modelliCandidati && p.modelliCandidati[0]) || '';
  if(p.family === 'gemini') return { contents: [{ role: 'user', parts: [{ text: 'ping' }] }] };
  if(p.family === 'anthropic') return { model: mod, max_tokens: 1, messages: [{ role: 'user', content: 'ping' }] };
  return { model: mod, messages: [{ role: 'user', content: 'ping' }], max_tokens: 1 };
}

/* esiti: 'ok' (risponde), 'chiave' (risponde ma la chiave non va),
          'bloccato' (il browser non ci arriva), 'lento' (nessuna risposta) */
async function provaFornitore(id){
  var p = PROVIDERS[id];
  if(!p) return { id: id, nome: id, esito: 'bloccato' };
  var t0 = Date.now();
  var chiaveVera = chiaveDaUsare(id);
  var chiave = (!chiaveVera || chiaveVera === CHIAVE_VIA_PROXY) ? 'prova-senza-chiave' : chiaveVera;
  var req;
  try{
    req = buildRequest(p, chiave, [{ role: 'user', content: 'ping' }], '', null);
  }catch(e){
    return { id: id, nome: p.name, esito: 'bloccato', ms: 0 };
  }
  req.body = corpoMinimo(p);
  var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
  var scaduto = false;
  var tm = setTimeout(function(){ scaduto = true; if(ctrl){ try{ ctrl.abort(); }catch(e){} } }, PROVA_TIMEOUT_MS);
  try{
    var res = await fetch(req.url, { method: 'POST', headers: req.headers,
      body: JSON.stringify(req.body), signal: ctrl ? ctrl.signal : undefined });
    clearTimeout(tm);
    // Ha risposto: il browser ci arriva. E' l'unica cosa che la prova
    // vuole sapere, e vale anche se la risposta e' un errore.
    segnaRaggiungibile(id);
    var chiaveNo = (res.status === 401 || res.status === 403) && chiaveVera && chiaveVera !== CHIAVE_VIA_PROXY;
    return { id: id, nome: p.name, esito: chiaveNo ? 'chiave' : 'ok',
             stato: res.status, ms: Date.now() - t0,
             conChiave: !!chiaveVera };
  }catch(e){
    clearTimeout(tm);
    segnaIrraggiungibile(id);
    return { id: id, nome: p.name, esito: scaduto ? 'lento' : 'bloccato',
             ms: Date.now() - t0, conChiave: !!chiaveVera };
  }
}

/* Prova tutti insieme: in parallelo ci vogliono i secondi del piu' lento,
   non la somma. onEsito riceve ogni risultato appena arriva, cosi' la
   schermata si riempie mentre la prova va avanti. */
function provaTuttiIFornitori(onEsito){
  var ids = Object.keys(PROVIDERS);
  return Promise.all(ids.map(function(id){
    return provaFornitore(id).then(function(r){
      if(onEsito){ try{ onEsito(r); }catch(e){} }
      return r;
    });
  }));
}
window.bsiProva = { uno: provaFornitore, tutti: provaTuttiIFornitori };

/* ---------------------------------------------------------------------
   1b-bis. MODALITA' NUCLEO — quando serve tutta la potenza disponibile
   Non e' un interruttore decorativo: cambia quattro cose insieme, che da
   sole non basterebbero.
     · sceglie la configurazione piu' capace fra quelle per cui c'e' una
       chiave (rango), e lo DICE — non si cambia modello di nascosto a
       qualcuno che potrebbe pagare a consumo;
     · alza i giri del ciclo agentico da 10 a 16: una catena lunga di
       strumenti si esauriva a meta';
     · porta il ragionamento al massimo sui modelli che lo espongono;
     · aggiunge al prompt di sistema l'istruzione di lavorare per passaggi
       verificati invece che per risposta rapida.
   Costa piu' quota, e su un servizio a pagamento costa piu' soldi: per
   questo e' un interruttore e non il comportamento predefinito.
--------------------------------------------------------------------- */
var GIRI_NORMALE = 10, GIRI_NUCLEO = 16;
function nucleoAttivo(){
  try{ return localStorage.getItem('bsi_nucleo') === '1'; }catch(e){ return false; }
}
function setNucleo(v){
  try{ localStorage.setItem('bsi_nucleo', v ? '1' : '0'); }catch(e){}
}
/* La configurazione piu' capace fra quelle utilizzabili adesso. */
function migliorProvider(){
  // -Infinity e non -1: con la penalita' qui sotto un rango puo' diventare
  // negativo, e partendo da -1 l'unico fornitore configurato non verrebbe
  // scelto — Modalita' Nucleo resterebbe senza modello.
  var best = null, bestR = -Infinity;
  Object.keys(PROVIDERS).forEach(function(id){
    if(!chiaveDaUsare(id)) return;
    var r = PROVIDERS[id].rango || 0;
    // Un fornitore che da questo browser non risponde non e' "il piu'
    // capace": e' il piu' capace sulla carta e zero nei fatti. Va dietro a
    // tutti, ma resta eleggibile se non c'e' altro.
    if(irraggiungibileDaPoco(id)) r -= 1000;
    if(r > bestR){ bestR = r; best = id; }
  });
  return best;
}
var PROMPT_NUCLEO = "\n\nMODALITA' APPROFONDITA. Hai piu' passaggi a disposizione del solito: " +
  "usali. Prima di rispondere scomponi il problema nei suoi passaggi, invoca uno strumento per " +
  "OGNI quantita' numerica invece di stimarne qualcuna a memoria, e confronta i risultati fra loro " +
  "per coerenza dimensionale e ordine di grandezza. Se due strade portano a numeri diversi, dillo " +
  "e spiega quale e' affidabile e perche'. Meglio una risposta lenta e verificata che una rapida " +
  "e plausibile.";
window.bsiNucleo = { attivo: nucleoAttivo, imposta: setNucleo, migliore: migliorProvider };

/* ---------------------------------------------------------------------
   1c. BUDGET DELLA RICHIESTA
   Alcuni gratuiti hanno un tetto di token IN INGRESSO molto basso: GitHub
   Models ne accetta 8.000 per richiesta. Il costo fisso di Spectra e' gia'
   circa 8.150 — 2.000 di prompt di sistema piu' 6.128 di definizioni dei
   32 strumenti — quindi senza budget quel servizio fallirebbe al primo
   messaggio, prima ancora che l'utente scriva.
   Con il budget si spende dove serve: si mandano gli strumenti PERTINENTI
   alla domanda invece di tutti e 32, e si taglia la cronologia piu' vecchia.
   Sui provider senza tetto stretto non cambia niente.
--------------------------------------------------------------------- */

// Stima, non conteggio: circa 4 caratteri per token. Basta per decidere cosa
// tagliare, e non richiede un tokenizzatore da 300 KB nella pagina.
function stimaToken(x){
  if(x == null) return 0;
  var s = (typeof x === 'string') ? x : JSON.stringify(x);
  return Math.ceil(s.length / 4);
}

// Strumenti che restano SEMPRE, anche col budget piu' stretto: senza questi
// Spectra smette di essere un copilota e torna a essere una chat.
var STRUMENTI_SEMPRE = ['calcola', 'naviga_sezione', 'cerca_nel_database'];

/* Parole con cui la gente CHIEDE una cosa, che non sono quelle con cui lo
   strumento e' documentato. La descrizione di 'astrofisica' parla di Wien e
   Stefan-Boltzmann; l'utente scrive "che temperatura ha questa nebulosa".
   Confrontare la domanda con la sola descrizione non trova nulla — misurato:
   su una domanda di astrochimica veniva scelta 'farmacocinetica'.
   Questa mappa sta FUORI dal registro TOOLS di proposito: non deve finire
   nello schema mandato al modello, che descrive gli strumenti, non come si
   chiedono. */
var PAROLE_STRUMENTO = {
  naviga_sezione: 'apri vai mostra sezione pagina schermata portami',
  apri_strumento: 'apri avvia lancia strumento laboratorio simulatore visualizzatore',
  cerca_molecola: 'molecola composto sostanza struttura formula smiles cerca trova',
  disegna_molecola: 'disegna struttura molecola smiles mostra visualizza scheletro formula',
  mostra_spettri: 'spettro spettri nmr infrarosso massa raman ultravioletto diagramma picchi mostra',
  analizza_molecola: 'analizza molecola picchi banda gruppo funzionale interpretazione spettro nmr infrarosso massa',
  calcola: 'calcola quanto risultato conto espressione numero valore',
  risolvi_equazione: 'risolvi equazione incognita sistema radici grado',
  analisi_dati: 'dati serie media deviazione regressione correlazione grafico tabella',
  spettroscopia: 'spettro spettri infrarosso segnale picco banda assorbimento risonanza chimico',
  biochimica: 'proteina enzima amminoacido dna rna peptide metabolismo glicolisi krebs cellula',
  farmacocinetica: 'farmaco dose posologia clearance emivita plasma somministrazione paziente terapia',
  termodinamica: 'entalpia entropia energia gibbs calore lavoro spontaneo reazione temperatura',
  equilibrio_acido_base: 'acido base tampone titolazione neutro alcalino idrolisi dissociazione',
  cinetica: 'velocita ordine reazione costante arrhenius attivazione catalisi meccanismo',
  gas_e_soluzioni: 'gas pressione volume mole ideale molarita concentrazione diluizione osmotica solubilita',
  quantistica_e_spettroscopia: 'orbitale elettrone onda fotone livello energia atomo quantico idrogeno bohr planck',
  elettrochimica: 'pila cella elettrodo potenziale redox nernst corrente elettrolisi ossidazione riduzione',
  astrofisica: 'stella stellare nebulosa galassia cosmo universo pianeta astro spaziale luminosita temperatura corpo nero interstellare cometa',
  nucleare: 'nucleo radioattivo decadimento isotopo fissione fusione neutrone protone becquerel legame nucleone',
  statistica_inferenziale: 'test ipotesi significativo campione media confronto student chi quadro intervallo confidenza',
  cristallografia: 'cristallo reticolo cella diffrazione bragg miller simmetria solido raggi',
  bilancia_equazione: 'bilancia bilanciare equazione reazione coefficiente reagente prodotto',
  stechiometria: 'quanti grammi resa reagente limitante moli prodotto reazione quantita',
  cerca_pubchem: 'pubchem banca dati proprieta composto cerca scheda',
  massa_molecolare: 'massa molecolare peso formula bruta molare grammi mole',
  valuta_druglikeness: 'farmaco druglike lipinski assorbimento orale biodisponibile candidato',
  converti_unita: 'converti conversione unita misura equivale trasforma',
  costante_fisica: 'costante avogadro planck boltzmann gas universale valore',
  cerca_letteratura: 'articolo paper studio ricerca letteratura pubmed pubblicazione bibliografia fonte',
  ricorda: 'ricorda segna memorizza appunta nota tieni presente',
  ricordi: 'ricordi sai cosa avevo detto memoria precedente',
  cerca_nel_database: 'database interno app dataset elenco scheda archivio biospecinfo',
  apri_animazione: 'animazione video meccanismo mostrami visualizza movimento',
  stato_app: 'dove sono adesso schermata corrente stato apertura',
  risolvi_matematica: 'derivata integrale limite studio funzione serie taylor dominio equazione differenziale autovalori matrice laplace fourier residui semplifica primitiva',
  risolvi_fisica: 'proiettile piano inclinato molla pendolo orbita carica campo condensatore resistenza circuito lente onda fotone relativita nucleo decadimento stella esercizio problema fisica',
  risolvi_chimica: 'esercizio problema chimica stechiometria titolazione tampone solubilita pila elettrolisi entalpia cinetica equilibrio colligative assorbanza grammi moli'
};

/* Radice di una parola: i primi 5 caratteri. Serve perche' l'italiano
   flette — "nebulosa" e "nebulose", "temperatura" e "temperature" devono
   contare come la stessa cosa, e un confronto esatto le mancherebbe. */
function _radice(w){ return w.slice(0, 5); }
function _radici(testo){
  var out = {};
  (String(testo).toLowerCase().match(/[a-zàèéìòùç]{4,}/g) || []).forEach(function(w){
    out[_radice(w)] = 1;
  });
  return out;
}

/* Quanto uno strumento c'entra con quello che si sta dicendo. Pesa di piu'
   le parole con cui lo si chiede, di meno quelle con cui e' documentato.
   Tutto locale: nessun giro in piu' al modello per scegliere gli strumenti. */
function rilevanzaStrumento(t, radiciTesto){
  var punti = 0;
  var chiavi = PAROLE_STRUMENTO[t.name] || '';
  var viste = {};
  (chiavi.match(/[a-zàèéìòùç]{4,}/g) || []).forEach(function(w){
    var r = _radice(w);
    if(viste[r]) return; viste[r] = 1;
    if(radiciTesto[r]) punti += 3;                 // come si chiede: peso pieno
  });
  var desc = (t.name.replace(/_/g, ' ') + ' ' + (t.description || '')).toLowerCase();
  (desc.match(/[a-zàèéìòùç]{5,}/g) || []).forEach(function(w){
    var r = _radice(w);
    if(viste[r]) return; viste[r] = 1;
    if(radiciTesto[r]) punti += 1;                 // come e' documentato: peso ridotto
  });
  return punti;
}

/* Sceglie gli strumenti che stanno nel budget, i piu' pertinenti prima.
   Restituisce l'elenco completo quando il budget basta per tutti. */
function selezionaStrumenti(tools, testo, budget){
  if(!tools || !tools.length) return tools;
  var costoTotale = stimaToken(tools);
  if(!budget || costoTotale <= budget) return tools;

  var radici = _radici(testo);
  var ordinati = tools.map(function(t, i){
    return { t: t, i: i, costo: stimaToken(t),
             sempre: STRUMENTI_SEMPRE.indexOf(t.name) >= 0,
             punti: rilevanzaStrumento(t, radici) };
  }).sort(function(a, b){
    if(a.sempre !== b.sempre) return a.sempre ? -1 : 1;
    if(b.punti !== a.punti) return b.punti - a.punti;
    return a.costo - b.costo;          // a pari merito, prima i piu' economici
  });

  var scelti = [], speso = 0;
  for(var k = 0; k < ordinati.length; k++){
    var o = ordinati[k];
    // I "sempre" entrano anche se sforano: senza, il copilota si spegne.
    if(!o.sempre && speso + o.costo > budget) continue;
    scelti.push(o);
    speso += o.costo;
  }
  // Rimessi nell'ordine originale: l'ordine del registro e' quello in cui
  // sono documentati, e cambiarlo ad ogni turno confonderebbe la cache del
  // prompt lato fornitore.
  return scelti.sort(function(a, b){ return a.i - b.i; }).map(function(o){ return o.t; });
}

/* Taglia la cronologia dal fondo (i messaggi piu' vecchi) finche' non entra
   nel budget. L'ULTIMO messaggio non si tocca mai: e' la domanda a cui si
   deve rispondere. Un turno con chiamate a strumenti e il suo risultato
   vengono tolti insieme — separarli fa rifiutare la richiesta dall'API. */
function tagliaCronologia(messages, budget){
  if(!messages || !messages.length) return messages;
  var msgs = messages.slice();
  if(!budget || stimaToken(msgs) <= budget) return msgs;

  while(msgs.length > 1 && stimaToken(msgs) > budget){
    msgs.shift();
    // Se in testa e' rimasto un risultato di strumento orfano (il turno che
    // lo aveva richiesto se n'e' andato), si toglie anche quello.
    while(msgs.length > 1 && messaggioOrfano(msgs[0])) msgs.shift();
  }
  return msgs;
}
// Un messaggio che ha senso solo insieme a quello che lo precede.
function messaggioOrfano(m){
  if(!m) return false;
  if(m.role === 'tool') return true;
  if(m.content === '[risultati strumenti]') return true;
  if(m._native){
    var g = m._native.gemini;
    if(g && g.parts && g.parts.some(function(p){ return p.functionResponse; })) return true;
    var a = m._native.anthropic;
    if(Array.isArray(a) && a.some(function(b){ return b.type === 'tool_result'; })) return true;
  }
  return false;
}

/* Applica il budget del provider. Ordine voluto: prima si tagliano gli
   strumenti, poi la cronologia. Gli strumenti sono un costo fisso ripetuto
   ad ogni turno, la cronologia e' il contenuto della conversazione: fra i
   due, e' il costo fisso a doversi stringere per primo. */
function adattaAlBudget(p, messages, systemPrompt, tools, tetto){
  // il tetto imparato dall'errore vale quanto uno dichiarato nel registro
  var max = tetto || p.maxInput;
  if(!max) return { messages: messages, tools: tools, tagliato: false };
  var fisso = stimaToken(testoSistema(systemPrompt));
  var disponibile = max - fisso - 400;          // margine per la risposta attesa
  if(disponibile < 500) disponibile = 500;

  // Agli strumenti al massimo il 55% di cio' che resta: oltre, non rimarrebbe
  // spazio per una conversazione di piu' di due battute.
  var tools2 = selezionaStrumenti(tools, testoRecente(messages), Math.floor(disponibile * 0.55));
  var perChat = disponibile - stimaToken(tools2);
  var messages2 = tagliaCronologia(messages, perChat);
  return {
    messages: messages2, tools: tools2,
    tagliato: (tools2 && tools && tools2.length < tools.length) || messages2.length < messages.length
  };
}

// Il testo su cui si misura la pertinenza: gli ultimi turni, non tutta la
// conversazione — altrimenti uno strumento nominato mezz'ora fa peserebbe
// quanto la domanda di adesso.
function testoRecente(messages){
  return (messages || []).slice(-4).map(function(m){
    return typeof m.content === 'string' ? m.content : '';
  }).join(' ');
}

// Converte il registro TOOLS (comune) nel formato richiesto da ciascuna famiglia
function toolsForFamily(family, tools){
  if(!tools || !tools.length) return undefined;
  if(family === 'anthropic'){
    return tools.map(function(t){ return { name: t.name, description: t.description, input_schema: t.parameters }; });
  }
  if(family === 'gemini'){
    return [{ functionDeclarations: tools.map(function(t){ return { name: t.name, description: t.description, parameters: t.parameters }; }) }];
  }
  // openai-compatibile
  return tools.map(function(t){ return { type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }; });
}

/* Il prompt di sistema puo' arrivare come stringa (uso semplice) o come
   coppia [stabile, volatile]. Serve alla cache di Anthropic: il primo pezzo
   e' identico ad ogni richiesta e si puo' mettere in cache, il secondo no. */
function partiSistema(sp){
  if(Array.isArray(sp)) return [sp[0] || '', sp.slice(1).join('')];
  return [String(sp || ''), ''];
}
function testoSistema(sp){ var q = partiSistema(sp); return q[0] + q[1]; }

function buildRequest(p, apiKey, messages, systemPrompt, tools){
  if(p.family === 'gemini'){
    var body = {
      systemInstruction: { parts: [{ text: testoSistema(systemPrompt) }] },
      contents: messages.map(geminiMsg),
      generationConfig: { temperature: 0.6 }
    };
    var gTools = toolsForFamily('gemini', tools);
    if(gTools) body.tools = gTools;
    // p.model e' stato risolto da streamChat; il fallback copre le chiamate
    // diverse (test, uso diretto) in cui la risoluzione non e' passata.
    var gMod = p.model || p.modelliCandidati[0];
    var gCoda = '/models/' + encodeURIComponent(gMod) + ':streamGenerateContent?alt=sse';
    return {
      // Col proxy la chiave non compare: la mette il server.
      url: viaProxy('gemini', '/v1beta' + gCoda) ||
           (GEMINI_ROOT + gCoda + '&key=' + encodeURIComponent(apiKey)),
      headers: { 'Content-Type': 'application/json' },
      body: body
    };
  }
  if(p.family === 'anthropic'){
    var aUrl = viaProxy(p.id, '/v1/messages');
    // anthropic-version resta obbligatoria anche via proxy (il Worker la
    // inoltra); x-api-key invece la aggiunge il Worker, non il browser.
    var h = aUrl
      ? { 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' }
      : Object.assign({ 'Content-Type': 'application/json' }, p.authHeader(apiKey));
    // Il prompt di sistema viaggia in DUE blocchi: quello stabile (~2.000
    // token, identico ad ogni richiesta) marcato per la cache, e quello
    // volatile (memoria, contesto della domanda) fuori dalla cache.
    // Concatenandoli in un'unica stringa la cache non prenderebbe mai:
    // qualunque byte diverso nel prefisso la invalida tutta.
    var parti = partiSistema(systemPrompt);
    var aSystem = [{ type: 'text', text: parti[0], cache_control: { type: 'ephemeral' } }];
    if(parti[1]) aSystem.push({ type: 'text', text: parti[1] });
    var aBody = {
      model: p.model, max_tokens: p.maxTokens || 4000, stream: true, system: aSystem,
      messages: messages.map(anthropicMsg)
    };
    // NB: sui modelli recenti (Opus 5 e famiglia 4.6+) temperature/top_p sono
    // stati rimossi e farebbero fallire la richiesta con un 400: non inviarli.
    if(p.thinking) aBody.thinking = p.thinking;
    // Profondita' di ragionamento: e' la leva che separa una risposta rapida da
    // una ragionata. 'high' e' il punto di equilibrio fra qualita' e costo.
    // In Modalita' Nucleo si chiede la profondita' massima al modello che la
    // espone; sugli altri il campo non esiste e non va inviato.
    if(p.effort) aBody.output_config = { effort: nucleoAttivo() ? 'xhigh' : p.effort };
    var aTools = toolsForFamily('anthropic', tools);
    if(aTools) aBody.tools = aTools;
    /* Strumenti lato server di Anthropic: girano sui loro server, quindi non
       richiedono una chiave in piu' ne' espongono nulla dal browser.
       ATTENZIONE: la ricerca web di nuova generazione porta gia' dentro un
       ambiente di esecuzione (filtra i risultati scrivendo codice). Aggiungere
       ANCHE code_execution creerebbe un SECONDO ambiente e confonderebbe il
       modello — la documentazione lo dice esplicitamente. Quindi o l'uno o
       l'altro, mai insieme:
         · normalmente ricerca + lettura di pagine web;
         · in Modalita' Nucleo il sandbox Python, che e' cio' che serve
           davvero quando il problema e' di calcolo (sympy, numpy, scipy,
           matplotlib) e non di documentazione. */
    if(p.webSearch){
      if(nucleoAttivo()){
        aBody.tools = (aBody.tools || []).concat([
          { type: 'code_execution_20260521', name: 'code_execution' }
        ]);
      } else {
        aBody.tools = (aBody.tools || []).concat([
          { type: 'web_search_20260209', name: 'web_search', max_uses: p.webSearchMaxUses || 5 },
          { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: p.webSearchMaxUses || 5 }
        ]);
      }
    }
    // Il marcatore della cache va sull'ULTIMO strumento: l'ordine di
    // composizione e' tools -> system -> messages, quindi cosi' entrano nella
    // cache sia i 32 strumenti sia il prompt stabile.
    if(aBody.tools && aBody.tools.length){
      aBody.tools[aBody.tools.length - 1] =
        Object.assign({}, aBody.tools[aBody.tools.length - 1], { cache_control: { type: 'ephemeral' } });
    }
    // Fallback in caso di rifiuto: richiedono sia l'intestazione beta sia il
    // campo nel corpo. Mandarne solo uno dei due produce un 400.
    if(p.fallbacks && p.beta){ h['anthropic-beta'] = p.beta; aBody.fallbacks = p.fallbacks; }
    return { url: aUrl || p.url, headers: h, body: aBody };
  }
  // famiglia 'openai'-compatibile: groq, zai, grok, openai, deepseek
  var oUrl = null;
  try{ oUrl = viaProxy(p.id, new URL(p.url).pathname); }catch(e){}
  var h2 = oUrl
    ? { 'Content-Type': 'application/json' }
    : Object.assign({ 'Content-Type': 'application/json' }, p.authHeader(apiKey));
  var oBody = {
    // come per Gemini: p.model e' stato risolto da streamChat; il ripiego
    // copre le chiamate diverse in cui la risoluzione non e' passata.
    model: p.model || (p.modelliCandidati && p.modelliCandidati[0]),
    stream: true, temperature: 0.6,
    messages: [{ role: 'system', content: testoSistema(systemPrompt) }].concat(messages.map(openaiMsg))
  };
  var oTools = toolsForFamily('openai', tools);
  if(oTools) oBody.tools = oTools;
  return { url: oUrl || p.url, headers: h2, body: oBody };
}

// Conversione messaggi: per turni semplici {role,content:string} il passthrough
// è quasi identico; per i turni interni dell'agente (tool_use/tool_result) i
// messaggi arrivano già nella forma nativa del provider (oggetto _native) e
// vengono passati così come sono.
// ── Allegati ────────────────────────────────────────────────────────────────
// Un messaggio puo' portare file (m.files): immagini, PDF o testo. Ogni
// famiglia di provider li vuole in una forma diversa, e non tutte supportano
// tutto: i PDF nativi valgono solo per Anthropic e Gemini, altrove il file
// viene descritto a parole invece di essere silenziosamente ignorato.
function filesToAnthropic(files){
  var out = [];
  (files || []).forEach(function(f){
    if(f.kind === 'image') out.push({ type:'image', source:{ type:'base64', media_type:f.mime, data:f.data } });
    else if(f.kind === 'pdf') out.push({ type:'document', source:{ type:'base64', media_type:'application/pdf', data:f.data } });
    else if(f.kind === 'text') out.push({ type:'text', text:'--- contenuto di ' + f.name + ' ---\n' + f.text });
  });
  return out;
}
function filesToGemini(files){
  var out = [];
  (files || []).forEach(function(f){
    if(f.kind === 'image' || f.kind === 'pdf') out.push({ inline_data:{ mime_type:f.mime, data:f.data } });
    else if(f.kind === 'text') out.push({ text:'--- contenuto di ' + f.name + ' ---\n' + f.text });
  });
  return out;
}
function filesToOpenai(files){
  var out = [];
  (files || []).forEach(function(f){
    if(f.kind === 'image') out.push({ type:'image_url', image_url:{ url:'data:' + f.mime + ';base64,' + f.data } });
    else if(f.kind === 'text') out.push({ type:'text', text:'--- contenuto di ' + f.name + ' ---\n' + f.text });
    else out.push({ type:'text', text:'[allegato "' + f.name + '" non leggibile da questo provider: i PDF sono supportati solo da Claude e Gemini]' });
  });
  return out;
}

function openaiMsg(m){
  if(m._native && m._native.openai) return m._native.openai;
  if(m.files && m.files.length)
    return { role:m.role, content: filesToOpenai(m.files).concat([{ type:'text', text:m.content || '' }]) };
  return { role: m.role, content: m.content };
}
function anthropicMsg(m){
  if(m._native && m._native.anthropic) return m._native.anthropic;
  var role = m.role === 'assistant' ? 'assistant' : 'user';
  if(m.files && m.files.length)
    return { role:role, content: filesToAnthropic(m.files).concat([{ type:'text', text:m.content || '' }]) };
  return { role: role, content: m.content };
}
function geminiMsg(m){
  if(m._native && m._native.gemini) return m._native.gemini;
  var role = m.role === 'assistant' ? 'model' : 'user';
  if(m.files && m.files.length)
    return { role:role, parts: filesToGemini(m.files).concat([{ text:m.content || '' }]) };
  return { role: role, parts: [{ text: m.content }] };
}

function extractToken(family, json){
  try{
    if(family === 'openai'){
      return (json.choices && json.choices[0] && json.choices[0].delta && json.choices[0].delta.content) || '';
    }
    if(family === 'anthropic'){
      if(json.type === 'content_block_delta' && json.delta && json.delta.type === 'text_delta') return json.delta.text || '';
      return '';
    }
    if(family === 'gemini'){
      var c = json.candidates && json.candidates[0];
      var parts = c && c.content && c.content.parts;
      if(parts && parts[0] && parts[0].text) return parts[0].text;
      return '';
    }
  }catch(e){}
  return '';
}

/* Accumula eventuali tool-call presenti in un chunk SSE dentro `state`.
   state = { toolCalls: { [index]: {id,name,argsStr} }, geminiCalls: [...] } */
function accumulateToolCall(family, json, state){
  try{
    if(family === 'openai'){
      var delta = json.choices && json.choices[0] && json.choices[0].delta;
      var tcs = delta && delta.tool_calls;
      if(tcs){
        tcs.forEach(function(tc){
          var idx = tc.index || 0;
          if(!state.toolCalls[idx]) state.toolCalls[idx] = { id: tc.id || ('call_' + idx), name: '', argsStr: '' };
          if(tc.id) state.toolCalls[idx].id = tc.id;
          if(tc.function && tc.function.name) state.toolCalls[idx].name += tc.function.name;
          if(tc.function && tc.function.arguments) state.toolCalls[idx].argsStr += tc.function.arguments;
        });
      }
    } else if(family === 'anthropic'){
      if(json.type === 'content_block_start' && json.content_block && json.content_block.type === 'tool_use'){
        state.toolCalls[json.index] = { id: json.content_block.id, name: json.content_block.name, argsStr: '' };
      } else if(json.type === 'content_block_start' && json.content_block &&
                (json.content_block.type === 'thinking' || json.content_block.type === 'redacted_thinking')){
        // Sui modelli che ragionano (Opus 5 e famiglia 4.6+) i blocchi di
        // pensiero fanno parte del turno assistant e vanno rimandati indietro
        // TALI E QUALI nel giro successivo di tool-use, firma inclusa:
        // scartarli fa rifiutare la richiesta.
        state.thinking = state.thinking || {};
        state.thinking[json.index] = Object.assign({}, json.content_block);
        if(json.content_block.type === 'thinking' && state.thinking[json.index].thinking === undefined){
          state.thinking[json.index].thinking = '';
        }
      } else if(json.type === 'content_block_delta' && json.delta && json.delta.type === 'input_json_delta'){
        var slot = state.toolCalls[json.index];
        if(slot) slot.argsStr += (json.delta.partial_json || '');
      } else if(json.type === 'content_block_delta' && json.delta &&
                (json.delta.type === 'thinking_delta' || json.delta.type === 'signature_delta')){
        var th = state.thinking && state.thinking[json.index];
        if(th){
          if(json.delta.type === 'thinking_delta'){
            th.thinking = (th.thinking || '') + (json.delta.thinking || '');
            // il ragionamento non deve restare nascosto: lo mando alla UI mentre arriva
            if(state.onThinking) state.onThinking(json.delta.thinking || '');
          }
          else th.signature = (th.signature || '') + (json.delta.signature || '');
        }
      }
      // ── Ricerca web (strumento lato server di Anthropic) ──────────────────
      // Gira sui server di Anthropic: non riceve tool_result da noi, ma i suoi
      // blocchi fanno parte del turno assistant e vanno conservati per poter
      // riprendere un turno messo in pausa (stop_reason "pause_turn").
      if(json.type === 'content_block_start' && json.content_block &&
         json.content_block.type === 'server_tool_use'){
        state.server = state.server || {};
        state.server[json.index] = Object.assign({}, json.content_block, { _argsStr: '' });
        if(state.onServerTool) state.onServerTool('search-start', json.content_block);
      }
      if(json.type === 'content_block_delta' && json.delta && json.delta.type === 'input_json_delta'){
        var sv = state.server && state.server[json.index];
        if(sv) sv._argsStr += (json.delta.partial_json || '');
      }
      if(json.type === 'content_block_start' && json.content_block &&
         json.content_block.type === 'web_search_tool_result'){
        // arriva gia' completo: nessun delta da accumulare
        state.server = state.server || {};
        state.server[json.index] = Object.assign({}, json.content_block);
        // La query non e' nota all'apertura del blocco (arriva dopo, nei delta):
        // la recupero ora dal server_tool_use con lo stesso id, cosi' l'utente
        // vede cosa e' stato cercato davvero e non un generico "cerco…".
        var q = '';
        try{
          for(var ik in state.server){
            var sb = state.server[ik];
            if(sb && sb.type === 'server_tool_use' && sb.id === json.content_block.tool_use_id){
              q = JSON.parse(sb._argsStr || '{}').query || ''; break;
            }
          }
        }catch(e){}
        if(state.onServerTool) state.onServerTool('search-result', json.content_block, q);
      }
      /* Risultati del sandbox Python (Modalita' Nucleo). Vanno conservati
         insieme al resto del turno come i blocchi della ricerca web: fanno
         parte della risposta dell'assistente e servono tali e quali per
         riprendere un turno messo in pausa. */
      if(json.type === 'content_block_start' && json.content_block &&
         (json.content_block.type === 'bash_code_execution_tool_result' ||
          json.content_block.type === 'text_editor_code_execution_tool_result')){
        state.server = state.server || {};
        state.server[json.index] = Object.assign({}, json.content_block);
        if(state.onServerTool){
          var c = json.content_block.content || {};
          // return_code diverso da zero significa che il codice e' fallito:
          // dirlo e' piu' utile che mostrare un generico "eseguito".
          var esito = (typeof c.return_code === 'number' && c.return_code !== 0)
            ? 'errore (codice ' + c.return_code + ')'
            : (String(c.stdout || '').trim().split('\n')[0] || 'fatto').slice(0, 60);
          state.onServerTool('codice-risultato', json.content_block, esito);
        }
      }
      if(json.type === 'message_delta' && json.delta && json.delta.stop_reason){
        state.stopReason = json.delta.stop_reason;
      }
    } else if(family === 'gemini'){
      var cand = json.candidates && json.candidates[0];
      var parts = cand && cand.content && cand.content.parts;
      if(parts){
        parts.forEach(function(part){
          /* LA FIRMA DEL PENSIERO. I modelli Gemini che ragionano allegano a
             ogni parte un 'thoughtSignature' opaco, e pretendono di
             riaverlo IDENTICO quando la conversazione torna indietro:
             altrimenti il giro dopo rispondono
               400 — Function call is missing a thought_signature in
               functionCall parts.
             Cioe' il primo giro funziona e il secondo no, che e' il modo
             piu' confondente di fallire. Va conservata qui e rimessa al
             suo posto in aggiungiTurnoStrumenti().
             Due grafie in circolazione: camelCase nel JSON REST, snake_case
             nel nome proto (che e' quello che compare nell'errore). */
          var firma = part.thoughtSignature || part.thought_signature || null;
          if(part.functionCall){
            state.geminiCalls = state.geminiCalls || [];
            /* Lo stream puo' ripetere la stessa parte in piu' chunk: senza
               controllo lo strumento verrebbe eseguito due volte, con doppio
               consumo di quota e due note identiche in chat.
               Si scarta il DUPLICATO ESATTO (stesso nome e stessi argomenti),
               non "tutto tranne l'ultimo chunk": chiamate diverse possono
               arrivare separate, e buttarle sarebbe peggio del problema. */
            var impronta = part.functionCall.name + '|' +
                           JSON.stringify(part.functionCall.args || {});
            var gia = state.geminiCalls.some(function(c){
              return (c.name + '|' + JSON.stringify(c.args || {})) === impronta;
            });
            if(!gia) state.geminiCalls.push({ id: 'call_' + state.geminiCalls.length,
              name: part.functionCall.name, args: part.functionCall.args || {},
              firma: firma });
          }else if(firma && typeof part.text === 'string'){
            // firma allegata alla parte di testo: si conserva a parte
            state.geminiFirmaTesto = firma;
          }
        });
      }
    }
  }catch(e){}
}

function finalizeToolCalls(family, state){
  if(family === 'gemini') return state.geminiCalls || [];
  return Object.keys(state.toolCalls).map(function(k){
    var c = state.toolCalls[k];
    var args = {};
    try{ args = c.argsStr ? JSON.parse(c.argsStr) : {}; }catch(e){}
    return { id: c.id, name: c.name, args: args };
  });
}

// Legge un body di errore provando a estrarne un messaggio leggibile
async function readErrorBody(res){
  var txt = '';
  try{ txt = await res.text(); }catch(e){}
  try{
    var j = JSON.parse(txt);
    var msg = (j.error && (j.error.message || j.error)) || j.message || txt;
    return typeof msg === 'string' ? msg : JSON.stringify(msg);
  }catch(e){ return txt.slice(0, 300); }
}

/* streamChat: chiama il provider e invoca callbacks.onToken(str) man
   mano che arrivano pezzi di risposta, poi callbacks.onDone(fullText).
   Se lo stream non è leggibile (browser/rete), fa fallback a lettura
   intera della risposta. */
/* Quanto aspettare dopo un 429. Retry-After puo' essere in secondi o una
   data; alcuni fornitori (Groq, Gemini) mettono l'attesa nel testo
   dell'errore. Se l'attesa e' assurda non si aspetta affatto: meglio dire
   "quota finita" che lasciare l'utente davanti a una clessidra per un'ora. */
var ATTESA_MAX_MS = 60000;
var TENTATIVI_TEMPORANEO = 4;
/* Oltre questa attesa conviene cambiare fornitore invece di stare fermi,
   sempre che ce ne sia un altro pronto. Dieci secondi e' la soglia oltre la
   quale un utente pensa che l'app si sia bloccata. */
var ATTESA_TROPPO_LUNGA_MS = 10000;

/* Guasti TEMPORANEI del fornitore: la stessa identica richiesta, fra
   qualche secondo, funziona. Sono una cosa diversa sia da una quota finita
   sia da una richiesta sbagliata, e vanno trattati diversamente da
   entrambe — finora solo il 429 veniva riconosciuto, e un 503 «This model
   is currently experiencing high demand. Please try again later» finiva
   a video come errore definitivo. Il fornitore diceva esattamente cosa
   fare e non lo ascoltavamo.
     503 sovraccarico · 529 sovraccarico (Anthropic) · 500/502/504 guasti
     passeggeri del lato server · 429 limite di frequenza. */
/* (v243) MODELLO SOVRACCARICO → UN ALTRO MODELLO DELLO STESSO FORNITORE.
   Schermata dell'autore: «Google Gemini Flash è sovraccarico… ho già riprovato 4 volte» e poi niente, con una sola chiave.
   Un 503 «This model is currently experiencing high demand» riguarda QUEL modello, non la chiave: con la stessa chiave
   gli altri modelli candidati (per Gemini: un'altra versione di Flash, Flash-Lite) di solito rispondono. Il modello
   sovraccarico si mette da parte per 10 minuti (non si boccia: e' sano) e si passa al candidato successivo, al primo
   503, senza le quattro attese. Solo quando non resta nessun candidato si torna ad aspettare e poi alla riserva. */
var _sovraccarichi = {};
var SOVRACCARICO_PAUSA_MS = 10 * 60 * 1000;
function segnaSovraccarico(provId, model){ if(model) _sovraccarichi[provId + '|' + model] = Date.now() + SOVRACCARICO_PAUSA_MS; }
function sovraccaricoDaPoco(provId, model){ var t = _sovraccarichi[provId + '|' + model]; return !!(t && t > Date.now()); }
function altroModello(p, provId, apiKey){
  var c = p.modelliCandidati || [];
  for(var i = 0; i < c.length; i++){
    var m = c[i];
    if(m === p.model || sovraccaricoDaPoco(provId, m)) continue;
    try{ if(modelloBocciato(provId, apiKey, m)) continue; }catch(e){}
    return m;
  }
  return null;
}
function erroreTemporaneo(stato){
  return stato === 429 || stato === 500 || stato === 502 ||
         stato === 503 || stato === 504 || stato === 529;
}
function attesaDaRisposta(res, testo, tentativo){
  var s = null;
  try{ s = res.headers && res.headers.get && res.headers.get('Retry-After'); }catch(e){}
  var ms = null;
  if(s){
    if(/^\d+(\.\d+)?$/.test(s.trim())) ms = parseFloat(s) * 1000;
    else { var d = Date.parse(s); if(!isNaN(d)) ms = d - Date.now(); }
  }
  if(ms === null && testo){
    // "Please try again in 7.5s" (Groq) / "retry after 23 seconds"
    var m = testo.match(/(?:in|after)\s+(\d+(?:\.\d+)?)\s*(ms|s|sec|seconds|secondi|m|min|minutes)/i);
    if(m){
      var v = parseFloat(m[1]), u = m[2].toLowerCase();
      ms = u === 'ms' ? v : (u[0] === 'm' && u !== 'ms' ? v * 60000 : v * 1000);
    }
  }
  // Nessuna indicazione: crescita esponenziale, con un pizzico di casualita'
  // per non far ripartire tutte le schede aperte nello stesso istante.
  if(ms === null) ms = Math.pow(2, tentativo) * 1500 + Math.random() * 500;
  if(ms > ATTESA_MAX_MS) return null;
  return Math.max(500, Math.round(ms));
}
function pausa(ms, abortSignal){
  return new Promise(function(risolvi, rifiuta){
    var t = setTimeout(risolvi, ms);
    if(abortSignal){
      abortSignal.addEventListener('abort', function(){
        clearTimeout(t);
        var e = new Error('Interrotto'); e.name = 'AbortError'; rifiuta(e);
      }, { once: true });
    }
  });
}

async function streamChat(providerId, apiKey, messages, systemPrompt, callbacks, tools, abortSignal, _giaRiprovato, _tentativi, _tettoRiprovato){
  var p = PROVIDERS[providerId];
  if(!p) throw new Error('Provider sconosciuto: ' + providerId);
  // Gemini: il nome del modello si decide adesso, non e' scritto nel codice.
  // Il nome del modello si decide adesso: non e' scritto nel codice per
  // nessun fornitore che ne abbia dei candidati (vedi sezione 1a).
  if(p.modelliCandidati) p.model = await risolviModello(p, apiKey, false, abortSignal);
  // Sui provider con un tetto stretto in ingresso si stringono strumenti e
  // cronologia PRIMA di partire, invece di farsi rifiutare la richiesta.
  var tettoAppreso = p.maxInput || tettoUtile(tettoLeggi(providerId, apiKey));
  var ad = adattaAlBudget(p, messages, systemPrompt, tools, tettoAppreso);
  messages = ad.messages; tools = ad.tools;
  if(ad.tagliato && callbacks && callbacks.onBudget) callbacks.onBudget(ad);
  var req = buildRequest(p, apiKey, messages, systemPrompt, tools);

  // Timeout di INATTIVITÀ (non sul totale della risposta): si azzera ad ogni
  // byte ricevuto, così una risposta lunga ma attiva non viene mai troncata,
  // mentre una connessione che non risponde più (provider giù, CORS bloccato
  // in silenzio, rete instabile) viene segnalata subito con un messaggio
  // chiaro invece di lasciare per sempre i tre puntini "…" a video — prima
  // sembrava che "Spectra non risponde" senza alcun modo per capire perché.
  /* DUE finestre, non una. Prima erano 45 s per tutto, ed era sbagliato:
     "aspetto il primo byte" e "buco in mezzo allo stream" sono situazioni
     diverse. Un modello che ragiona NON manda niente mentre pensa: dopo tre
     chiamate a strumenti, col ragionamento al massimo, restare in silenzio
     oltre il minuto e' normale — e l'app troncava proprio quando stava per
     rispondere, buttando via il lavoro di tutti i giri precedenti.
     A stream avviato, invece, 45 s di nulla vogliono dire che si e'
     piantato davvero. */
  var ATTESA_PRIMO_BYTE_MS = nucleoAttivo() ? 300000 : 180000;
  var ATTESA_FRA_BYTE_MS = 45000;
  var idleCtrl = (typeof AbortController === 'function') ? new AbortController() : null;
  var idleTimer = null;
  var timedOut = false;
  var primoByteArrivato = false;
  var avvisoLento = null;
  function bumpIdle(){
    if(!idleCtrl) return;
    if(idleTimer) clearTimeout(idleTimer);
    var quanto = primoByteArrivato ? ATTESA_FRA_BYTE_MS : ATTESA_PRIMO_BYTE_MS;
    idleTimer = setTimeout(function(){ timedOut = true; try{ idleCtrl.abort(); }catch(e){} }, quanto);
  }
  function stopIdle(){
    if(idleTimer){ clearTimeout(idleTimer); idleTimer = null; }
    if(avvisoLento){ clearTimeout(avvisoLento); avvisoLento = null; }
  }
  /* Minuti di schermo fermo sembrano un blocco anche quando non lo sono:
     dopo 20 s si dice che sta ragionando, cosi' l'utente aspetta invece di
     ricaricare la pagina proprio mentre la risposta sta arrivando. */
  function avvisaSeLento(){
    if(avvisoLento) clearTimeout(avvisoLento);
    avvisoLento = setTimeout(function(){
      if(!primoByteArrivato && callbacks && callbacks.onPensieroLungo)
        callbacks.onPensieroLungo(p.name, Math.round(ATTESA_PRIMO_BYTE_MS / 1000));
    }, 20000);
  }
  var signal = idleCtrl ? idleCtrl.signal : abortSignal;
  if(idleCtrl && abortSignal){
    if(abortSignal.aborted) idleCtrl.abort();
    else abortSignal.addEventListener('abort', function(){ try{ idleCtrl.abort(); }catch(e){} });
  }
  bumpIdle();
  avvisaSeLento();

  var fetchOpts = { method: 'POST', headers: req.headers, body: JSON.stringify(req.body) };
  if(signal) fetchOpts.signal = signal;
  var res;
  try{
    res = await fetch(req.url, fetchOpts);
    // Siamo arrivati al server: qualunque risposta HTTP lo dimostra, anche
    // un 401. Da qui in poi un errore e' applicativo, non di raggiungibilita'.
    segnaRaggiungibile(providerId);
  }catch(networkErr){
    stopIdle();
    if(timedOut){
      var eTimeout = new Error('⏱ ' + p.name + ' non ha risposto entro ' +
        Math.round(ATTESA_PRIMO_BYTE_MS/1000) + 's. Col ragionamento al massimo puo\' volerci ' +
        'molto: riprova, oppure spegni ⚛ Modalità Nucleo per una risposta più rapida.');
      eTimeout.irraggiungibile = true;
      segnaIrraggiungibile(providerId);
      throw eTimeout;
    }
    // L'annullamento chiesto dall'utente non e' un guasto del fornitore:
    // annotarlo lo farebbe scendere in fondo per aver premuto "Stop".
    if(networkErr && networkErr.name === 'AbortError') throw networkErr;
    segnaIrraggiungibile(providerId);
    /* Un fetch che fallisce PRIMA di ricevere una risposta significa quasi
       sempre una di tre cose: rete assente, il fornitore non permette
       chiamate diritte dal browser (CORS), oppure il servizio non esiste
       piu'. Il browser non ci fa distinguere quale — per sicurezza non lo
       dice. In tutti e tre i casi la cosa giusta e' passare a un altro
       fornitore, non fermarsi: e' esattamente cio' che serviva quando GitHub
       Models e' stato ritirato e ogni richiesta finiva qui. */
    var testoRete = 'Impossibile contattare ' + p.name +
      '. Puo\' essere la rete, oppure il servizio non accetta chiamate dirette dal browser.';
    /* Alla prima volta l'ipotesi "rete" e' plausibile; alla seconda non piu'.
       Dirlo cambia cosa fa l'utente: smette di ricaricare la pagina e va a
       cambiare fornitore. */
    if(volteIrraggiungibile(providerId) >= 2){
      testoRete += ' È già la ' + volteIrraggiungibile(providerId) +
        'ª volta oggi: quasi certamente è il secondo caso. Scegli un altro ' +
        'fornitore dal menù in alto, oppure configura il proxy (docs/Guida-Chiavi-API.md) ' +
        'che inoltra la chiamata da un server invece che dal browser.';
    }
    var eRete = new Error(testoRete);
    eRete.irraggiungibile = true;
    throw eRete;
  }
  if(!res.ok){
    stopIdle();
    var errMsg = await readErrorBody(res);
    /* Il modello non e' utilizzabile: ritirato, oppure "non piu' disponibile
       per i nuovi utenti" — che e' peggio, perche' resta nel catalogo e
       supera le sonde sui metadati. Groq risponde 404, Gemini 404,
       OpenRouter a volte 400 dicendo che il modello non e' valido: si
       guarda anche il testo, non solo il codice.
       Prima si ritentava UNA volta e quasi sempre a vuoto: la
       ri-risoluzione e' deterministica e ridava lo stesso nome, quindi
       nuovo === vecchio e ci si fermava. Ora si boccia il nome fallito, il
       che rende ogni tentativo diverso dal precedente e la ricerca finita:
       i candidati sono pochi e la lista dei bocciati cresce sempre. */
    /* La prova deve essere FORTE. Prima bastava che il testo contenesse la
       parola "model", e finche' la bocciatura durava un turno il costo di un
       falso positivo era nullo. Ora dura sette giorni: un 503 che dice
       "This MODEL is currently experiencing high demand" farebbe escludere
       per una settimana un modello perfettamente sano. Si cercano quindi le
       frasi con cui i fornitori dicono davvero che il modello non c'e'. */
    var diceModelloAssente = /not found|does not exist|not a valid|no longer available|unknown model|invalid model|model_not_found|has been (?:deprecated|retired|removed)|decommissioned/i.test(errMsg || '');
    var modelloSparito = res.status === 404 || (res.status === 400 && diceModelloAssente);
    if(p.modelliCandidati && modelloSparito && (_giaRiprovato || 0) < TENTATIVI_MODELLO){
      var vecchio = p.model;
      if(vecchio) bocciaModello(providerId, apiKey, vecchio);
      modelloCacheInvalida(providerId);
      // Il fornitore spesso dice quale usare al suo posto. Vale piu' di
      // qualunque punteggio scritto da me: viene da lui, ed e' aggiornato
      // al momento in cui parla.
      var suggerito = modelloSuggeritoDaErrore(errMsg);
      var nuovo = (suggerito && !modelloBocciato(providerId, apiKey, suggerito))
        ? suggerito
        : await risolviModello(p, apiKey, true, abortSignal);
      if(nuovo && nuovo !== vecchio && !modelloBocciato(providerId, apiKey, nuovo)){
        // Scritto in cache PRIMA di ricorrere: streamChat ririsolve dall'alto,
        // e senza questo il suggerimento del fornitore andrebbe perso.
        modelloCacheScrivi(providerId, apiKey, nuovo);
        p.model = nuovo;
        if(callbacks && callbacks.onModello) callbacks.onModello(vecchio, nuovo, p.name, !!suggerito);
        return streamChat(providerId, apiKey, messages, systemPrompt, callbacks, tools,
                          abortSignal, (_giaRiprovato || 0) + 1, _tentativi, _tettoRiprovato);
      }
    }
    // ── Limite di frequenza ────────────────────────────────────────────────
    // Sui piani gratuiti il 429 e' quasi sempre il limite AL MINUTO, non la
    // quota esaurita: aspettare qualche secondo lo risolve. Il fornitore lo
    // dice con Retry-After; quando non lo dice si usa una crescita esponenziale.
    /* RICHIESTA TROPPO GRANDE. Non e' un guasto passeggero e non e' un
       modello sparito: e' un tetto di token che non conoscevamo. Il
       fornitore ce lo dice nel messaggio — si impara, si stringe la
       richiesta e si riprova UNA volta. Se anche cosi' non ci sta, l'errore
       vero arriva all'utente invece di un ciclo. */
    var tettoDetto = (res.status === 413 || /too large|reduce your message|tokens per minute/i.test(errMsg || ''))
      ? tettoDaErrore(errMsg) : null;
    if(tettoDetto && !_tettoRiprovato){
      tettoScrivi(providerId, apiKey, tettoDetto);
      if(callbacks && callbacks.onTetto) callbacks.onTetto(p.name, tettoDetto);
      return streamChat(providerId, apiKey, messages, systemPrompt, callbacks, tools,
                        abortSignal, _giaRiprovato, _tentativi, true);
    }
    if((res.status === 503 || res.status === 529) && p.modelliCandidati && !(abortSignal && abortSignal.aborted)){
      segnaSovraccarico(providerId, p.model);
      var alt = altroModello(p, providerId, apiKey);
      if(alt){
        var vecchioS = p.model;
        modelloCacheScrivi(providerId, apiKey, alt);   /* streamChat ririsolve dall'alto: si legge dalla cache */
        p.model = alt;
        if(callbacks && callbacks.onModello) callbacks.onModello(vecchioS, alt, p.name, false, 'sovraccarico');
        return streamChat(providerId, apiKey, messages, systemPrompt, callbacks, tools,
                          abortSignal, _giaRiprovato, _tentativi, _tettoRiprovato);
      }
    }
    if(erroreTemporaneo(res.status) && (_tentativi || 0) < TENTATIVI_TEMPORANEO){
      // Un sovraccarico non si sblocca in un secondo e mezzo come un limite
      // al minuto: quando il fornitore non dice quanto aspettare, si parte
      // da un gradino piu' in alto della scala esponenziale.
      var giro = (_tentativi || 0) + (res.status === 429 ? 0 : 1);
      var attesa = attesaDaRisposta(res, errMsg, giro);
      /* Se l'attesa e' lunga e c'e' un ALTRO fornitore utilizzabile, non ha
         senso restare fermi: Gemini 3 Pro che dice "aspetta 37 secondi"
         mentre Groq risponde in mezzo secondo e' mezzo minuto di schermo
         fermo per niente. Si passa oltre subito.
         Solo se non c'e' alternativa si aspetta davvero — meglio 37 secondi
         di un errore. */
      if(attesa !== null && attesa >= ATTESA_TROPPO_LUNGA_MS){
        var altri = providerUtilizzabili(providerId).filter(function(id){ return id !== providerId; });
        if(altri.length){
          var eLunga = new Error(p.name + ' chiede di aspettare ' +
            (attesa/1000).toFixed(0) + 's: passo a un altro fornitore invece di stare fermo.');
          eLunga.stato = res.status;
          eLunga.esaurito = true;          // fa scattare la riserva
          eLunga.attesaLunga = Math.round(attesa/1000);
          throw eLunga;
        }
      }
      if(attesa !== null){
        if(callbacks && callbacks.onAttesa) callbacks.onAttesa(attesa, p.name, res.status);
        await pausa(attesa, abortSignal);
        return streamChat(providerId, apiKey, messages, systemPrompt, callbacks, tools,
                          abortSignal, _giaRiprovato, (_tentativi || 0) + 1, _tettoRiprovato);
      }
    }
    var e = new Error('HTTP ' + res.status + ' — ' + errMsg);
    e.stato = res.status;
    // Marca gli esaurimenti veri, cosi' chi chiama puo' passare a un altro
    // fornitore invece di arrendersi (vedi conProviderDiRiserva).
    e.esaurito = res.status === 429 || res.status === 402 ||
                 (res.status === 403 && /quota|limit|exceed/i.test(errMsg || ''));
    // Sovraccarico che non e' passato nemmeno dopo i ritentativi: NON e' un
    // guasto della chiave, e su un altro fornitore la stessa domanda
    // passerebbe. Va segnato perche' la riserva scatti anche qui.
    e.sovraccarico = erroreTemporaneo(res.status) && !e.esaurito;
    if(e.sovraccarico){
      // Il messaggio grezzo ("HTTP 503 — This model is currently
      // experiencing high demand") dice cos'e' successo ma non cosa fare, e
      // lascia credere che sia colpa della chiave appena inserita.
      e.message = '⏳ ' + p.name + ' è sovraccarico in questo momento — ho già ' +
        'riprovato ' + TENTATIVI_TEMPORANEO + ' volte aspettando fra un tentativo e l\'altro. ' +
        'Non è un problema della tua chiave: succede nelle ore di punta. Riprova fra ' +
        'qualche minuto, oppure aggiungi una seconda chiave gratuita (Groq o Z.AI) ' +
        'così Spectra passa da sola all\'altro servizio invece di fermarsi. ' +
        '[' + res.status + ': ' + String(errMsg || '').slice(0, 120) + ']';
    }
    throw e;
  }
  var full = '';
  var tcState = { toolCalls: {}, geminiCalls: [], onThinking: callbacks && callbacks.onThinking,
                  onServerTool: callbacks && callbacks.onServerTool };
  if(res.body && typeof res.body.getReader === 'function'){
    var reader = res.body.getReader();
    var decoder = new TextDecoder();
    var buf = '';
    while(true){
      var chunk;
      try{
        chunk = await reader.read();
      }catch(readErr){
        stopIdle();
        if(timedOut) throw new Error('⏱ ' + p.name + ' si è interrotto a metà risposta (nessun dato per ' + (ATTESA_FRA_BYTE_MS/1000) + 's). Riprova.');
        throw readErr;
      }
      // Da qui in poi vale il metro stretto: lo stream ha cominciato a dare
      // segni di vita, quindi un buco lungo e' un guasto, non un pensiero.
      primoByteArrivato = true;
      bumpIdle();
      if(chunk.done) break;
      buf += decoder.decode(chunk.value, { stream: true });
      var lines = buf.split('\n');
      buf = lines.pop();
      for(var i = 0; i < lines.length; i++){
        var line = lines[i].trim();
        if(line.indexOf('data:') !== 0) continue;
        var data = line.slice(5).trim();
        if(data === '[DONE]') continue;
        var json;
        try{ json = JSON.parse(data); }catch(e){ continue; }
        var tok = extractToken(p.family, json);
        if(tok){ full += tok; callbacks.onToken(tok, full); }
        accumulateToolCall(p.family, json, tcState);
      }
    }
  } else {
    // fallback: niente streaming, leggo tutto e provo a estrarre il testo
    var text = await res.text();
    try{
      var j2 = JSON.parse(text);
      if(p.family === 'openai') full = (j2.choices && j2.choices[0].message && j2.choices[0].message.content) || '';
      else if(p.family === 'anthropic') full = (j2.content && j2.content[0] && j2.content[0].text) || '';
      else if(p.family === 'gemini') full = (j2.candidates && j2.candidates[0].content.parts[0].text) || '';
    }catch(e){ full = text; }
    if(full) callbacks.onToken(full, full);
  }
  stopIdle();
  var toolCalls = finalizeToolCalls(p.family, tcState);
  callbacks.onDone(full, toolCalls);
  // i blocchi di pensiero servono a ricostruire il turno assistant nel giro dopo
  var thinkingBlocks = tcState.thinking
    ? Object.keys(tcState.thinking).sort(function(a,b){ return a - b; })
        .map(function(k){ return tcState.thinking[k]; })
    : [];
  // Blocchi degli strumenti lato server (ricerca web), nell'ordine in cui sono
  // arrivati: servono tali e quali per riprendere un turno in pausa.
  var serverBlocks = tcState.server
    ? Object.keys(tcState.server).sort(function(a,b){ return a - b; })
        .map(function(k){
          var b = Object.assign({}, tcState.server[k]);
          if(b._argsStr !== undefined){
            try{ b.input = b._argsStr ? JSON.parse(b._argsStr) : {}; }catch(e){ b.input = {}; }
            delete b._argsStr;
          }
          return b;
        })
    : [];
  return { text: full, toolCalls: toolCalls, thinking: thinkingBlocks,
           server: serverBlocks, stopReason: tcState.stopReason,
           firmaTesto: tcState.geminiFirmaTesto || null };
}
window.bsiStreamChat = function(providerId, apiKey, messages, systemPrompt, callbacks){
  // wrapper retro-compatibile: ignora eventuali tool-call e restituisce solo il testo,
  // come si aspettano le tab Chat/Esame/Guida già esistenti.
  return streamChat(providerId, apiKey, messages, systemPrompt, callbacks).then(function(r){ return r.text; });
};

/* ---------------------------------------------------------------------
   1b. TOOL-CALLING — il "Copilota": l'AI puo' davvero azionare l'app
       (navigare sezioni, aprire strumenti, cercare molecole) invece di
       limitarsi a descriverla. Registro comune -> convertito per
       ciascuna famiglia da toolsForFamily() sopra; esecuzione locale,
       niente dati mandati a nessun server BioSpecInfo.
--------------------------------------------------------------------- */
var NAV_SECTIONS = {
  'sdashboard': '🏠 Dashboard',
  'smol': '🔍 Molecola',
  'spt': '⬡ Tavola Periodica',
  'ssyn': '🧪 Sintesi Org.',
  'sretro': '🔄 Retrosintesi',
  'sanimmech': '🎬 Meccanismi',
  'smolprop': '🧮 Proprietà Mol.',
  'sform': '📐 Formule',
  'sconst': '⚛️ Costanti',
  'sinorg': '⚗️ Inorganica',
  'scft': '🔶 Campo Cristallino',
  'sdistrib': '📊 Distribuzioni & Statistica',
  'sqm': '🌌 Meccanica Quantistica',
  'srxnbal': '⚖️ Bilancia Rz.',
  'slabreaz': '⚗️ Laboratorio reazioni',
  'sanalesame': '📐 Esame di Analisi',
  'sdbe': '📐 Insaturazioni (DBE)',
  'sspec': '📊 Spettri Ref.',
  'sirvis': '📈 IR Visivi',
  'sms': '⚗️ Spettro MS',
  'snoe': '🔗 NMR 2D/NOE',
  'suvvis': '🌈 UV-Vis',
  'snmrpred': '📡 NMR Pred.',
  'squizspec': '🎯 Quiz Spettri',
  'selucid': '🧩 Elucidazione Strutturale',
  'saa': '🧬 Amminoacidi',
  'sbio': '🧫 Biomolecole',
  'sbiosyn': '🔬 Biosintesi',
  'sstruct': '🧬 Strutture 3D',
  's3dpro': '🧬 Viewer 3D PRO',
  'sglyc': '⚡ Metabolismo',
  'squizmet': '🧬 Quiz Vie Metab.',
  'smacro3d': '🧬 Macromolecole 3D',
  'sguidabio': '📚 Guida Biochimica',
  'sglic': '🔄 Glicolisi Animata',
  'skrebs': '♻️ Ciclo di Krebs',
  'setc': '⚡ Catena Respiratoria',
  'sbeta': '🔥 β-ossidazione',
  'sppp': '🔀 Pentosi Fosfati',
  'surea': '💧 Ciclo dell\'Urea',
  'sgluco': '🔄 Gluconeogenesi',
  'sfarm': '💊 Farmaci',
  'sdint': '⚠️ Interazioni',
  'spkcalc': '📐 Farmacocin.',
  'spkcurve': '📉 Curve PK',
  'sclinical': '🏥 Casi Clinici',
  'smorb': '🏥 Patologie',
  'sanatomia': '🫀 Anatomia 3D',
  'smo': '🔵 Orbitali MO',
  'spka': '🧪 pKa/Tamponi',
  'smm': '⚗️ Cinetica Enz.',
  'snernst': '⚡ Elettrochimica',
  'svsepr': '🔷 VSEPR',
  'stitr': '🧪 Titolazione',
  'skin': '⏱️ Cinetica',
  'sphase': '📊 Fasi',
  'senergia': '⚡ Diagrammi E.',
  'ssteich': '⚗️ Stechiometria',
  'scalcav': '🧮 Calc. Avanz.',
  'scalc': '🔢 Calcolatore',
  'sdistr': '📊 Diagrammi Distribuz.',
  'sbuffer': '📉 Henderson & Tamponi',
  'sthermoadv': '🌡️ Termodinamica Avanz.',
  'scfgraf': '📈 Grafici Interattivi',
  'serrori': '🗺️ Riassunti',
  'squiz': '❓ Quiz',
  'sexam': '🎓 Esame UniBA',
  'sstudypath': '📚 Percorsi',
  'stheory': '📖 Teoria',
  'scustomflash': '🃏 Flashcard',
  'sguida': '📖 Guida all\'uso',
  'sbiochimx': '🎓 Biochimica d\'esame',
  'sinorgx': '⚗️ Inorganica d\'esame',
  'sai': '🤖 AI Chat',
  'slab': '🔬 Laboratorio',
  'sghs': '⚠️ GHS',
  'smap': '🗺️ Mappa Concett.',
  'scompare': '⚖️ Confronto Mol.',
  'spubchem': '🔬 Cerca Molecole',
  'sdiagrammi': '📖 Atlante Studio',
  'srisorse': '🌐 Risorse Web',
  'smateriali': '📁 Materiali',
  'snotes': '📝 Note',
  'sfilemanager': '📁 File Manager',
  'sstats': '📊 Statistiche',
  'spomo': '🍅 Pomodoro',
  'slabcalc': '🧪 Calc. Laboratorio'
};

// Strumenti principali richiamabili dal FAB (già verificati come window.openXXX)
var FAB_TOOLS = {
  sr:            { label: '📖 Studio Ragionato', exec: function(){ if(typeof window.openSR === 'function') window.openSR(); } },
  guidaret:      { label: '📖 Atlante Studio',    exec: function(){ if(typeof window.openGuidaRet === 'function') window.openGuidaRet(); } },
  accademia:     { label: '🎓 Accademia',         exec: function(){ if(typeof window.openAccademia === 'function') window.openAccademia(); } },
  chimorga:      { label: '🧪 ChimOrga',          exec: function(){ if(typeof window.openChimOrga === 'function') window.openChimOrga(); } },
  rdkitlab:      { label: '🔬 RDKit Lab',         exec: function(){ if(typeof window.openRDKitLab === 'function') window.openRDKitLab(); } },
  chemdraw:      { label: '✏️ ChemDraw',          exec: function(){ if(typeof window.openChemDraw === 'function') window.openChemDraw(); } },
  astro:         { label: '🌌 Astrochimica',      exec: function(){ if(typeof window.openAstro === 'function') window.openAstro(); } },
  pro:           { label: '⭐ Modalità Pro',       exec: function(){ if(typeof window.openPro === 'function') window.openPro(); } },
  filemanager:   { label: '📁 File Manager',      exec: function(){ if(typeof window.openFileManager === 'function') window.openFileManager(); } },
  qlab:          { label: '🌌 Quantum Lab',       exec: function(){ if(typeof window.openQuantumLab === 'function') window.openQuantumLab(); } },
  simulazioni:   { label: '⚗️ Simulazioni',        exec: function(){ if(typeof window.openSimulazioni === 'function') window.openSimulazioni(); } },
  mechanim:      { label: '🎬 Meccanismi Animati', exec: function(){ if(typeof window.openMechAnim === 'function') window.openMechAnim(); } }
};

// Registro strumenti in formato JSON-Schema comune (poi convertito per famiglia)
/* ---------------------------------------------------------------------
   PONTE VERSO RDKIT LAB
   Il lab e' un iframe della STESSA origine, quindi la strada semplice
   c'e' e va usata: si chiama window.bsiRDKitAPI dentro l'iframe. Torna
   un valore, non "speriamo sia arrivato".
   Il problema vero e' il tempo. openRDKitLab() crea l'iframe e ritorna
   subito, ma la pagina dentro deve ancora caricarsi e installare l'API.
   Percio' si aspetta che l'API compaia, invece di sparare un messaggio
   nel vuoto 150 ms dopo. Se dopo il tempo massimo non c'e', si ripiega
   su postMessage — e se non c'e' nemmeno quello, si dice che non e'
   riuscito, invece di riportare un successo falso.
--------------------------------------------------------------------- */
var RDKIT_ATTESA_MS = 20000;

function _rdkitIframe(){
  return document.querySelector('#bsi-rdkitlab-ov iframe');
}
function _apriLab(){
  try{ closeHub(); }catch(e){}
  if(typeof window.openRDKitLab === 'function') window.openRDKitLab();
  else if(FAB_TOOLS && FAB_TOOLS.rdkitlab) FAB_TOOLS.rdkitlab.exec();
}
/* Aspetta che l'API del lab esista. Risolve con l'API, o con null. */
function conRDKitAPI(){
  return new Promise(function(risolvi){
    var t0 = Date.now();
    (function giro(){
      var fr = _rdkitIframe(), api = null;
      try{ api = fr && fr.contentWindow && fr.contentWindow.bsiRDKitAPI; }catch(e){}
      if(api){ risolvi(api); return; }
      if(Date.now() - t0 > RDKIT_ATTESA_MS){ risolvi(null); return; }
      setTimeout(giro, 200);
    })();
  });
}
/* Riserva: il canale a messaggi. Non sa dire se e' andata, quindi si usa
   solo quando l'accesso diretto non e' possibile. */
function _rdkitPostMessage(msg){
  var fr = _rdkitIframe();
  try{
    if(fr && fr.contentWindow){ fr.contentWindow.postMessage(msg, '*'); return true; }
  }catch(e){}
  return false;
}

/* ---------------------------------------------------------------------
   MOLECOLE D'ESAME — valori di riferimento, non previsioni
   Sono i numeri che si trovano nei testi e che un docente si aspetta di
   sentire: bande IR in cm-1, spostamenti chimici in ppm, frammenti m/z.
   NON sono calcolati: sono tabulati, quindi affidabili — ma dipendono dal
   solvente e dalle condizioni, e lo strumento lo dichiara nella risposta
   invece di lasciar credere a una precisione che non c'e'.
   Per le molecole fuori elenco resta l'analisi per gruppi funzionali:
   meno precisa, ma onesta su cosa sta facendo.
--------------------------------------------------------------------- */
var MOLECOLE_ESAME = {
  'etanolo': { smiles:'CCO', formula:'C2H6O', mw:46.07, sin:['alcol etilico','ethanol'],
    gruppi:['alcol primario'],
    ir:['3300 larga (O–H st)','2970 (C–H sp3)','1050 (C–O st)'],
    nmr_h:['1.22 (t, 3H, CH3)','2.6 (s largo, 1H, OH)','3.70 (q, 2H, CH2)'],
    nmr_c:['18.4 (CH3)','58.4 (CH2)'],
    ms:['46 (M+•)','45 (M–H)','31 (CH2=OH+, picco base)','29'] },
  'acido acetico': { smiles:'CC(=O)O', formula:'C2H4O2', mw:60.05, sin:['acido etanoico'],
    gruppi:['acido carbossilico'],
    ir:['3000 larghissima (O–H acido)','1710 (C=O)','1290 (C–O)'],
    nmr_h:['2.10 (s, 3H, CH3)','11.4 (s, 1H, COOH)'],
    nmr_c:['20.8 (CH3)','178.1 (COOH)'],
    ms:['60 (M+•)','45 (COOH+)','43 (CH3CO+, picco base)','15'] },
  'acetone': { smiles:'CC(C)=O', formula:'C3H6O', mw:58.08, sin:['propanone','dimetilchetone'],
    gruppi:['chetone'],
    ir:['1715 (C=O forte)','2970 (C–H)'],
    nmr_h:['2.10 (s, 6H, 2×CH3) — un solo segnale: i due metili sono equivalenti'],
    nmr_c:['30.8 (CH3)','206.0 (C=O)'],
    ms:['58 (M+•)','43 (CH3CO+, picco base)','15 (CH3+)'] },
  'benzene': { smiles:'c1ccccc1', formula:'C6H6', mw:78.11, sin:[],
    gruppi:['aromatico'],
    ir:['3030 (=C–H)','1600 e 1480 (C=C aromatici)','670 (C–H fuori dal piano)'],
    nmr_h:['7.26 (s, 6H) — un solo segnale'],
    nmr_c:['128.5 — un solo segnale'],
    ms:['78 (M+•, picco base)','77','51'] },
  'toluene': { smiles:'Cc1ccccc1', formula:'C7H8', mw:92.14, sin:['metilbenzene'],
    gruppi:['aromatico','alchile'],
    ir:['3030 (=C–H)','2920 (C–H sp3)','1605 e 1495','730 e 695 (monosostituito)'],
    nmr_h:['2.36 (s, 3H, CH3)','7.15–7.30 (m, 5H, aromatici)'],
    nmr_c:['21.4 (CH3)','125.3','128.2','129.0','137.8 (C ipso)'],
    ms:['92 (M+•)','91 (catione tropilio, picco base)','65'] },
  'fenolo': { smiles:'Oc1ccccc1', formula:'C6H6O', mw:94.11, sin:['idrossibenzene'],
    gruppi:['fenolo','aromatico'],
    ir:['3300 larga (O–H fenolico)','1595','1230 (C–O)','750 e 690'],
    nmr_h:['5.5 (s largo, 1H, OH)','6.80–7.30 (m, 5H)'],
    nmr_c:['115.5','121.0','129.7','155.0 (C–OH)'],
    ms:['94 (M+•, picco base)','66 (–CO)','65','39'] },
  'anilina': { smiles:'Nc1ccccc1', formula:'C6H7N', mw:93.13, sin:['amminobenzene','fenilammina'],
    gruppi:['ammina primaria aromatica','aromatico'],
    ir:['3430 e 3350 (N–H2: DUE bande, e\' la firma dell\'ammina primaria)','1620','1280 (C–N)'],
    nmr_h:['3.6 (s largo, 2H, NH2)','6.60–7.20 (m, 5H)'],
    nmr_c:['115.1','118.5','129.3','146.5 (C–N)'],
    ms:['93 (M+•, picco base)','66','65'] },
  'acido benzoico': { smiles:'OC(=O)c1ccccc1', formula:'C7H6O2', mw:122.12, sin:[],
    gruppi:['acido carbossilico','aromatico'],
    ir:['3000 larghissima (O–H)','1685 (C=O coniugato: piu\' basso di un acido alifatico)','1290','710'],
    nmr_h:['7.45 (t, 2H)','7.60 (t, 1H)','8.10 (d, 2H)','12.0 (s largo, 1H, COOH)'],
    nmr_c:['128.5','129.4','130.2','133.8','172.6 (COOH)'],
    ms:['122 (M+•)','105 (C6H5CO+, picco base)','77 (C6H5+)','51'] },
  'acetato di etile': { smiles:'CCOC(C)=O', formula:'C4H8O2', mw:88.11, sin:['etil acetato'],
    gruppi:['estere'],
    ir:['1740 (C=O estere: piu\' ALTO di chetone e acido)','1240 e 1040 (C–O)'],
    nmr_h:['1.26 (t, 3H)','2.04 (s, 3H, CH3CO)','4.12 (q, 2H, OCH2)'],
    nmr_c:['14.2','21.0','60.5 (OCH2)','171.0 (C=O)'],
    ms:['88 (M+•)','61','43 (CH3CO+, picco base)','29'] },
  'acetaldeide': { smiles:'CC=O', formula:'C2H4O', mw:44.05, sin:['etanale'],
    gruppi:['aldeide'],
    ir:['2820 e 2720 (C–H aldeidico: doppietto di Fermi, la firma dell\'aldeide)','1725 (C=O)'],
    nmr_h:['2.20 (d, 3H, CH3)','9.80 (q, 1H, CHO)'],
    nmr_c:['31.2 (CH3)','200.5 (CHO)'],
    ms:['44 (M+•)','43','29 (CHO+, picco base)','15'] },
  'cicloesano': { smiles:'C1CCCCC1', formula:'C6H12', mw:84.16, sin:[],
    gruppi:['alcano ciclico'],
    ir:['2930 e 2860 (C–H sp3)','1450 (bending)','NESSUNA banda C=O ne\' O–H: e\' il dato diagnostico'],
    nmr_h:['1.43 (s, 12H) — un solo segnale'],
    nmr_c:['26.9 — un solo segnale'],
    ms:['84 (M+•)','56','41 (picco base)'] },
  'acido salicilico': { smiles:'OC(=O)c1ccccc1O', formula:'C7H6O3', mw:138.12, sin:['acido 2-idrossibenzoico'],
    gruppi:['acido carbossilico','fenolo','aromatico'],
    ir:['3200 larga (O–H, legame a idrogeno INTRAmolecolare)','1655 (C=O, abbassato dal legame H)','1610'],
    nmr_h:['6.90–7.90 (m, 4H)','10.4 (s, 1H, OH fenolico)','~13 (s largo, 1H, COOH)'],
    nmr_c:['117.5','119.0','130.5','136.0','162.0 (C–OH)','174.5 (COOH)'],
    ms:['138 (M+•)','120 (–H2O)','92','64'] },
  'aspirina': { smiles:'CC(=O)Oc1ccccc1C(O)=O', formula:'C9H8O4', mw:180.16,
    sin:['acido acetilsalicilico','asa'],
    gruppi:['estere','acido carbossilico','aromatico'],
    ir:['1750 (C=O estere)','1690 (C=O acido)','DUE bande carboniliche: e\' la prova dell\'acetilazione','1605','1190'],
    nmr_h:['2.35 (s, 3H, CH3CO)','7.10–8.10 (m, 4H)','~11 (s largo, 1H, COOH)'],
    nmr_c:['21.0 (CH3)','122–134 (aromatici)','151.2 (C–O)','169.8 (estere)','170.5 (acido)'],
    ms:['180 (M+•)','138 (perdita di chetene, C2H2O)','120','92','43 (CH3CO+, picco base)'] },
  'paracetamolo': { smiles:'CC(=O)Nc1ccc(O)cc1', formula:'C8H9NO2', mw:151.16,
    sin:['acetaminofene','tachipirina'],
    gruppi:['ammide','fenolo','aromatico'],
    ir:['3320 (N–H e O–H)','1650 (C=O ammidico, ammide I)','1560 (ammide II)','1510'],
    nmr_h:['1.99 (s, 3H, CH3) [DMSO-d6]','6.68 (d, 2H)','7.35 (d, 2H)','9.14 (s, 1H, OH)','9.65 (s, 1H, NH)'],
    nmr_c:['23.8','115.1','121.0','131.2','153.2 (C–OH)','167.9 (C=O)'],
    ms:['151 (M+•)','109 (perdita di chetene, picco base)','80','43'] },
  'caffeina': { smiles:'Cn1cnc2c1c(=O)n(C)c(=O)n2C', formula:'C8H10N4O2', mw:194.19,
    sin:['1,3,7-trimetilxantina'],
    gruppi:['ammide ciclica','eterociclo azotato'],
    ir:['1700 e 1660 (DUE C=O ammidici)','1550','745'],
    nmr_h:['3.41 (s, 3H, N3-CH3) [CDCl3]','3.58 (s, 3H, N1-CH3)','4.00 (s, 3H, N7-CH3)','7.52 (s, 1H, H-8)'],
    nmr_c:['27.9','29.7','33.6','107.6','141.5 (C-8)','148.7','151.7','155.4'],
    ms:['194 (M+•, picco base)','109','82','67','55'] },
  'glucosio': { smiles:'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O', formula:'C6H12O6', mw:180.16,
    sin:['destrosio','d-glucosio'],
    gruppi:['aldoso','alcol multiplo','emiacetale ciclico'],
    ir:['3300 larghissima (O–H multipli)','1030 (C–O)','NESSUN C=O: in soluzione e\' quasi tutto ciclico'],
    nmr_h:['3.20–3.90 (m, 6H) [D2O]','4.64 (d, J≈8 Hz, H-1 anomerico β)','5.23 (d, J≈3.7 Hz, H-1 anomerico α)'],
    nmr_c:['61.6 (C-6)','70–77 (C-2…C-5)','92.9 (C-1 α) e 96.7 (C-1 β)'],
    ms:['M+• 180 debolissimo in EI: si deriva (TMS) o si usa ESI','frammenti 73, 60, 43'] },
  'glicina': { smiles:'NCC(O)=O', formula:'C2H5NO2', mw:75.07, sin:['acido amminoacetico'],
    gruppi:['amminoacido','zwitterione'],
    ir:['3170 (NH3+)','1600 e 1410 (COO– asimmetrico e simmetrico)','NESSUNA banda a 1710: allo stato solido e\' zwitterione, non acido libero'],
    nmr_h:['3.55 (s, 2H, CH2) [D2O]'],
    nmr_c:['42.5 (CH2)','173.5 (COO–)'],
    ms:['75 (M+•)','30 (CH2=NH2+, picco base)'] },
  'naftalene': { smiles:'c1ccc2ccccc2c1', formula:'C10H8', mw:128.17, sin:[],
    gruppi:['aromatico policiclico'],
    ir:['3050 (=C–H)','1600','780 (4 H adiacenti)'],
    nmr_h:['7.45 (m, 4H, H-2,3,6,7)','7.82 (m, 4H, H-1,4,5,8)'],
    nmr_c:['125.8','127.9','133.5 — solo 3 segnali per la simmetria'],
    ms:['128 (M+•, picco base)','127','102','64'] },
  'dietiletere': { smiles:'CCOCC', formula:'C4H10O', mw:74.12, sin:['etere etilico','etossietano'],
    gruppi:['etere'],
    ir:['2970 (C–H)','1120 (C–O–C forte)','NESSUN O–H e nessun C=O: e\' cosi\' che si distingue da un alcol'],
    nmr_h:['1.20 (t, 6H)','3.48 (q, 4H)'],
    nmr_c:['15.2 (CH3)','65.9 (OCH2)'],
    ms:['74 (M+•)','59','45','31 (picco base)'] },
  'acetonitrile': { smiles:'CC#N', formula:'C2H3N', mw:41.05, sin:['etanonitrile'],
    gruppi:['nitrile'],
    ir:['2250 (C≡N: banda stretta e media, in una zona dove non c\'e\' quasi nient\'altro)','2940'],
    nmr_h:['1.97 (s, 3H)'],
    nmr_c:['1.3 (CH3)','117.7 (C≡N)'],
    ms:['41 (M+•, picco base)','40','39'] }
};

/* Riconoscimento dei gruppi funzionali dallo SMILES: serve solo per le
   molecole fuori tabella. E' volutamente grossolano — riconosce il gruppo,
   non la molecola — e chi lo usa lo dichiara. */
var GRUPPI_SMILES = [
  // L'ordine conta: i gruppi che CONSUMANO il carbonile vengono prima, e
  // 'consuma' toglie dalla stringa cio' che hanno gia' spiegato. Senza,
  // l'ossigeno con doppio legame di un estere veniva riletto come alcol e
  // l'analisi diceva "estere + alcol" per una molecola che l'alcol non ce
  // l'ha: a chi studia serve la banda giusta, non una in piu'.
  { re: /C\(=O\)O(?![a-zA-Z])|C\(O\)=O/, consuma: /C\(=O\)O(?![a-zA-Z])|C\(O\)=O/g,
    nome: 'acido carbossilico',
    ir: ['3000 larghissima (O–H)', '1710 (C=O)'], h: ['10–13 (s largo, COOH)'] },
  { re: /C\(=O\)O[Cc]|[Cc]OC\(=O\)/, consuma: /C\(=O\)O|OC\(=O\)/g,
    nome: 'estere',
    ir: ['1740 (C=O estere)', '1200 (C–O)'], h: ['3.6–4.3 (OCH2/OCH3)'] },
  { re: /C\(=O\)N|NC\(=O\)/, consuma: /C\(=O\)N|NC\(=O\)/g,
    nome: 'ammide',
    ir: ['1650 (ammide I)', '1550 (ammide II)', '3300 (N–H)'], h: ['5–8 (NH, largo)'] },
  { re: /C=O/, consuma: /C=O/g, nome: 'carbonile (chetone o aldeide)',
    ir: ['1715 (C=O)'], h: ['9.5–10 se aldeide (CHO)'] },
  { re: /C#N/, consuma: /C#N/g, nome: 'nitrile', ir: ['2250 (C≡N)'], h: [] },
  { re: /\[N\+\]\(=O\)\[O-\]|N\(=O\)=O/, consuma: /\[N\+\]\(=O\)\[O-\]|N\(=O\)=O/g,
    nome: 'nitro', ir: ['1520 e 1350 (NO2)'], h: [] },
  { re: /S\(=O\)\(=O\)/, consuma: /S\(=O\)\(=O\)/g, nome: 'solfone/solfonammide',
    ir: ['1350 e 1150 (SO2)'], h: [] },
  { re: /c1ccccc1|c1ccc|c2ccc/, nome: 'aromatico',
    ir: ['3030 (=C–H)', '1600 e 1480 (C=C)'], h: ['6.5–8.5 (aromatici)'] },
  { re: /C#C/, nome: 'alchino', ir: ['2120 (C≡C)', '3300 (≡C–H terminale)'], h: ['1.8–3 (≡CH)'] },
  { re: /C=C/, nome: 'alchene', ir: ['1650 (C=C)', '3080 (=C–H)'], h: ['4.5–6.5 (vinilici)'] },
  // Qui in fondo, sul residuo: un O o un N rimasti dopo aver tolto tutti i
  // gruppi sopra sono davvero un alcol o un'ammina.
  { re: /O/, nome: 'alcol o fenolo',
    ir: ['3300 larga (O–H)', '1050–1250 (C–O)'], h: ['1–5 (OH, largo e scambiabile)'] },
  { re: /N|n/, nome: 'ammina o azoto basico',
    ir: ['3350 e 3430 se ammina primaria (due bande N–H)'], h: ['1–4 (NH, largo)'] }
];
function gruppiDaSmiles(smi){
  var resto = String(smi || ''), gruppi = [], ir = [], h = [];
  GRUPPI_SMILES.forEach(function(g){
    if(!g.re.test(resto)) return;
    gruppi.push(g.nome);
    g.ir.forEach(function(b){ if(ir.indexOf(b) < 0) ir.push(b); });
    (g.h || []).forEach(function(b){ if(h.indexOf(b) < 0) h.push(b); });
    // Tolgo dalla stringa cio' che questo gruppo ha gia' spiegato, cosi' i
    // gruppi generici piu' avanti non lo contano una seconda volta.
    if(g.consuma) resto = resto.replace(g.consuma, '');
  });
  return { gruppi: gruppi, ir: ir, nmr_h: h };
}

/* Le risposte dell'assistente delle macro-aree, ridotte a testo per il modello. */
function _testoPiano(h){ return String(h || '').replace(/<sup>/g, '^').replace(/<sub>/g, '_').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+\n/g, '\n').trim(); }
function _risolviArea(a, materia){
  a = a || {};
  var A = window.BSIAssistente, Fz = window.BSIFisica;
  if(!A || !Fz) return { ok: false, error: 'assistente non caricato' };
  var r;
  if(a.modello && materia !== 'matematica'){
    var S = materia === 'fisica' ? Fz.calcolo.esameFisica : Fz.calcolo.esameChimica;
    var M = S && S.MODELLI.filter(function(m){ return m.id === a.modello; })[0];
    if(!M) return { ok: false, error: 'modello sconosciuto', modelli: S ? S.MODELLI.map(function(m){ return m.id; }) : [] };
    var d = {}; M.dati.forEach(function(c){ d[c[0]] = a.dati && a.dati[c[0]] !== undefined ? a.dati[c[0]] : c[3]; });
    try { var x = S.risolvi(M.id, d); r = { materia: materia, tipo: M.id, titolo: Fz.tt(M.nome), passi: x.passi, risultati: x.risultati, dati: { dati: d, origine: {} } }; }
    catch(e){ return { ok: false, error: e.message }; }
  } else {
    if(!a.domanda) return { ok: false, error: 'serve la domanda' };
    r = A.rispondi(a.domanda, materia);
  }
  if(!r || !r.titolo) return { ok: false, error: 'tipo di esercizio non riconosciuto: riformula con una parola chiave o passa modello e dati' };
  var out = { ok: !r.errore, materia: r.materia, tipo: r.tipo, titolo: r.titolo };
  if(r.capito) out.capito = _testoPiano(r.capito);
  if(r.errore) out.error = r.errore;
  if(r.dati) { out.dati = {}; Object.keys(r.dati.dati).forEach(function(k){ out.dati[k] = { valore: r.dati.dati[k], origine: r.dati.origine[k] || 'dato' }; }); }
  if(r.risultati) out.risultati = r.risultati.map(function(y){ return { nome: y.nome, valore: y.v, unita: y.u || '' }; });
  if(r.risultato) out.risultato = _testoPiano(r.risultato);
  if(r.passi) out.svolgimento = r.passi.slice(0, 14).map(function(p){ return _testoPiano(p.titolo) + ': ' + _testoPiano(p.html).slice(0, 600); });
  if(r.alternative && r.alternative.length) out.altri_modelli_possibili = r.alternative.map(function(y){ return y.id; });
  out.nota = 'origine dei dati: testo = letto dalla domanda, dedotto = ricavato dal contesto, predefinito = valore supposto da verificare, calcolato = ricavato all\'indietro';
  return out;
}

var TOOLS = [
  {
    name: 'naviga_sezione',
    description: "Apre/scorre a una sezione specifica dell'app BioSpecInfo per l'utente (es. Tavola Periodica, Glicolisi Animata, Quiz). Usalo quando l'utente chiede di vedere/aprire/andare a un argomento presente nell'app invece di limitarti a spiegarlo a parole.",
    parameters: {
      type: 'object',
      properties: {
        sezione: { type: 'string', enum: Object.keys(NAV_SECTIONS), description: "L'id della sezione da aprire." }
      },
      required: ['sezione']
    },
    execute: function(args){
      var id = args && args.sezione;
      if(!id || !NAV_SECTIONS[id]) return { ok: false, error: 'sezione sconosciuta' };
      try{ closeHub(); }catch(e){}
      if(typeof window.goSection === 'function') window.goSection(id);
      return { ok: true, label: NAV_SECTIONS[id] };
    }
  },
  {
    name: 'apri_strumento',
    description: "Apre uno degli strumenti/laboratori avanzati di BioSpecInfo (es. RDKit Lab, ChemDraw, Astrochimica, Simulazioni).",
    parameters: {
      type: 'object',
      properties: {
        strumento: { type: 'string', enum: Object.keys(FAB_TOOLS), description: 'La chiave dello strumento da aprire.' }
      },
      required: ['strumento']
    },
    execute: function(args){
      var key = args && args.strumento;
      var tool = FAB_TOOLS[key];
      if(!tool) return { ok: false, error: 'strumento sconosciuto' };
      try{ closeHub(); }catch(e){}
      tool.exec();
      return { ok: true, label: tool.label };
    }
  },

  {
    name: 'disegna_molecola',
    description: "Apre RDKit Lab e disegna la struttura di una molecola a partire dal suo SMILES. Usalo quando l'utente chiede di vedere, disegnare o mostrare la struttura di un composto.",
    parameters: {
      type: 'object',
      properties: {
        smiles: { type: 'string', description: 'SMILES della molecola, es. "CCO" per l\'etanolo.' },
        nome: { type: 'string', description: 'Nome leggibile della molecola, per l\'etichetta.' }
      },
      required: ['smiles']
    },
    execute: function(args){
      var smi = args && args.smiles, nome = (args && args.nome) || '';
      if(!smi) return { ok: false, error: 'smiles mancante' };
      _apriLab();
      return conRDKitAPI().then(function(api){
        if(api){
          var r = api.loadSMILES(smi, nome);
          return { ok: !!(r && r.ok !== false), label: nome || smi, smiles: smi,
                   nota: (r && r.inCoda) ? 'RDKit sta ancora caricando: la struttura compare fra un istante.' : undefined };
        }
        if(_rdkitPostMessage({ type: 'bsi-load-smiles', smiles: smi, name: nome }))
          return { ok: true, label: nome || smi, smiles: smi, nota: 'inviato al lab (canale di riserva)' };
        return { ok: false, error: 'RDKit Lab non ha risposto: riprova fra qualche secondo.' };
      });
    }
  },
  {
    name: 'mostra_spettri',
    description: "Apre il simulatore di spettri in RDKit Lab su una molecola: NMR protonico, IR, UV-Vis, MS o Raman, con diagramma a picchi. Usalo quando l'utente chiede di VEDERE uno spettro. Per la sola interpretazione a parole usa invece analizza_molecola.",
    parameters: {
      type: 'object',
      properties: {
        smiles: { type: 'string', description: 'SMILES della molecola. Se manca si usa quella gia\' caricata nel lab.' },
        tipo: { type: 'string', enum: ['nmr','ir','uv','ms','raman'], description: 'Tipo di spettro da mostrare. Il pannello mostra un tipo per volta.' },
        nome: { type: 'string', description: 'Nome leggibile della molecola.' }
      },
      required: []
    },
    execute: function(args){
      var smi = (args && args.smiles) || '', tipo = (args && args.tipo) || 'nmr',
          nome = (args && args.nome) || '';
      _apriLab();
      return conRDKitAPI().then(function(api){
        if(api){
          var r = api.runSpectra(smi, tipo, nome);
          return { ok: true, label: (nome || smi || 'molecola corrente') + ' — ' + (r ? r.tipo : tipo),
                   tipo: r ? r.tipo : tipo, tipiDisponibili: (r && r.tipiDisponibili) || ['nmr','ir','uv','ms','raman'],
                   nota: 'Il pannello mostra un tipo per volta: per gli altri richiama lo strumento cambiando "tipo".' };
        }
        if(_rdkitPostMessage({ type: 'bsi-load-spectra', smiles: smi, specType: tipo, name: nome }))
          return { ok: true, label: (nome || smi) + ' — ' + tipo, nota: 'inviato al lab (canale di riserva)' };
        return { ok: false, error: 'RDKit Lab non ha risposto: riprova fra qualche secondo.' };
      });
    }
  },
  {
    name: 'analizza_molecola',
    description: "Dati spettroscopici di riferimento di una molecola: gruppi funzionali, bande IR, spostamenti NMR 1H e 13C, frammenti MS. Sono valori TABULATI da letteratura per le molecole d'esame piu' comuni; per le altre restituisce un'analisi per gruppi funzionali, meno precisa. Usalo PRIMA di disegnare o mostrare gli spettri, cosi' puoi commentare i picchi.",
    parameters: {
      type: 'object',
      properties: {
        nome: { type: 'string', description: 'Nome della molecola, es. "aspirina", "toluene".' },
        smiles: { type: 'string', description: 'In alternativa al nome, lo SMILES.' }
      },
      required: []
    },
    execute: function(args){
      var nome = ((args && args.nome) || '').toLowerCase().trim();
      var smi = (args && args.smiles) || '';
      if(!nome && !smi) return { ok: false, error: 'serve il nome o lo SMILES' };
      var voce = null, chiave = null;
      if(nome){
        if(MOLECOLE_ESAME[nome]){ voce = MOLECOLE_ESAME[nome]; chiave = nome; }
        else Object.keys(MOLECOLE_ESAME).forEach(function(k){
          if(voce) return;
          var v = MOLECOLE_ESAME[k];
          if(k.indexOf(nome) >= 0 || nome.indexOf(k) >= 0 ||
             (v.sin || []).some(function(s){ return s === nome; })){ voce = v; chiave = k; }
        });
      }
      if(!voce && smi) Object.keys(MOLECOLE_ESAME).forEach(function(k){
        if(!voce && MOLECOLE_ESAME[k].smiles === smi){ voce = MOLECOLE_ESAME[k]; chiave = k; }
      });
      if(voce){
        return { ok: true, fonte: 'tabulato', nome: chiave, smiles: voce.smiles,
                 formula: voce.formula, mw: voce.mw, gruppi: voce.gruppi,
                 ir: voce.ir, nmr_h: voce.nmr_h, nmr_c: voce.nmr_c, ms: voce.ms,
                 avvertenza: 'Valori di riferimento da letteratura. Gli spostamenti NMR dipendono dal solvente e le bande IR dallo stato fisico: usali come attesa, non come misura.' };
      }
      /* Fuori elenco: si dice quello che si puo' dedurre DALLO SMILES, e si
         dichiara che e' un'altra cosa. Meglio "meno preciso" che "inventato".
         Il nome NON si passa al riconoscitore: e' un parser di SMILES, e su
         una parola qualsiasi trova lettere che sembrano atomi — la "n" di
         "xyzynonesiste" diventava un'ammina, cioe' un'analisi inventata di
         sana pianta per una molecola che non esiste. */
      if(!smi)
        return { ok: false, fonte: 'sconosciuta',
                 error: 'Non e\' fra le ' + Object.keys(MOLECOLE_ESAME).length + ' molecole tabulate. Passami lo SMILES per un\'analisi per gruppi funzionali, oppure usa cerca_pubchem per i dati sperimentali.' };
      var g = gruppiDaSmiles(smi);
      if(!g.gruppi.length)
        return { ok: false, fonte: 'sconosciuta',
                 error: 'Dallo SMILES non riconosco gruppi funzionali. Prova con cerca_pubchem per i dati sperimentali.' };
      return { ok: true, fonte: 'dedotto dai gruppi funzionali', smiles: smi,
               gruppi: g.gruppi, ir: g.ir, nmr_h: g.nmr_h,
               avvertenza: 'Questa molecola NON e\' fra le ' + Object.keys(MOLECOLE_ESAME).length + ' tabulate: le bande sono quelle tipiche dei gruppi riconosciuti nello SMILES, non valori misurati per questo composto.' };
    }
  },
  {
    name: 'cerca_molecola',
    description: "Cerca una molecola per nome nel database di BioSpecInfo e apre la relativa scheda (proprietà, spettri, struttura).",
    parameters: {
      type: 'object',
      properties: {
        nome: { type: 'string', description: 'Nome della molecola da cercare, es. "etanolo", "acido acetilsalicilico".' }
      },
      required: ['nome']
    },
    execute: function(args){
      var nome = args && args.nome;
      if(!nome) return { ok: false, error: 'nome mancante' };
      try{ closeHub(); }catch(e){}
      if(typeof window.goSection === 'function') window.goSection('smol');
      // La sezione può metterci un attimo a comparire nel DOM: aspettiamo
      // davvero che #qi/#goBtn esistano (fino a ~1.5s) invece di sperare
      // che 150ms bastino, e riportiamo un fallimento vero se non compaiono.
      return new Promise(function(resolve){
        var tries = 0;
        (function poll(){
          var inp = document.getElementById('qi');
          var btn = document.getElementById('goBtn');
          if(inp && btn){
            inp.value = nome; inp.dispatchEvent(new Event('input', { bubbles: true }));
            btn.click();
            resolve({ ok: true, label: nome });
            return;
          }
          tries++;
          if(tries > 15){ resolve({ ok: false, error: 'sezione molecola non trovata', label: nome }); return; }
          setTimeout(poll, 100);
        })();
      });
    }
  }
  ,
  /* Le tre macro-aree: lo stesso motore dell'assistente locale (bsi-assistente.js),
     cosi' Spectra e l'assistente danno lo stesso svolgimento. */
  {
    name: 'risolvi_matematica',
    description: "Risolve un esercizio di matematica scritto in linguaggio naturale con il motore simbolico dell'app e restituisce lo svolgimento passo per passo: derivate, integrali (indefiniti, definiti, impropri, con i residui), limiti, studi di funzione, dominio, Taylor, serie numeriche e di potenze, equazioni algebriche, EDO del primo e secondo ordine con condizioni iniziali, autovalori, Fourier, Laplace, semplificazioni. Usalo SEMPRE per un calcolo di analisi o algebra invece di farlo a mente.",
    parameters: {
      type: 'object',
      properties: {
        domanda: { type: 'string', description: "L'esercizio come lo scriverebbe lo studente, es. \"integra x*e^x da 0 a 1\", \"limite di (sin(x)-x)/x^3 per x che tende a 0\", \"y'' + 4y = sin(x), y(0)=0, y'(0)=1\"." }
      },
      required: ['domanda']
    },
    execute: function(a){ return _risolviArea(a, 'matematica'); }
  },
  {
    name: 'risolvi_fisica',
    description: "Risolve un problema di fisica (meccanica, fluidi, termodinamica, elettromagnetismo, ottica, onde, relativita', fisica moderna, astrofisica, nucleare, quantistica) con uno degli oltre ottanta modelli dell'app: riconosce il modello, legge i dati con le unita' e le converte, risolve anche il problema inverso, e restituisce dati usati, risultati e svolgimento. Si puo' passare la domanda oppure modello e dati espliciti.",
    parameters: {
      type: 'object',
      properties: {
        domanda: { type: 'string', description: 'Il testo del problema, con i numeri e le unita\'.' },
        modello: { type: 'string', description: 'Facoltativo: id del modello (es. proiettile, piano, orbita, carnot, lorentz, young, relativita, legame, datazione, idrogeno).' },
        dati: { type: 'object', description: 'Facoltativo: dati del modello nelle unita\' del modello, es. {"v0":20,"th":30}.' }
      }
    },
    execute: function(a){ return _risolviArea(a, 'fisica'); }
  },
  {
    name: 'risolvi_chimica',
    description: "Risolve un problema numerico di chimica (stechiometria, reagente limitante, soluzioni, gas, colligative, termochimica, cinetica, equilibri, acidi e basi, tamponi, titolazioni, solubilita', elettrochimica, analitica, spettroscopia, chimica fisica, biochimica) con uno dei cinquanta modelli dell'app, leggendo formule, reazioni e dati con le unita'; risolve anche il problema inverso (\"quanti grammi servono…\") e restituisce lo svolgimento.",
    parameters: {
      type: 'object',
      properties: {
        domanda: { type: 'string', description: 'Il testo del problema, con formule, reazioni, numeri e unita\'.' },
        modello: { type: 'string', description: 'Facoltativo: id del modello (es. acidodebole, tampone, titolazione, limitante, ksp, pila, hess, cinetica, beer).' },
        dati: { type: 'object', description: 'Facoltativo: dati del modello nelle sue unita\'.' }
      }
    },
    execute: function(a){ return _risolviArea(a, 'chimica'); }
  }
];

// ═══════════════════════════════════════════════════════════════════════════
// STRUMENTI CONOSCITIVI
// I tre strumenti qui sopra sanno solo APRIRE cose: restituiscono {ok:true} e
// basta, quindi il modello non impara mai nulla da cio' che apre. Quelli qui
// sotto RESTITUISCONO DATI, e sono la differenza fra un navigatore e un
// assistente che ragiona: puo' cercare valori reali, calcolarli e poi
// commentarli, invece di inventarli.
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// DISEGNO DELLE MAPPE CONCETTUALI
// Renderer di grafi scritto qui dentro invece di caricare Mermaid da un CDN:
// l'app e' offline-first e una mappa deve potersi disegnare anche senza rete.
// Copre il sottoinsieme che serve davvero — graph/flowchart TD|LR, nodi con
// forme, archi orientati con etichetta — non l'intera sintassi Mermaid.
// ═══════════════════════════════════════════════════════════════════════════

function _formaNodo(sfx){
  if(!sfx) return { forma:'rect', testo:null };
  if(/^\(\(.*\)\)$/.test(sfx)) return { forma:'cerchio', testo:sfx.slice(2, -2) };
  if(/^\[.*\]$/.test(sfx))     return { forma:'rect',    testo:sfx.slice(1, -1) };
  if(/^\(.*\)$/.test(sfx))     return { forma:'tondo',   testo:sfx.slice(1, -1) };
  if(/^\{.*\}$/.test(sfx))     return { forma:'rombo',   testo:sfx.slice(1, -1) };
  return { forma:'rect', testo:null };
}

function parseGrafo(src){
  var dir = 'TD', nodi = {}, ordine = [], archi = [];
  function reg(txt){
    txt = String(txt).trim();
    var m = txt.match(/^([A-Za-z0-9_.-]+)\s*(\(\(.*\)\)|\[.*\]|\(.*\)|\{.*\})?\s*$/);
    if(!m) return null;
    var id = m[1], f = _formaNodo(m[2]);
    if(!nodi[id]){ nodi[id] = { id:id, et:f.testo || id, forma:f.forma }; ordine.push(id); }
    else if(f.testo){ nodi[id].et = f.testo; nodi[id].forma = f.forma; }
    return id;
  }
  // Accetto solo graph/flowchart: le altre sintassi Mermaid (sequenceDiagram,
  // classDiagram, gantt...) non sono coperte e vanno lasciate come codice.
  if(!/^\s*(?:graph|flowchart)\s+(?:TD|TB|LR|RL|BT)\b/i.test(String(src))) return null;

  String(src).split('\n').forEach(function(r){
    r = r.trim();
    if(!r || r.indexOf('%%') === 0) return;
    var d = r.match(/^(?:graph|flowchart)\s+(TD|TB|LR|RL|BT)\b/i);
    if(d){ dir = d[1].toUpperCase(); return; }
    if(/^(?:graph|flowchart)\b/i.test(r)) return;
    r = r.replace(/;\s*$/, '');

    // Catene su una riga: "A --> B --> C" va spezzata in piu' archi, altrimenti
    // solo il primo e l'ultimo nodo verrebbero registrati.
    var OP = /(-\.->|-\.-|==>|-->|---)\s*(?:\|([^|]*)\|)?\s*/g;
    var pezzi = [], ops = [], ultimo = 0, m2;
    while((m2 = OP.exec(r)) !== null){
      pezzi.push(r.slice(ultimo, m2.index));
      ops.push({ op:m2[1], et:(m2[2] || '').trim() });
      ultimo = OP.lastIndex;
    }
    pezzi.push(r.slice(ultimo));

    if(!ops.length){ reg(r); return; }
    var ids = pezzi.map(function(p){ return reg(p); });
    for(var i = 0; i < ops.length; i++){
      if(ids[i] && ids[i + 1])
        archi.push({ da:ids[i], a:ids[i + 1], et:ops[i].et,
                     tratteggio:/-\./.test(ops[i].op), freccia:/>/.test(ops[i].op) });
    }
  });
  return { dir:dir, nodi:nodi, ordine:ordine, archi:archi };
}

// Testo a capo su piu' righe: la larghezza e' stimata dai caratteri, senza
// misurare nel DOM, perche' l'SVG viene costruito come stringa.
function _aCapo(t, maxCar){
  // Le parole troppo lunghe per stare su una riga (una stringa SMILES, un URL)
  // vengono spezzate a forza: senza, il nodo si allargherebbe a dismisura
  // trascinandosi dietro l'intero diagramma.
  var par = [];
  String(t).split(/\s+/).forEach(function(p){
    while(p.length > maxCar){ par.push(p.slice(0, maxCar - 1) + '-'); p = p.slice(maxCar - 1); }
    if(p) par.push(p);
  });
  var righe = [], cur = '';
  par.forEach(function(p){
    if(!cur) cur = p;
    else if((cur + ' ' + p).length <= maxCar) cur += ' ' + p;
    else { righe.push(cur); cur = p; }
  });
  if(cur) righe.push(cur);
  // un nodo con decine di righe sbilancia il disegno: taglio con i puntini
  if(righe.length > 6) righe = righe.slice(0, 6).concat(['…']);
  return righe.length ? righe : [''];
}

// Assegna i livelli con il cammino piu' lungo dalle radici. I cicli vengono
// spezzati tenendo traccia del percorso corrente: senza, un ciclo manderebbe
// la ricorsione in stallo.
function _livelli(g){
  var entranti = {};
  g.ordine.forEach(function(id){ entranti[id] = 0; });
  g.archi.forEach(function(a){ if(entranti[a.a] !== undefined) entranti[a.a]++; });
  var liv = {}, inCorso = {};
  function calc(id){
    if(liv[id] !== undefined) return liv[id];
    if(inCorso[id]) return 0;             // ciclo: interrompo qui
    inCorso[id] = true;
    var max = 0;
    g.archi.forEach(function(a){ if(a.a === id) max = Math.max(max, calc(a.da) + 1); });
    inCorso[id] = false;
    liv[id] = max;
    return max;
  }
  g.ordine.forEach(calc);
  return liv;
}

function grafoToSvg(src){
  var g = parseGrafo(src);
  if(!g || !g.ordine.length) return null;
  var orizzontale = (g.dir === 'LR' || g.dir === 'RL');
  var liv = _livelli(g);

  // raggruppo per livello, mantenendo l'ordine di apparizione
  var perLiv = {};
  g.ordine.forEach(function(id){ (perLiv[liv[id]] = perLiv[liv[id]] || []).push(id); });
  var livelli = Object.keys(perLiv).map(Number).sort(function(a, b){ return a - b; });

  // Riordino dentro ogni livello con il baricentro dei predecessori: riduce
  // sensibilmente gli incroci rispetto all'ordine di dichiarazione.
  for(var pass = 0; pass < 3; pass++){
    livelli.forEach(function(L){
      if(L === livelli[0]) return;
      var prec = perLiv[L - 1] || [];
      perLiv[L].sort(function(x, y){
        function bar(n){
          var pos = [], i;
          g.archi.forEach(function(a){
            if(a.a === n){ i = prec.indexOf(a.da); if(i >= 0) pos.push(i); }
          });
          return pos.length ? pos.reduce(function(p, q){ return p + q; }, 0) / pos.length : 1e9;
        }
        return bar(x) - bar(y);
      });
    });
  }

  // geometria dei nodi
  var CAR = 6.4, ALT_RIGA = 15, PADX = 14, PADY = 10, MAXCAR = 20;
  var GAP_LIV = 78, GAP_NODO = 22;
  var box = {};
  g.ordine.forEach(function(id){
    var righe = _aCapo(g.nodi[id].et, MAXCAR);
    var w = Math.max(64, Math.round(Math.max.apply(null, righe.map(function(r){ return r.length; })) * CAR) + PADX * 2);
    var h = righe.length * ALT_RIGA + PADY * 2;
    if(g.nodi[id].forma === 'rombo'){ w += 22; h += 10; }
    if(g.nodi[id].forma === 'cerchio'){ w = h = Math.max(w, h); }
    box[id] = { w:w, h:h, righe:righe };
  });

  // posizione: i livelli scorrono lungo un asse, i nodi lungo l'altro
  var cursore = 40, estensione = 0;
  livelli.forEach(function(L){
    var ids = perLiv[L];
    var tot = ids.reduce(function(s, id){ return s + (orizzontale ? box[id].h : box[id].w) + GAP_NODO; }, -GAP_NODO);
    var p = Math.max(30, (0 - tot) / 2) + 30;
    var maxTrasv = 0;
    ids.forEach(function(id){
      var b = box[id];
      if(orizzontale){ b.x = cursore; b.y = p; p += b.h + GAP_NODO; maxTrasv = Math.max(maxTrasv, b.w); }
      else { b.x = p; b.y = cursore; p += b.w + GAP_NODO; maxTrasv = Math.max(maxTrasv, b.h); }
    });
    estensione = Math.max(estensione, p);
    cursore += maxTrasv + GAP_LIV;
  });
  var W = Math.ceil(orizzontale ? cursore : estensione) + 30;
  var H = Math.ceil(orizzontale ? estensione : cursore) + 20;

  // centro ogni livello rispetto all'estensione totale
  livelli.forEach(function(L){
    var ids = perLiv[L];
    var tot = ids.reduce(function(s, id){ return s + (orizzontale ? box[id].h : box[id].w) + GAP_NODO; }, -GAP_NODO);
    var off = ((orizzontale ? H : W) - tot) / 2;
    var p = off;
    ids.forEach(function(id){
      var b = box[id];
      if(orizzontale){ b.y = p; p += b.h + GAP_NODO; }
      else { b.x = p; p += b.w + GAP_NODO; }
    });
  });

  var esc = function(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img">');
  out.push('<defs><marker id="bsiArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
           '<path d="M0 0 L10 5 L0 10 z" fill="#0f766e"/></marker></defs>');

  // archi sotto ai nodi
  var etichette = [];
  g.archi.forEach(function(a){
    var A = box[a.da], B = box[a.a];
    if(!A || !B) return;
    var x1, y1, x2, y2;
    if(orizzontale){ x1 = A.x + A.w; y1 = A.y + A.h / 2; x2 = B.x; y2 = B.y + B.h / 2; }
    else { x1 = A.x + A.w / 2; y1 = A.y + A.h; x2 = B.x + B.w / 2; y2 = B.y; }
    var d = orizzontale
      ? 'M' + x1 + ' ' + y1 + ' C' + (x1 + 34) + ' ' + y1 + ' ' + (x2 - 34) + ' ' + y2 + ' ' + x2 + ' ' + y2
      : 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + (y1 + 34) + ' ' + x2 + ' ' + (y2 - 34) + ' ' + x2 + ' ' + y2;
    out.push('<path d="' + d + '" fill="none" stroke="#0f766e" stroke-width="1.6"' +
             (a.tratteggio ? ' stroke-dasharray="5 4"' : '') +
             (a.freccia ? ' marker-end="url(#bsiArrow)"' : '') + '/>');
    if(a.et){
      // L'etichetta va al 62% dell'arco, non a meta': su un bivio i rami sono
      // ancora quasi sovrapposti a meta' strada e le scritte si accavallerebbero.
      var t = 0.62;
      etichette.push({ x:x1 + (x2 - x1) * t, y:y1 + (y2 - y1) * t,
                       w:a.et.length * 5.6 + 10, testo:a.et });
    }
  });

  // Se due etichette si sovrappongono comunque, le allontano lungo l'asse
  // trasversale finche' non si liberano.
  etichette.sort(function(p, q){ return orizzontale ? p.y - q.y : p.x - q.x; });
  for(var it = 0; it < 4; it++){
    for(var i1 = 0; i1 < etichette.length; i1++){
      for(var j1 = i1 + 1; j1 < etichette.length; j1++){
        var A1 = etichette[i1], B1 = etichette[j1];
        var dx = Math.abs(A1.x - B1.x), dy = Math.abs(A1.y - B1.y);
        var minx = (A1.w + B1.w) / 2 + 6;
        if(dx < minx && dy < 18){
          var spinta = (minx - dx) / 2 + 1;
          if(A1.x <= B1.x){ A1.x -= spinta; B1.x += spinta; }
          else { A1.x += spinta; B1.x -= spinta; }
        }
      }
    }
  }
  etichette.forEach(function(L){
    out.push('<rect x="' + (L.x - L.w / 2) + '" y="' + (L.y - 8) + '" width="' + L.w + '" height="16" rx="4" fill="#ffffff" stroke="#cfe3e0"/>');
    out.push('<text x="' + L.x + '" y="' + (L.y + 4) + '" text-anchor="middle" font-size="9.5" fill="#125c55" font-family="system-ui,sans-serif">' + esc(L.testo) + '</text>');
  });

  // nodi
  g.ordine.forEach(function(id){
    var b = box[id], n = g.nodi[id];
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if(n.forma === 'rombo'){
      out.push('<polygon points="' + cx + ',' + b.y + ' ' + (b.x + b.w) + ',' + cy + ' ' + cx + ',' + (b.y + b.h) + ' ' + b.x + ',' + cy +
               '" fill="#e6fffb" stroke="#0f766e" stroke-width="1.6"/>');
    } else if(n.forma === 'cerchio'){
      out.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (b.w / 2) + '" ry="' + (b.h / 2) + '" fill="#e6fffb" stroke="#0f766e" stroke-width="1.6"/>');
    } else {
      var rx = n.forma === 'tondo' ? b.h / 2 : 8;
      out.push('<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="' + rx + '" fill="#e6fffb" stroke="#0f766e" stroke-width="1.6"/>');
    }
    var y0 = cy - (b.righe.length - 1) * ALT_RIGA / 2 + 4;
    b.righe.forEach(function(r, i){
      out.push('<text x="' + cx + '" y="' + (y0 + i * ALT_RIGA) + '" text-anchor="middle" font-size="11.5" fill="#0b3a45" ' +
               'font-family="system-ui,sans-serif" font-weight="600">' + esc(r) + '</text>');
    });
  });
  out.push('</svg>');
  return out.join('');
}
window.bsiGrafoToSvg = grafoToSvg;

// ── Lettura degli allegati ─────────────────────────────────────────────────
// Le immagini vengono ridimensionate prima dell'invio: una foto da telefono
// e' spesso 4000px e in base64 supererebbe i limiti di richiesta, oltre a
// costare molto in token. 1600px sul lato lungo bastano ampiamente per leggere
// appunti, uno spettro o una lavagna.
// 2000px sul lato lungo: 1600 bastavano per una lavagna, ma su una pagina di
// appunti a mano fitti la scrittura piccola diventava illeggibile.
var MAX_LATO_IMG = 2000;
// Il limite della richiesta e' 32 MB, ma il base64 gonfia di 4/3: un file
// grezzo da 30 MB ne produrrebbe 40 e verrebbe rifiutato dall'API. Il grezzo
// deve quindi stare sotto 24 MB; 22 lascia margine per il resto del messaggio.
var MAX_FILE_MB = 22;

// Il tetto di pagine dipende dalla finestra di contesto del modello: 600 per
// quelli da 1M (Opus 5, Sonnet 5, Fable 5.1), 100 per Haiku 4.5 che ne ha 200K.
// Applicare 100 a tutti, com'era prima, rifiutava documenti che i modelli
// grandi avrebbero gestito benissimo.
var PAGINE_PDF = { claude_fable:600, claude:600, claude_sonnet:600, gemini:300, gemini_pro:600 };
var PAGINE_PDF_DEFAULT = 100;

function limitePagine(provId){
  var p = PAGINE_PDF[provId || (typeof getSavedProvider === 'function' ? getSavedProvider() : '')];
  return p || PAGINE_PDF_DEFAULT;
}
// Cerca il provider che regge piu' pagine fra quelli capaci di N.
function _migliorePer(n){
  var best = null;
  Object.keys(PAGINE_PDF).forEach(function(k){
    if(PAGINE_PDF[k] >= n && (!best || PAGINE_PDF[k] > PAGINE_PDF[best])) best = k;
  });
  return best;
}
function provinciaAdatta(n){
  var k = _migliorePer(n);
  return k && PROVIDERS[k] ? PROVIDERS[k].name : null;
}
function provinciaMax(n){
  var k = _migliorePer(n);
  return k ? PAGINE_PDF[k] : PAGINE_PDF_DEFAULT;
}

// Conta le pagine leggendo gli oggetti /Type /Page nel PDF, senza librerie.
// E' una stima: alcuni PDF compressi (object streams) espongono meno oggetti
// in chiaro, quindi il valore puo' risultare piu' basso del reale.
function contaPaginePdf(buf){
  try{
    var txt = new TextDecoder('latin1').decode(new Uint8Array(buf));
    var m = txt.match(/\/Count\s+(\d+)/g);
    var perCount = 0;
    if(m) m.forEach(function(c){ perCount = Math.max(perCount, parseInt(c.replace(/\D/g, ''), 10) || 0); });
    var perTipo = (txt.match(/\/Type\s*\/Page[^s]/g) || []).length;
    return Math.max(perCount, perTipo) || null;
  }catch(e){ return null; }
}

function leggiAllegato(file){
  return new Promise(function(resolve, reject){
    /* 22 MB e' il tetto di cio' che si INVIA; un file puo' arrivare a 350 MB:
       il PDF si alleggerisce sulle pagine scelte, la foto si riduce, del testo
       si manda l'inizio (v347). */
    var GR = window.BSIGrandi, TETTO = GR ? GR.MAX : MAX_FILE_MB * 1048576;
    if(file.size > TETTO){
      reject(new Error('"' + file.name + '" supera ' + Math.round(TETTO / 1048576) + ' MB'));
      return;
    }
    var mime = file.type || '';
    function estratto(maxPagine){
      GR.scegli(file, file.name, { maxPagine: maxPagine, maxByte: MAX_FILE_MB * 1048576 }).then(function(r){
        if(!r){ reject(new Error('allegato annullato')); return; }
        var nome = file.name.replace(/\.pdf$/i, '') + ' (p. ' + r.da + '-' + r.a + ').pdf', rd = new FileReader();
        rd.onload = function(){ resolve({ kind:'pdf', name:nome, mime:'application/pdf', data:String(rd.result).split(',')[1], size:r.blob.size, pagine:r.a - r.da + 1 }); };
        rd.onerror = function(){ reject(new Error('non riesco a leggere "' + file.name + '"')); };
        rd.readAsDataURL(r.blob);
      }).catch(function(e){ reject(new Error('"' + file.name + '": ' + ((e && e.message) || e))); });
    }
    // testo: lo mando come testo, non come immagine
    if(/^text\/|application\/(json|xml|csv)/.test(mime) || /\.(txt|md|csv|json|xml|smi|mol|sdf)$/i.test(file.name)){
      var rt = new FileReader();
      rt.onload = function(){ resolve({ kind:'text', name:file.name, mime:mime || 'text/plain',
                                        text:String(rt.result).slice(0, 200000), size:file.size }); };
      rt.onerror = function(){ reject(new Error('non riesco a leggere "' + file.name + '"')); };
      rt.readAsText(file.size > 1048576 ? file.slice(0, 1048576) : file);
      return;
    }
    if(mime === 'application/pdf' || /\.pdf$/i.test(file.name)){
      if(GR && file.size > MAX_FILE_MB * 1048576){ estratto(limitePagine()); return; }
      var rb = new FileReader();
      rb.onload = function(){
        var pagine = contaPaginePdf(rb.result);
        var tetto = limitePagine();
        if(pagine && pagine > tetto){
          if(GR){ estratto(tetto); return; }
          // se un altro modello reggerebbe il documento, dillo invece di
          // limitarsi a rifiutarlo: spesso basta cambiare provider
          var alt = provinciaAdatta(pagine);
          reject(new Error('"' + file.name + '" ha circa ' + pagine + ' pagine, oltre il limite di ' + tetto +
            ' del modello selezionato.' +
            (alt ? ' Passa a ' + alt + ', che arriva a ' + provinciaMax(pagine) + ' pagine.'
                 : ' Allega il capitolo che ti serve, oppure dividi il file.')));
          return;
        }
        var rp = new FileReader();
        rp.onload = function(){
          resolve({ kind:'pdf', name:file.name, mime:'application/pdf',
                    data:String(rp.result).split(',')[1], size:file.size, pagine:pagine });
        };
        rp.onerror = function(){ reject(new Error('non riesco a leggere "' + file.name + '"')); };
        rp.readAsDataURL(file);
      };
      rb.onerror = function(){ reject(new Error('non riesco a leggere "' + file.name + '"')); };
      rb.readAsArrayBuffer(file);
      return;
    }
    if(/^image\//.test(mime)){
      var ri = new FileReader();
      ri.onload = function(){
        var img = new Image();
        img.onload = function(){
          try{
            var w = img.width, h = img.height, scala = Math.min(1, MAX_LATO_IMG / Math.max(w, h));
            var cv = document.createElement('canvas');
            cv.width = Math.round(w * scala); cv.height = Math.round(h * scala);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            // JPEG per le foto: molto piu' leggero del PNG a parita' di leggibilita'
            var url = cv.toDataURL('image/jpeg', 0.85);
            // Miniatura separata e minuscola per la cronologia. Salvare
            // l'immagine grande (circa 440 KB l'una) riempirebbe localStorage in
            // una decina di foto, e a quota piena OGNI scrittura successiva
            // fallisce in silenzio, compreso il salvataggio della chiave API.
            var mini = url;
            try{
              var sm = Math.min(1, 160 / Math.max(cv.width, cv.height));
              var tc = document.createElement('canvas');
              tc.width = Math.max(1, Math.round(cv.width * sm));
              tc.height = Math.max(1, Math.round(cv.height * sm));
              tc.getContext('2d').drawImage(cv, 0, 0, tc.width, tc.height);
              mini = tc.toDataURL('image/jpeg', 0.7);
            }catch(e){}
            resolve({ kind:'image', name:file.name, mime:'image/jpeg',
                      data:url.split(',')[1], anteprima:url, miniatura:mini,
                      size:file.size, dimensioni:cv.width + '×' + cv.height });
          }catch(e){
            // se il canvas fallisce (immagine enorme, memoria) uso l'originale
            resolve({ kind:'image', name:file.name, mime:mime,
                      data:String(ri.result).split(',')[1], anteprima:String(ri.result), size:file.size });
          }
        };
        img.onerror = function(){ reject(new Error('"' + file.name + '" non e\' un\'immagine leggibile')); };
        img.src = String(ri.result);
      };
      ri.onerror = function(){ reject(new Error('non riesco a leggere "' + file.name + '"')); };
      ri.readAsDataURL(file);
      return;
    }
    reject(new Error('tipo non supportato: "' + file.name + '" (usa immagini, PDF o file di testo)'));
  });
}
window.bsiLeggiAllegato = leggiAllegato;

// ── Memoria persistente ────────────────────────────────────────────────────
// Un assistente che riparte da zero ad ogni sessione non e' un agente: questi
// fatti vengono riletti e iniettati nel prompt di sistema ad ogni turno, cosi'
// Spectra sa con chi sta parlando e a che punto e' il suo studio.
var MAX_MEMORIE = 40;
function loadMemory(){
  var m = loadJSON('bsi_ai_memory', null);
  return Array.isArray(m) ? m : [];
}
function saveMemory(m){ saveJSON('bsi_ai_memory', m); }
function memoryPrompt(){
  var m = loadMemory();
  if(!m.length) return '';
  return '\n\nCOSA SAI GIA\' DI QUESTO UTENTE (da sessioni precedenti, usalo senza rinfacciarlo):\n' +
    m.map(function(x){ return '- [' + x.categoria + '] ' + x.fatto; }).join('\n');
}
window.bsiMemory = { load: loadMemory, save: saveMemory };

// Masse atomiche standard IUPAC (u). Servono per calcolare la massa molecolare
// da formula in modo esatto, invece di stimarla.
var ATOMIC_MASS = {
  H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007, O:15.999,
  F:18.998, Ne:20.180, Na:22.990, Mg:24.305, Al:26.982, Si:28.085, P:30.974,
  S:32.06, Cl:35.45, Ar:39.948, K:39.098, Ca:40.078, Sc:44.956, Ti:47.867,
  V:50.942, Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546,
  Zn:65.38, Ga:69.723, Ge:72.630, As:74.922, Se:78.971, Br:79.904, Kr:83.798,
  Rb:85.468, Sr:87.62, Y:88.906, Zr:91.224, Nb:92.906, Mo:95.95, Ag:107.87,
  Cd:112.41, In:114.82, Sn:118.71, Sb:121.76, Te:127.60, I:126.90, Xe:131.29,
  Cs:132.91, Ba:137.33, La:138.91, Ce:140.12, W:183.84, Pt:195.08, Au:196.97,
  Hg:200.59, Tl:204.38, Pb:207.2, Bi:208.98, Ra:226.03, Th:232.04, U:238.03
};

// Analizza una formula bruta con parentesi e idrati, es. "C9H8O4",
// "Ca3(PO4)2", "CuSO4.5H2O".
// Pila di mappe: ogni parentesi aperta crea un nuovo livello, alla chiusura il
// gruppo viene moltiplicato per il suo pedice e fuso nel livello sottostante.
// Gestisce anche l'annidamento, es. K4[Fe(CN)6].
function parseSegment(seg){
  var stack = [{}];
  var i = 0;
  while(i < seg.length){
    var ch = seg[i];
    if(ch === '(' || ch === '['){ stack.push({}); i++; continue; }
    if(ch === ')' || ch === ']'){
      if(stack.length < 2) return null;                 // parentesi chiusa senza apertura
      var grp = stack.pop();
      var m = seg.slice(i + 1).match(/^(\d+)/);
      var k = m ? parseInt(m[1], 10) : 1;
      var top = stack[stack.length - 1];
      for(var e in grp) top[e] = (top[e] || 0) + grp[e] * k;
      i += 1 + (m ? m[1].length : 0);
      continue;
    }
    var el = seg.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
    if(!el || !el[1] || !ATOMIC_MASS[el[1]]) return null;
    var cur = stack[stack.length - 1];
    cur[el[1]] = (cur[el[1]] || 0) + (el[2] ? parseInt(el[2], 10) : 1);
    i += el[0].length;
  }
  if(stack.length !== 1) return null;                   // parentesi non bilanciate
  return stack[0];
}

function parseFormula(f){
  var counts = {};
  var segments = String(f).split(/[.·]/);   // idrati: le parti si sommano
  for(var s = 0; s < segments.length; s++){
    var seg = segments[s].trim();
    if(!seg) continue;
    var lead = seg.match(/^(\d+)/);          // es. "5H2O" -> 5 unita'
    var segMult = 1;
    if(lead){ segMult = parseInt(lead[1], 10); seg = seg.slice(lead[1].length); }
    var part = parseSegment(seg);
    if(!part) return null;
    for(var e in part) counts[e] = (counts[e] || 0) + part[e] * segMult;
  }
  return Object.keys(counts).length ? counts : null;
}

var PHYS_CONST = {
  'costante di avogadro': { v: '6.02214076e23', u: 'mol⁻¹', note: 'esatta per definizione (SI 2019)' },
  'costante di planck':   { v: '6.62607015e-34', u: 'J·s', note: 'esatta per definizione' },
  'costante di boltzmann':{ v: '1.380649e-23', u: 'J/K', note: 'esatta per definizione' },
  'costante dei gas':     { v: '8.314462618', u: 'J/(mol·K)', note: 'R = N_A · k_B' },
  'carica elementare':    { v: '1.602176634e-19', u: 'C', note: 'esatta per definizione' },
  'velocita della luce':  { v: '299792458', u: 'm/s', note: 'esatta per definizione' },
  'costante di faraday':  { v: '96485.332', u: 'C/mol', note: 'F = N_A · e' },
  'massa elettrone':      { v: '9.1093837015e-31', u: 'kg', note: '' },
  'massa protone':        { v: '1.67262192369e-27', u: 'kg', note: '' },
  'costante di rydberg':  { v: '1.0973731568160e7', u: 'm⁻¹', note: '' },
  'zero assoluto':        { v: '-273.15', u: '°C', note: '0 K' },
  'volume molare gas':    { v: '22.414', u: 'L/mol', note: 'a 0 °C e 1 atm' }
};

/* I SIMBOLI, che sono il modo in cui una costante si scrive davvero su un
   foglio. Senza, "quanto vale R?" finiva nella ricerca per sottostringa e
   restituiva Avogadro — perche' "avogadro" contiene una "r". Un numero
   sbagliato dato con sicurezza, cioe' il guasto peggiore in un'app che si
   usa per studiare. */
var PHYS_SIMBOLI = {
  'na': 'costante di avogadro', 'n_a': 'costante di avogadro', 'l': 'costante di avogadro',
  'h': 'costante di planck', 'ħ': 'costante di planck',
  'k': 'costante di boltzmann', 'kb': 'costante di boltzmann', 'k_b': 'costante di boltzmann',
  'r': 'costante dei gas',
  'e': 'carica elementare',
  'c': 'velocita della luce',
  'f': 'costante di faraday',
  'me': 'massa elettrone', 'm_e': 'massa elettrone',
  'mp': 'massa protone', 'm_p': 'massa protone',
  'rh': 'costante di rydberg', 'r_h': 'costante di rydberg', 'r∞': 'costante di rydberg',
  'vm': 'volume molare gas', 'v_m': 'volume molare gas'
};

// Fattori verso un'unita' di riferimento per ciascuna famiglia.
var UNIT_FAMILIES = {
  energia:     { ref:'J',   u:{ 'J':1, 'kJ':1e3, 'cal':4.184, 'kcal':4184, 'eV':1.602176634e-19,
                                'kJ/mol':1/6.02214076e20, 'kcal/mol':4184/6.02214076e23, 'cm-1':1.98644586e-23 } },
  lunghezza:   { ref:'m',   u:{ 'm':1, 'cm':1e-2, 'mm':1e-3, 'um':1e-6, 'nm':1e-9, 'pm':1e-12, 'A':1e-10 } },
  massa:       { ref:'g',   u:{ 'g':1, 'kg':1e3, 'mg':1e-3, 'ug':1e-6, 'u':1.66053906660e-24 } },
  pressione:   { ref:'Pa',  u:{ 'Pa':1, 'kPa':1e3, 'bar':1e5, 'atm':101325, 'mmHg':133.322, 'torr':133.322, 'psi':6894.76 } },
  volume:      { ref:'L',   u:{ 'L':1, 'mL':1e-3, 'uL':1e-6, 'm3':1e3, 'cm3':1e-3 } },
  temperatura: { ref:'K',   u:{ 'K':1, 'C':1, 'F':1 } }   // gestita a parte (offset)
};

// ── Aritmetica razionale esatta ────────────────────────────────────────────
// Il bilanciamento si risolve con l'eliminazione di Gauss; farla in virgola
// mobile produce coefficienti tipo 2.0000000000000004 e falsi "non bilanciabile".
// Con le frazioni il risultato e' esatto o non e' niente.
function _gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = b; b = a % b; a = t; } return a || 1; }
function _fr(n, d){
  d = (d === undefined) ? 1 : d;
  if(d < 0){ n = -n; d = -d; }
  var g = _gcd(n, d);
  return [n / g, d / g];
}
function _frAdd(a, b){ return _fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
function _frMul(a, b){ return _fr(a[0] * b[0], a[1] * b[1]); }
function _frSub(a, b){ return _frAdd(a, [-b[0], b[1]]); }
function _frDiv(a, b){ return _fr(a[0] * b[1], a[1] * b[0]); }
function _frZero(a){ return a[0] === 0; }

// Risolve A·x = 0 restituendo il vettore di interi positivi piu' piccolo.
function _nullSpaceIntegers(rows, ncols){
  var M = rows.map(function(r){ return r.map(function(v){ return _fr(v, 1); }); });
  var pivots = [], r = 0, c;
  for(c = 0; c < ncols && r < M.length; c++){
    var p = -1;
    for(var i = r; i < M.length; i++) if(!_frZero(M[i][c])){ p = i; break; }
    if(p < 0) continue;
    var tmp = M[r]; M[r] = M[p]; M[p] = tmp;
    var pv = M[r][c];
    for(var j = 0; j < ncols; j++) M[r][j] = _frDiv(M[r][j], pv);
    for(var k = 0; k < M.length; k++){
      if(k === r || _frZero(M[k][c])) continue;
      var f = M[k][c];
      for(var j2 = 0; j2 < ncols; j2++) M[k][j2] = _frSub(M[k][j2], _frMul(f, M[r][j2]));
    }
    pivots.push(c); r++;
  }
  var free = [];
  for(c = 0; c < ncols; c++) if(pivots.indexOf(c) < 0) free.push(c);
  // Una sola variabile libera = soluzione unica a meno di un fattore di scala.
  // Zero variabili libere significa che l'unica soluzione e' quella nulla.
  if(free.length !== 1) return null;
  var x = new Array(ncols);
  for(c = 0; c < ncols; c++) x[c] = _fr(0, 1);
  x[free[0]] = _fr(1, 1);
  for(var pi = 0; pi < pivots.length; pi++){
    var pc = pivots[pi];
    var acc = _fr(0, 1);
    for(var cc = 0; cc < ncols; cc++){
      if(cc === pc) continue;
      acc = _frAdd(acc, _frMul(M[pi][cc], x[cc]));
    }
    x[pc] = [-acc[0], acc[1]];
  }
  var lcm = 1;
  for(c = 0; c < ncols; c++) lcm = lcm / _gcd(lcm, x[c][1]) * x[c][1];
  var ints = x.map(function(v){ return v[0] * (lcm / v[1]); });
  var g = 0;
  for(c = 0; c < ncols; c++) g = _gcd(g, ints[c]);
  if(g) ints = ints.map(function(v){ return v / g; });
  if(ints.some(function(v){ return v < 0; })) ints = ints.map(function(v){ return -v; });
  if(ints.some(function(v){ return v <= 0; })) return null;
  return ints;
}

// ═══════════════════════════════════════════════════════════════════════════
// MOTORE DI CALCOLO
// Non si puo' prevedere uno strumento per ogni problema di chimica fisica o di
// matematica: serve un valutatore generale. NON uso eval(): il modello legge
// dati esterni (PubChem, PubMed) e un'iniezione in quei contenuti potrebbe
// far eseguire codice arbitrario nella pagina, dove vive anche la chiave API.
// Questo e' un parser a discesa ricorsiva con un insieme chiuso di funzioni:
// puo' solo fare matematica, non puo' toccare nulla del resto.
// ═══════════════════════════════════════════════════════════════════════════
var MATH_FN = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
  ln: Math.log, log: function(x){ return Math.log10(x); },
  log10: Math.log10, log2: Math.log2,
  floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign,
  min: Math.min, max: Math.max, pow: Math.pow,
  fact: function(n){ if(n < 0 || n !== Math.floor(n)) return NaN; var r = 1; for(var i = 2; i <= n; i++) r *= i; return r; }
};
var MATH_CONST = {
  pi: Math.PI, PI: Math.PI, e: Math.E,
  R: 8.314462618, NA: 6.02214076e23, kB: 1.380649e-23, h: 6.62607015e-34,
  c: 299792458, F: 96485.332, me: 9.1093837015e-31, qe: 1.602176634e-19
};

function mathEval(expr, vars){
  vars = vars || {};
  var s = String(expr), i = 0;

  function ws(){ while(i < s.length && /\s/.test(s[i])) i++; }
  function fail(m){ throw new Error(m + ' (posizione ' + i + ')'); }

  function parseExpr(){
    var v = parseTerm();
    for(;;){
      ws();
      if(s[i] === '+'){ i++; v += parseTerm(); }
      else if(s[i] === '-'){ i++; v -= parseTerm(); }
      else return v;
    }
  }
  function parseTerm(){
    var v = parseUnary();
    for(;;){
      ws();
      if(s[i] === '*'){ i++; v *= parseUnary(); }
      else if(s[i] === '/'){ i++; v /= parseUnary(); }
      else if(s[i] === '%'){ i++; v %= parseUnary(); }
      // moltiplicazione implicita: 2pi, 3(x+1), 2sin(x)
      else if(/[A-Za-z(]/.test(s[i] || '')) v *= parseUnary();
      else return v;
    }
  }
  function parseUnary(){
    ws();
    if(s[i] === '-'){ i++; return -parseUnary(); }
    if(s[i] === '+'){ i++; return parseUnary(); }
    return parsePower();
  }
  function parsePower(){
    var base = parseAtom();
    ws();
    if(s[i] === '^' || (s[i] === '*' && s[i + 1] === '*')){
      i += (s[i] === '^') ? 1 : 2;
      return Math.pow(base, parseUnary());   // associativo a destra
    }
    return base;
  }
  function parseAtom(){
    ws();
    if(s[i] === '('){
      i++; var v = parseExpr(); ws();
      if(s[i] !== ')') fail('manca una parentesi chiusa');
      i++; return v;
    }
    // numero, con notazione scientifica
    var m = /^\d+(\.\d+)?([eE][+-]?\d+)?|^\.\d+([eE][+-]?\d+)?/.exec(s.slice(i));
    if(m){ i += m[0].length; return parseFloat(m[0]); }
    // identificatore: funzione, costante o variabile
    var id = /^[A-Za-z_][A-Za-z_0-9]*/.exec(s.slice(i));
    if(id){
      var name = id[0];
      i += name.length; ws();
      if(s[i] === '('){
        if(!Object.prototype.hasOwnProperty.call(MATH_FN, name)) fail('funzione sconosciuta: ' + name);
        i++;
        var args = [];
        ws();
        if(s[i] !== ')'){
          for(;;){ args.push(parseExpr()); ws(); if(s[i] === ','){ i++; continue; } break; }
        }
        if(s[i] !== ')') fail('manca una parentesi chiusa in ' + name + '()');
        i++;
        return MATH_FN[name].apply(null, args);
      }
      if(Object.prototype.hasOwnProperty.call(vars, name)) return Number(vars[name]);
      if(Object.prototype.hasOwnProperty.call(MATH_CONST, name)) return MATH_CONST[name];
      fail('simbolo sconosciuto: ' + name);
    }
    fail('espressione non valida');
  }

  var out = parseExpr();
  ws();
  if(i < s.length) fail('carattere inatteso: "' + s[i] + '"');
  return out;
}

// Cerca uno zero di f(x) nell'intervallo dato: prima campiona per trovare un
// cambio di segno, poi bisezione (robusta, non diverge come Newton).
function findRoots(fn, lo, hi, want){
  var roots = [], N = 2000, prev = null, prevX = lo;
  for(var k = 0; k <= N; k++){
    var x = lo + (hi - lo) * k / N, y;
    try{ y = fn(x); }catch(e){ y = NaN; }
    if(!isFinite(y)){ prev = null; prevX = x; continue; }
    if(Math.abs(y) < 1e-12){
      if(!roots.some(function(r){ return Math.abs(r - x) < (hi - lo) * 1e-6; })) roots.push(x);
    } else if(prev !== null && prev * y < 0){
      var a = prevX, b = x, fa = prev;
      for(var it = 0; it < 200; it++){
        var mid = (a + b) / 2, fm = fn(mid);
        if(fa * fm <= 0) b = mid; else { a = mid; fa = fm; }
      }
      var r0 = (a + b) / 2;
      if(!roots.some(function(r){ return Math.abs(r - r0) < (hi - lo) * 1e-6; })) roots.push(r0);
    }
    prev = y; prevX = x;
    if(want && roots.length >= want) break;
  }
  return roots;
}

TOOLS.push(
  {
    name: 'calcola',
    description: "Valuta un'espressione matematica qualsiasi con precisione numerica. Supporta + - * / ^ , parentesi, notazione scientifica (1.5e-3), funzioni (sin cos tan asin acos atan sinh cosh tanh exp ln log log10 log2 sqrt cbrt abs min max pow fact floor ceil round sign) e costanti (pi, e, R, NA, kB, h, c, F, me, qe). Puoi definire variabili. USA SEMPRE questo strumento per qualunque calcolo numerico, anche semplice: e' esatto, la tua stima no.",
    parameters: {
      type: 'object',
      properties: {
        espressione: { type: 'string', description: 'Es. "(-1.2e3)/(8.314*298)" oppure "exp(-Ea/(R*T))".' },
        variabili: { type: 'object', description: 'Valori delle variabili usate, es. {"Ea": 50000, "T": 298}.' }
      },
      required: ['espressione']
    },
    execute: function(a){
      try{
        var v = mathEval(a.espressione, a.variabili || {});
        if(!isFinite(v)) return { ok:false, error:'risultato non finito (divisione per zero o dominio non valido)', espressione:a.espressione };
        return { ok:true, espressione:a.espressione, variabili:a.variabili || {}, risultato:v,
                 notazione_scientifica: (Math.abs(v) !== 0 && (Math.abs(v) < 1e-3 || Math.abs(v) >= 1e6)) ? v.toExponential(6) : null };
      }catch(e){ return { ok:false, error:e.message, espressione:a.espressione }; }
    }
  },
  {
    name: 'risolvi_equazione',
    description: "Risolve numericamente un'equazione in una incognita, anche non lineare (polinomi di grado qualsiasi, equazioni trascendenti, equilibri chimici). Scrivi l'equazione come espressione da azzerare, oppure con '='.",
    parameters: {
      type: 'object',
      properties: {
        equazione: { type: 'string', description: 'Es. "x^2 - 5*x + 6" oppure "x^2 = 5*x - 6". Incognita di default: x.' },
        incognita: { type: 'string', description: 'Nome dell\'incognita (default "x").' },
        min: { type: 'number', description: 'Estremo inferiore di ricerca (default -1000).' },
        max: { type: 'number', description: 'Estremo superiore (default 1000).' },
        variabili: { type: 'object', description: 'Eventuali altri parametri noti.' }
      },
      required: ['equazione']
    },
    execute: function(a){
      var v = (a && a.incognita) || 'x';
      var eq = String(a.equazione || '');
      var parts = eq.split('=');
      var expr = parts.length === 2 ? '(' + parts[0] + ') - (' + parts[1] + ')' : eq;
      var lo = (a.min !== undefined) ? a.min : -1000, hi = (a.max !== undefined) ? a.max : 1000;
      var base = a.variabili || {};
      var f = function(x){ var vars = {}; for(var k in base) vars[k] = base[k]; vars[v] = x; return mathEval(expr, vars); };
      try{ f((lo + hi) / 2); }catch(e){ return { ok:false, error:e.message }; }
      var roots = findRoots(f, lo, hi);
      if(!roots.length) return { ok:true, soluzioni:[], nota:'nessuna soluzione reale trovata fra ' + lo + ' e ' + hi + ': prova ad allargare l\'intervallo' };
      return { ok:true, incognita:v, equazione:eq, intervallo:[lo, hi],
               soluzioni: roots.map(function(r){ return +r.toPrecision(10); }),
               verifica: roots.map(function(r){ return { x:+r.toPrecision(10), residuo:+Math.abs(f(r)).toExponential(2) }; }) };
    }
  },
  {
    name: 'analisi_dati',
    description: 'Statistica descrittiva e regressione lineare su una serie di dati: media, deviazione standard, retta dei minimi quadrati con R². Utile per cinetica (ln[A] vs t), Beer-Lambert, tarature.',
    parameters: {
      type: 'object',
      properties: {
        x: { type: 'array', items: { type: 'number' }, description: 'Valori della variabile indipendente (per la regressione).' },
        y: { type: 'array', items: { type: 'number' }, description: 'Valori della variabile dipendente. Se ometti x, calcolo solo la statistica di y.' }
      },
      required: ['y']
    },
    execute: function(a){
      var y = (a && a.y || []).map(Number).filter(isFinite);
      if(y.length < 2) return { ok:false, error:'servono almeno 2 valori' };
      var n = y.length, sum = y.reduce(function(p, q){ return p + q; }, 0), mean = sum / n;
      var varc = y.reduce(function(p, q){ return p + (q - mean) * (q - mean); }, 0) / (n - 1);
      var out = { ok:true, n:n, media:+mean.toPrecision(8), deviazione_standard:+Math.sqrt(varc).toPrecision(8),
                  minimo:Math.min.apply(null, y), massimo:Math.max.apply(null, y), somma:+sum.toPrecision(8) };
      var x = a.x && a.x.map(Number);
      if(x && x.length === n){
        var mx = x.reduce(function(p, q){ return p + q; }, 0) / n;
        var sxy = 0, sxx = 0, syy = 0;
        for(var i = 0; i < n; i++){ sxy += (x[i] - mx) * (y[i] - mean); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - mean) * (y[i] - mean); }
        if(sxx === 0) return out;
        var m = sxy / sxx, q0 = mean - m * mx, r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
        out.regressione = { pendenza:+m.toPrecision(8), intercetta:+q0.toPrecision(8), R2:+r2.toPrecision(6),
                            equazione:'y = ' + m.toPrecision(6) + '·x + ' + q0.toPrecision(6) };
      }
      return out;
    }
  },
  {
    name: 'spettroscopia',
    description: "Interpretazione spettroscopica: gradi di insaturazione (DBE) da formula, pattern isotopico in massa (Cl, Br, S, C-13), tabelle di assorbimento IR, spostamenti chimici NMR ¹H e ¹³C tipici, e regole di Woodward-Fieser per UV-Vis. E' il cuore di BioSpecInfo: usalo ogni volta che si parla di spettri.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"dbe", "isotopi_ms", "ir", "nmr", "uv_woodward".' },
        formula: { type: 'string', description: 'Formula bruta, per dbe e isotopi_ms. Es. "C7H7ClO".' },
        gruppo: { type: 'string', description: 'Gruppo funzionale o tipo di protone/carbonio da cercare nelle tabelle IR/NMR.' },
        nucleo: { type: 'string', description: 'Per nmr: "1H" oppure "13C" (default 1H).' },
        base: { type: 'string', description: 'Per uv_woodward: "diene_aciclico", "diene_eteroanulare", "diene_omoanulare", "enone".' },
        sostituenti: { type: 'number', description: 'Per uv_woodward: numero di sostituenti alchilici.' },
        doppi_legami_coniugati: { type: 'number', description: 'Per uv_woodward: doppi legami che estendono la coniugazione.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {}; var c = String(a.calcolo || '').toLowerCase();
      if(c === 'dbe'){
        var cnt = parseFormula(a.formula || '');
        if(!cnt) return { ok:false, error:'formula non interpretabile: ' + a.formula };
        var C = cnt.C || 0, H = cnt.H || 0, N = cnt.N || 0;
        var X = (cnt.F || 0) + (cnt.Cl || 0) + (cnt.Br || 0) + (cnt.I || 0);
        var dbe = (2 * C + 2 + N - H - X) / 2;
        return { ok:true, formula:a.formula, DBE:dbe,
                 formula_usata:'DBE = (2C + 2 + N − H − alogeni)/2',
                 conteggi:{ C:C, H:H, N:N, alogeni:X, O:(cnt.O || 0), S:(cnt.S || 0) },
                 interpretazione: dbe < 0 ? 'valore negativo: la formula non e\' valida'
                   : dbe === 0 ? 'nessun anello ne\' insaturazione: composto saturo aciclico'
                   : dbe >= 4 ? dbe + ' insaturazioni: compatibile con un anello aromatico (4 DBE) piu\' altre insaturazioni'
                   : dbe + ' insaturazioni: anelli e/o doppi legami (un triplo legame ne vale 2)',
                 nota:'ossigeno e zolfo non entrano nel conteggio' };
      }
      if(c === 'isotopi_ms'){
        var m = parseFormula(a.formula || '');
        if(!m) return { ok:false, error:'formula non interpretabile: ' + a.formula };
        var nCl = m.Cl || 0, nBr = m.Br || 0, nC = m.C || 0, nS = m.S || 0;
        var pattern = [{ picco:'M', intensita:100 }];
        var note = [];
        if(nCl === 1){ pattern.push({ picco:'M+2', intensita:32.0 }); note.push('1 Cl: M:M+2 ≈ 3:1'); }
        else if(nCl === 2){ pattern.push({ picco:'M+2', intensita:65.0 }, { picco:'M+4', intensita:10.6 }); note.push('2 Cl: M:M+2:M+4 ≈ 9:6:1'); }
        else if(nCl === 3){ pattern.push({ picco:'M+2', intensita:98 }, { picco:'M+4', intensita:32 }, { picco:'M+6', intensita:3.5 }); note.push('3 Cl: 27:27:9:1'); }
        if(nBr === 1){ pattern.push({ picco:'M+2', intensita:97.3 }); note.push('1 Br: M:M+2 ≈ 1:1 (firma inconfondibile)'); }
        else if(nBr === 2){ pattern.push({ picco:'M+2', intensita:195 }, { picco:'M+4', intensita:95 }); note.push('2 Br: 1:2:1'); }
        if(nS) note.push(nS + ' S: contributo M+2 di circa ' + (4.4 * nS).toFixed(1) + '%');
        if(nC) note.push(nC + ' C: picco M+1 di circa ' + (1.1 * nC).toFixed(1) + '% per il ¹³C');
        if(nC) pattern.push({ picco:'M+1', intensita:+(1.1 * nC).toFixed(1) });
        return { ok:true, formula:a.formula, pattern_isotopico:pattern, note:note,
                 alogeni:{ Cl:nCl, Br:nBr }, nota_generale:'intensita\' relative con M = 100' };
      }
      if(c === 'ir'){
        var IR = [
          { gruppo:'O–H alcol (legato)', range:'3200–3600', forma:'larga, intensa' },
          { gruppo:'O–H acido carbossilico', range:'2500–3300', forma:'molto larga' },
          { gruppo:'N–H ammina/ammide', range:'3300–3500', forma:'media; 2 bande se primaria' },
          { gruppo:'C–H alchino terminale', range:'3300', forma:'stretta, intensa' },
          { gruppo:'C–H aromatico/vinilico', range:'3000–3100', forma:'media' },
          { gruppo:'C–H alifatico', range:'2850–3000', forma:'intensa' },
          { gruppo:'C≡N nitrile', range:'2220–2260', forma:'stretta, media' },
          { gruppo:'C≡C alchino', range:'2100–2260', forma:'debole' },
          { gruppo:'C=O aldeide', range:'1720–1740', forma:'intensa (+ 2 bande C–H a 2720 e 2820)' },
          { gruppo:'C=O chetone', range:'1705–1725', forma:'intensa' },
          { gruppo:'C=O acido carbossilico', range:'1700–1725', forma:'intensa' },
          { gruppo:'C=O estere', range:'1735–1750', forma:'intensa' },
          { gruppo:'C=O ammide', range:'1630–1690', forma:'intensa' },
          { gruppo:'C=O anidride', range:'1750 e 1820', forma:'due bande' },
          { gruppo:'C=C alchene', range:'1620–1680', forma:'variabile' },
          { gruppo:'C=C aromatico', range:'1450–1600', forma:'media, piu\' bande' },
          { gruppo:'N–O nitro', range:'1350 e 1550', forma:'due bande intense' },
          { gruppo:'C–O alcol/etere/estere', range:'1000–1300', forma:'intensa' }
        ];
        var q = (a.gruppo || '').toLowerCase();
        var sel = q ? IR.filter(function(x){ return x.gruppo.toLowerCase().indexOf(q) >= 0; }) : IR;
        return { ok:true, unita:'cm⁻¹', bande: sel.length ? sel : IR,
                 nota: sel.length ? undefined : 'nessuna corrispondenza per "' + a.gruppo + '": restituita la tabella completa' };
      }
      if(c === 'nmr'){
        var H1 = [
          { tipo:'TMS (riferimento)', shift:'0' }, { tipo:'CH₃ alifatico', shift:'0.9' },
          { tipo:'CH₂ alifatico', shift:'1.3' }, { tipo:'CH alifatico', shift:'1.5' },
          { tipo:'CH₃ vicino a C=O', shift:'2.1–2.6' }, { tipo:'CH vicino ad aromatico (benzilico)', shift:'2.3–2.7' },
          { tipo:'CH₃ vicino a N', shift:'2.2–2.9' }, { tipo:'CH vicino a O (etere/alcol)', shift:'3.3–4.0' },
          { tipo:'CH₂ di estere (O–CH₂)', shift:'4.1–4.3' }, { tipo:'O–H alcol', shift:'1–5 (variabile, scambiabile)' },
          { tipo:'alchene (=CH)', shift:'4.5–6.5' }, { tipo:'aromatico', shift:'6.5–8.0' },
          { tipo:'aldeide (CHO)', shift:'9.5–10.1' }, { tipo:'acido carbossilico (COOH)', shift:'10–13' }
        ];
        var C13 = [
          { tipo:'CH₃/CH₂/CH alifatici', shift:'0–50' }, { tipo:'C vicino a N', shift:'30–65' },
          { tipo:'C vicino a O (alcol/etere)', shift:'50–90' }, { tipo:'alchino', shift:'65–90' },
          { tipo:'alchene', shift:'100–150' }, { tipo:'aromatico', shift:'110–160' },
          { tipo:'nitrile', shift:'115–125' }, { tipo:'estere/ammide (C=O)', shift:'160–185' },
          { tipo:'acido carbossilico (C=O)', shift:'165–185' }, { tipo:'aldeide/chetone (C=O)', shift:'190–220' }
        ];
        var nuc = (a.nucleo || '1H').toUpperCase().replace('-', '');
        var tab = nuc.indexOf('13') >= 0 ? C13 : H1;
        var q2 = (a.gruppo || '').toLowerCase();
        var sel2 = q2 ? tab.filter(function(x){ return x.tipo.toLowerCase().indexOf(q2) >= 0; }) : tab;
        return { ok:true, nucleo: nuc.indexOf('13') >= 0 ? '¹³C' : '¹H', unita:'ppm (δ)',
                 riferimento:'TMS = 0 ppm', valori: sel2.length ? sel2 : tab,
                 regola_molteplicita:'n idrogeni sul carbonio adiacente danno n+1 picchi (regola n+1)' };
      }
      if(c === 'uv_woodward'){
        var basi = { diene_aciclico:217, diene_eteroanulare:214, diene_omoanulare:253, enone:215 };
        var b = basi[String(a.base || '').toLowerCase()];
        if(b === undefined) return { ok:false, error:'base non riconosciuta', disponibili:Object.keys(basi) };
        var lam = b, dett = ['base ' + a.base + ': ' + b + ' nm'];
        if(a.sostituenti){ lam += 5 * a.sostituenti; dett.push('+5 nm × ' + a.sostituenti + ' sostituenti alchilici = +' + (5 * a.sostituenti)); }
        if(a.doppi_legami_coniugati){ lam += 30 * a.doppi_legami_coniugati; dett.push('+30 nm × ' + a.doppi_legami_coniugati + ' doppi legami coniugati = +' + (30 * a.doppi_legami_coniugati)); }
        return { ok:true, lambda_max_stimata_nm:lam, dettaglio:dett,
                 nota:'regole di Woodward-Fieser: stima empirica, non un calcolo quantistico' };
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['dbe','isotopi_ms','ir','nmr','uv_woodward'] };
    }
  },
  {
    name: 'biochimica',
    description: "Biochimica quantitativa: cinetica enzimatica di Michaelis-Menten (v, Km, Vmax, Lineweaver-Burk, inibizione competitiva/non competitiva), massa e punto isoelettrico di un peptide dalla sequenza, e resa energetica delle vie metaboliche.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"michaelis_menten", "peptide", "resa_atp".' },
        Vmax: { type: 'number', description: 'Velocita\' massima.' },
        Km: { type: 'number', description: 'Costante di Michaelis.' },
        S: { type: 'number', description: 'Concentrazione di substrato.' },
        I: { type: 'number', description: 'Concentrazione di inibitore.' },
        Ki: { type: 'number', description: 'Costante di inibizione.' },
        tipo_inibizione: { type: 'string', description: '"competitiva", "non_competitiva", "incompetitiva".' },
        sequenza: { type: 'string', description: 'Sequenza peptidica a lettera singola, es. "MAKVIL".' },
        via: { type: 'string', description: 'Per resa_atp: "glicolisi", "krebs", "beta_ossidazione", "completa".' },
        n_carboni: { type: 'number', description: 'Per beta_ossidazione: numero di carboni dell\'acido grasso.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {}; var c = String(a.calcolo || '').toLowerCase();
      if(c === 'michaelis_menten'){
        if(a.Vmax === undefined || a.Km === undefined) return { ok:false, error:'servono Vmax e Km' };
        var Km = a.Km, Vmax = a.Vmax, out = { ok:true, Vmax:Vmax, Km:Km, equazione:'v = Vmax·[S]/(Km + [S])' };
        if(a.I !== undefined && a.Ki !== undefined){
          var alpha = 1 + a.I / a.Ki, ti = String(a.tipo_inibizione || 'competitiva').toLowerCase();
          if(ti === 'competitiva'){ Km = a.Km * alpha; out.effetto = 'Km apparente aumenta (×' + alpha.toFixed(3) + '), Vmax invariata'; }
          else if(ti === 'non_competitiva'){ Vmax = a.Vmax / alpha; out.effetto = 'Vmax diminuisce (÷' + alpha.toFixed(3) + '), Km invariata'; }
          else { Km = a.Km / alpha; Vmax = a.Vmax / alpha; out.effetto = 'Km e Vmax diminuiscono entrambe (÷' + alpha.toFixed(3) + ')'; }
          out.inibizione = ti; out.alpha = +alpha.toFixed(4);
          out.Km_apparente = +Km.toPrecision(6); out.Vmax_apparente = +Vmax.toPrecision(6);
        }
        if(a.S !== undefined){
          var v = Vmax * a.S / (Km + a.S);
          out.S = a.S; out.v = +v.toPrecision(6);
          out.percento_di_Vmax = +(100 * v / a.Vmax).toPrecision(4);
          out.nota_S_vs_Km = a.S < Km / 10 ? 'S ≪ Km: regime di primo ordine, v ≈ (Vmax/Km)·S'
                            : a.S > 10 * Km ? 'S ≫ Km: enzima saturo, regime di ordine zero'
                            : 'S confrontabile con Km: regione di transizione';
        }
        out.efficienza_catalitica = 'kcat/Km si ottiene dividendo Vmax per [E]totale e poi per Km';
        out.lineweaver_burk = '1/v = (Km/Vmax)·(1/[S]) + 1/Vmax — intercetta 1/Vmax, pendenza Km/Vmax';
        return out;
      }
      if(c === 'peptide'){
        var seq = String(a.sequenza || '').toUpperCase().replace(/[^A-Z]/g, '');
        if(!seq) return { ok:false, error:'sequenza mancante' };
        // massa media dei residui (Da) e pKa dei gruppi ionizzabili
        var RES = { A:71.08, R:156.19, N:114.10, D:115.09, C:103.14, E:129.12, Q:128.13, G:57.05,
                    H:137.14, I:113.16, L:113.16, K:128.17, M:131.19, F:147.18, P:97.12, S:87.08,
                    T:101.10, W:186.21, Y:163.18, V:99.13 };
        var mass = 18.015, bad = [];
        for(var i = 0; i < seq.length; i++){
          if(RES[seq[i]] === undefined) bad.push(seq[i]);
          else mass += RES[seq[i]];
        }
        if(bad.length) return { ok:false, error:'lettere non valide nella sequenza: ' + bad.join(', ') };
        // pI per bisezione sulla carica netta
        var pKaC = 3.65, pKaN = 8.2;
        var SIDE = { D:[3.9,-1], E:[4.07,-1], C:[8.18,-1], Y:[10.46,-1], H:[6.04,1], K:[10.54,1], R:[12.48,1] };
        function carica(pH){
          var q = 1 / (1 + Math.pow(10, pH - pKaN)) - 1 / (1 + Math.pow(10, pKaC - pH));
          for(var j = 0; j < seq.length; j++){
            var s = SIDE[seq[j]];
            if(!s) continue;
            if(s[1] > 0) q += 1 / (1 + Math.pow(10, pH - s[0]));
            else q -= 1 / (1 + Math.pow(10, s[0] - pH));
          }
          return q;
        }
        var lo = 0, hi = 14;
        for(var it = 0; it < 100; it++){ var mid = (lo + hi) / 2; if(carica(mid) > 0) lo = mid; else hi = mid; }
        var pI = (lo + hi) / 2;
        var comp = {};
        for(var k2 = 0; k2 < seq.length; k2++) comp[seq[k2]] = (comp[seq[k2]] || 0) + 1;
        return { ok:true, sequenza:seq, lunghezza:seq.length,
                 massa_media_Da:+mass.toFixed(2), pI:+pI.toFixed(2),
                 carica_a_pH7:+carica(7).toFixed(2),
                 composizione:comp,
                 nota:'massa media (non monoisotopica); pI calcolato per bisezione sulla carica netta' };
      }
      if(c === 'resa_atp'){
        var v2 = String(a.via || 'completa').toLowerCase();
        var vie = {
          glicolisi:{ ATP_netti:2, NADH:2, resa_totale_con_ossigeno:'circa 7 ATP (2 diretti + 2 NADH citosolici)',
                      nota:'glucosio -> 2 piruvato; 2 ATP consumati e 4 prodotti' },
          krebs:{ per_giro:{ ATP_GTP:1, NADH:3, FADH2:1 }, per_glucosio:{ giri:2, ATP_GTP:2, NADH:6, FADH2:2 },
                  nota:'il ciclo parte da acetil-CoA: 2 giri per glucosio' },
          beta_ossidazione:{ nota:'ogni ciclo accorcia di 2 carboni e produce 1 FADH₂, 1 NADH e 1 acetil-CoA' },
          completa:{ ossidazione_glucosio:'circa 30-32 ATP',
                     dettaglio:'glicolisi 2 ATP + 2 NADH; decarbossilazione 2 NADH; Krebs 2 GTP + 6 NADH + 2 FADH₂',
                     stechiometria:'1 NADH ≈ 2.5 ATP, 1 FADH₂ ≈ 1.5 ATP (rapporti P/O moderni)',
                     nota:'il vecchio valore di 36-38 ATP usava rapporti P/O interi, oggi superati' }
        };
        var r2 = vie[v2];
        if(!r2) return { ok:false, error:'via non riconosciuta', disponibili:Object.keys(vie) };
        var res = { ok:true, via:v2 };
        for(var kk in r2) res[kk] = r2[kk];
        if(v2 === 'beta_ossidazione' && a.n_carboni){
          var n = +a.n_carboni;
          if(n !== Math.floor(n) || n < 4) return { ok:false, error:'numero di carboni non valido: serve un intero da 4 in su' };
          /* catena dispari: l'ultimo taglio lascia propionil-CoA (3 C) → succinil-CoA: −1 ATP, poi GTP + FADH2 + NADH fino a ossalacetato = +5 */
          var disp = n % 2 === 1, cicli = disp ? (n - 3) / 2 : n / 2 - 1, ac = disp ? cicli : n / 2;
          res.cicli = cicli; res.acetil_CoA = ac; if(disp) res.propionil_CoA = 1;
          res.FADH2 = cicli; res.NADH = cicli;
          res.ATP_stimati = +(cicli * 4 + ac * 10 - 2 + (disp ? 4 : 0)).toFixed(1);
          res.dettaglio_calcolo = cicli + ' cicli × (1.5 + 2.5) + ' + ac + ' acetil-CoA × 10' + (disp ? ' + 4 dal propionil-CoA (via succinil-CoA fino a ossalacetato)' : '') + ' − 2 di attivazione';
        }
        return res;
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['michaelis_menten','peptide','resa_atp'] };
    }
  },
  {
    name: 'farmacocinetica',
    description: "Farmacocinetica: volume di distribuzione, clearance, emivita, dose di carico e di mantenimento, accumulo allo stato stazionario, biodisponibilita' e concentrazione nel tempo.",
    parameters: {
      type: 'object',
      properties: {
        dose_mg: { type: 'number', description: 'Dose somministrata in mg.' },
        Vd_L: { type: 'number', description: 'Volume di distribuzione in L.' },
        CL_L_h: { type: 'number', description: 'Clearance in L/h.' },
        t_mezza_h: { type: 'number', description: 'Emivita in ore.' },
        C0_mg_L: { type: 'number', description: 'Concentrazione iniziale in mg/L.' },
        C_target_mg_L: { type: 'number', description: 'Concentrazione bersaglio in mg/L.' },
        intervallo_h: { type: 'number', description: 'Intervallo fra le dosi in ore.' },
        F: { type: 'number', description: 'Biodisponibilita\' (0-1, default 1).' },
        tempo_h: { type: 'number', description: 'Tempo per il calcolo della concentrazione.' }
      }
    },
    execute: function(a){
      a = a || {}; var out = { ok:true }, F = a.F !== undefined ? a.F : 1;
      var Vd = a.Vd_L, CL = a.CL_L_h, t12 = a.t_mezza_h;
      // le tre grandezze sono legate: t½ = ln2·Vd/CL
      if(t12 === undefined && Vd !== undefined && CL !== undefined) t12 = Math.LN2 * Vd / CL;
      if(CL === undefined && Vd !== undefined && t12 !== undefined) CL = Math.LN2 * Vd / t12;
      if(Vd === undefined && CL !== undefined && t12 !== undefined) Vd = CL * t12 / Math.LN2;
      if(Vd === undefined && a.dose_mg !== undefined && a.C0_mg_L !== undefined) Vd = F * a.dose_mg / a.C0_mg_L;
      if(Vd !== undefined) out.Vd_L = +Vd.toPrecision(6);
      if(CL !== undefined) out.CL_L_h = +CL.toPrecision(6);
      if(t12 !== undefined){
        out.t_mezza_h = +t12.toPrecision(6);
        out.k_eliminazione_h = +(Math.LN2 / t12).toPrecision(6);
        out.tempo_stato_stazionario_h = +(4.32 * t12).toPrecision(4);   // ~95% in 4.32 emivite
        out.nota_steady_state = 'circa il 95% dello stato stazionario dopo 4-5 emivite';
      }
      if(a.dose_mg !== undefined && Vd !== undefined && out.C0_mg_L === undefined)
        out.C0_mg_L = +(F * a.dose_mg / Vd).toPrecision(6);
      if(a.tempo_h !== undefined && t12 !== undefined){
        var C0 = out.C0_mg_L !== undefined ? out.C0_mg_L : a.C0_mg_L;
        if(C0 !== undefined){
          out.C_al_tempo_mg_L = +(C0 * Math.exp(-Math.LN2 / t12 * a.tempo_h)).toPrecision(6);
          out.emivite_trascorse = +(a.tempo_h / t12).toPrecision(4);
          out.frazione_residua_percento = +(100 * Math.pow(0.5, a.tempo_h / t12)).toPrecision(4);
        }
      }
      if(a.C_target_mg_L !== undefined){
        if(Vd !== undefined) out.dose_di_carico_mg = +(a.C_target_mg_L * Vd / F).toPrecision(6);
        if(CL !== undefined){
          out.velocita_infusione_mg_h = +(a.C_target_mg_L * CL / F).toPrecision(6);
          if(a.intervallo_h !== undefined)
            out.dose_mantenimento_mg = +(a.C_target_mg_L * CL * a.intervallo_h / F).toPrecision(6);
        }
      }
      if(a.intervallo_h !== undefined && t12 !== undefined){
        var R = 1 / (1 - Math.pow(0.5, a.intervallo_h / t12));
        out.fattore_accumulo = +R.toPrecision(5);
        out.nota_accumulo = 'con intervallo ' + a.intervallo_h + ' h ed emivita ' + t12.toFixed(2) + ' h il farmaco si accumula di ' + R.toFixed(2) + '×';
      }
      out.formule = 't½ = ln2·Vd/CL ; C₀ = F·D/Vd ; dose carico = C·Vd/F ; mantenimento = C·CL·τ/F';
      if(Object.keys(out).length <= 2) return { ok:false, error:'dati insufficienti: servono almeno due fra Vd, CL ed emivita, oppure dose e concentrazione' };
      return out;
    }
  },
  {
    name: 'termodinamica',
    description: "Risolve problemi di termodinamica chimica: energia libera di Gibbs (ΔG = ΔH − TΔS), costante di equilibrio da ΔG° (ΔG° = −RT·lnK) e viceversa, equazione di van 't Hoff (K a due temperature), spontaneita' e temperatura di inversione.",
    parameters: {
      type: 'object',
      properties: {
        dH: { type: 'number', description: 'ΔH in kJ/mol.' },
        dS: { type: 'number', description: 'ΔS in J/(mol·K).' },
        dG: { type: 'number', description: 'ΔG in kJ/mol (se noto).' },
        T: { type: 'number', description: 'Temperatura in K (default 298.15).' },
        K: { type: 'number', description: 'Costante di equilibrio (se nota).' },
        T2: { type: 'number', description: 'Seconda temperatura in K, per van \'t Hoff.' }
      }
    },
    execute: function(a){
      a = a || {};
      var R = 8.314462618, T = (a.T !== undefined) ? a.T : 298.15, out = { ok:true, T_K:T };
      var dG = a.dG;
      if(dG === undefined && a.dH !== undefined && a.dS !== undefined){
        dG = a.dH - T * a.dS / 1000;                       // dS in J -> kJ
        out.dG_kJ_mol = +dG.toFixed(4);
        out.formula = 'ΔG = ΔH − TΔS = ' + a.dH + ' − ' + T + '·(' + a.dS + '/1000)';
      }
      if(dG === undefined && a.K !== undefined){
        dG = -R * T * Math.log(a.K) / 1000;
        out.dG_kJ_mol = +dG.toFixed(4);
        out.formula = 'ΔG° = −RT·lnK';
      }
      if(dG !== undefined){
        out.dG_kJ_mol = +Number(dG).toFixed(4);
        out.spontanea = dG < 0;
        out.giudizio = dG < 0 ? 'spontanea nelle condizioni date (ΔG < 0)'
                     : dG > 0 ? 'non spontanea nelle condizioni date (ΔG > 0)'
                              : 'sistema all\'equilibrio (ΔG = 0)';
        if(a.K === undefined){
          var K = Math.exp(-dG * 1000 / (R * T));
          out.K_equilibrio = (K < 1e-4 || K > 1e4) ? K.toExponential(4) : +K.toPrecision(6);
        }
      }
      if(a.K !== undefined) out.K_equilibrio = a.K;
      // temperatura oltre la quale il segno di ΔG si inverte
      if(a.dH !== undefined && a.dS !== undefined && a.dS !== 0){
        var Tinv = a.dH * 1000 / a.dS;
        if(Tinv > 0){
          out.T_inversione_K = +Tinv.toFixed(2);
          out.nota_inversione = (a.dH > 0 && a.dS > 0) ? 'spontanea sopra ' + Tinv.toFixed(1) + ' K'
                             : (a.dH < 0 && a.dS < 0) ? 'spontanea sotto ' + Tinv.toFixed(1) + ' K'
                             : 'segno di ΔG indipendente da T in questo caso';
        } else {
          out.nota_inversione = (a.dH < 0 && a.dS > 0) ? 'spontanea a ogni temperatura'
                                                       : 'non spontanea a ogni temperatura';
        }
      }
      // van 't Hoff: K a una seconda temperatura
      if(a.T2 !== undefined && a.dH !== undefined && out.K_equilibrio !== undefined){
        var K1 = Number(out.K_equilibrio);
        var lnRatio = -(a.dH * 1000 / R) * (1 / a.T2 - 1 / T);
        var K2 = K1 * Math.exp(lnRatio);
        out.vant_Hoff = { T2_K: a.T2, K2: (K2 < 1e-4 || K2 > 1e4) ? K2.toExponential(4) : +K2.toPrecision(6),
                          formula: 'ln(K2/K1) = −ΔH/R · (1/T2 − 1/T1)' };
      }
      if(Object.keys(out).length <= 2) return { ok:false, error:'servono almeno ΔH e ΔS, oppure ΔG, oppure K' };
      return out;
    }
  },
  {
    name: 'equilibrio_acido_base',
    description: "Calcola pH, pOH e concentrazioni all'equilibrio per acidi/basi forti e deboli e per soluzioni tampone. Per gli acidi deboli risolve l'equazione di secondo grado esatta, non l'approssimazione.",
    parameters: {
      type: 'object',
      properties: {
        tipo: { type: 'string', description: '"acido_forte", "base_forte", "acido_debole", "base_debole", "tampone".' },
        concentrazione: { type: 'number', description: 'Concentrazione analitica in mol/L.' },
        Ka: { type: 'number', description: 'Costante di dissociazione acida (per acido debole o tampone).' },
        Kb: { type: 'number', description: 'Costante di dissociazione basica (per base debole).' },
        pKa: { type: 'number', description: 'In alternativa a Ka.' },
        c_acido: { type: 'number', description: 'Tampone: concentrazione della forma acida.' },
        c_base: { type: 'number', description: 'Tampone: concentrazione della base coniugata.' }
      },
      required: ['tipo']
    },
    execute: function(a){
      a = a || {};
      var Kw = 1e-14, t = String(a.tipo || '').toLowerCase();
      var Ka = a.Ka !== undefined ? a.Ka : (a.pKa !== undefined ? Math.pow(10, -a.pKa) : undefined);
      var C = a.concentrazione, H = null, out = { ok:true, tipo:t };
      if(t === 'acido_forte'){
        if(C === undefined) return { ok:false, error:'serve la concentrazione' };
        H = C; out.metodo = 'dissociazione completa: [H⁺] = C';
      } else if(t === 'base_forte'){
        if(C === undefined) return { ok:false, error:'serve la concentrazione' };
        H = Kw / C; out.OH = C; out.metodo = 'dissociazione completa: [OH⁻] = C';
      } else if(t === 'acido_debole'){
        if(C === undefined || Ka === undefined) return { ok:false, error:'servono concentrazione e Ka (o pKa)' };
        // x² + Ka·x − Ka·C = 0 risolta esattamente
        H = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2;
        out.metodo = 'ICE esatta: x² + Ka·x − Ka·C = 0';
        out.approssimazione_semplificata = +Math.sqrt(Ka * C).toExponential(4);
        out.grado_dissociazione_percento = +(100 * H / C).toPrecision(4);
        out.approssimazione_valida = (H / C) < 0.05;
      } else if(t === 'base_debole'){
        var Kb = a.Kb !== undefined ? a.Kb : (Ka !== undefined ? Kw / Ka : undefined);
        if(C === undefined || Kb === undefined) return { ok:false, error:'servono concentrazione e Kb (o Ka)' };
        var OH = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * C)) / 2;
        H = Kw / OH; out.OH = +OH.toExponential(4); out.Kb = Kb;
        out.metodo = 'ICE esatta sulla base: x² + Kb·x − Kb·C = 0';
      } else if(t === 'tampone'){
        if(Ka === undefined || a.c_acido === undefined || a.c_base === undefined)
          return { ok:false, error:'servono Ka (o pKa), c_acido e c_base' };
        H = Ka * a.c_acido / a.c_base;
        out.metodo = 'Henderson–Hasselbalch: pH = pKa + log([base]/[acido])';
        out.rapporto_base_acido = +(a.c_base / a.c_acido).toPrecision(6);
      } else {
        return { ok:false, error:'tipo non riconosciuto', tipi:['acido_forte','base_forte','acido_debole','base_debole','tampone'] };
      }
      out.H_molL = +H.toExponential(4);
      out.pH = +(-Math.log10(H)).toFixed(3);
      out.pOH = +(14 + Math.log10(H)).toFixed(3);
      if(out.OH === undefined) out.OH = +(Kw / H).toExponential(4);
      if(Ka !== undefined){ out.Ka = Ka; out.pKa = +(-Math.log10(Ka)).toFixed(3); }
      out.carattere = out.pH < 7 ? 'acida' : out.pH > 7 ? 'basica' : 'neutra';
      return out;
    }
  },
  {
    name: 'cinetica',
    description: "Cinetica chimica: ordine 0, 1 e 2 (concentrazione nel tempo, tempo di dimezzamento), equazione di Arrhenius (k da Ea e T, oppure Ea da due k), e fattore di accelerazione fra due temperature.",
    parameters: {
      type: 'object',
      properties: {
        ordine: { type: 'number', description: 'Ordine di reazione: 0, 1 oppure 2.' },
        k: { type: 'number', description: 'Costante cinetica.' },
        C0: { type: 'number', description: 'Concentrazione iniziale.' },
        t: { type: 'number', description: 'Tempo trascorso.' },
        Ea: { type: 'number', description: 'Energia di attivazione in kJ/mol (per Arrhenius).' },
        A: { type: 'number', description: 'Fattore pre-esponenziale.' },
        T: { type: 'number', description: 'Temperatura in K.' },
        T2: { type: 'number', description: 'Seconda temperatura in K.' },
        k2: { type: 'number', description: 'Costante alla seconda temperatura (per ricavare Ea).' }
      }
    },
    execute: function(a){
      a = a || {}; var R = 8.314462618, out = { ok:true };
      if(a.ordine !== undefined && a.k !== undefined && a.C0 !== undefined){
        var n = a.ordine, k = a.k, C0 = a.C0, t = a.t;
        out.ordine = n;
        out.tempo_dimezzamento = n === 0 ? C0 / (2 * k) : n === 1 ? Math.LN2 / k : n === 2 ? 1 / (k * C0) : null;
        out.legge_integrata = n === 0 ? '[A] = [A]₀ − kt' : n === 1 ? 'ln[A] = ln[A]₀ − kt' : '1/[A] = 1/[A]₀ + kt';
        if(t !== undefined){
          var C = n === 0 ? Math.max(0, C0 - k * t) : n === 1 ? C0 * Math.exp(-k * t) : C0 / (1 + k * C0 * t);
          out.concentrazione_a_t = +C.toPrecision(6);
          out.frazione_residua = +(C / C0).toPrecision(6);
          out.conversione_percento = +(100 * (1 - C / C0)).toPrecision(4);
        }
        if(out.tempo_dimezzamento !== null) out.tempo_dimezzamento = +out.tempo_dimezzamento.toPrecision(6);
      }
      // Arrhenius
      if(a.Ea !== undefined && a.T !== undefined && a.A !== undefined){
        out.arrhenius_k = +(a.A * Math.exp(-a.Ea * 1000 / (R * a.T))).toExponential(6);
        out.formula = 'k = A·exp(−Ea/RT)';
      }
      if(a.k !== undefined && a.k2 !== undefined && a.T !== undefined && a.T2 !== undefined){
        var Ea = R * Math.log(a.k2 / a.k) / (1 / a.T - 1 / a.T2) / 1000;
        out.Ea_kJ_mol = +Ea.toFixed(3);
        out.formula_Ea = 'ln(k2/k1) = −Ea/R · (1/T2 − 1/T1)';
      }
      if(a.Ea !== undefined && a.T !== undefined && a.T2 !== undefined && a.k2 === undefined){
        var rap = Math.exp(-a.Ea * 1000 / R * (1 / a.T2 - 1 / a.T));
        out.rapporto_k2_su_k1 = +rap.toPrecision(6);
        out.nota = 'passando da ' + a.T + ' K a ' + a.T2 + ' K la reazione va ' + rap.toPrecision(4) + '× ' + (rap > 1 ? 'piu\' veloce' : 'piu\' lenta');
      }
      if(Object.keys(out).length === 1) return { ok:false, error:'dati insufficienti: servono (ordine, k, C0) oppure parametri di Arrhenius' };
      return out;
    }
  },
  {
    name: 'gas_e_soluzioni',
    description: "Gas ideali (PV = nRT), gas reali di van der Waals, e proprieta' colligative (innalzamento ebullioscopico, abbassamento crioscopico, pressione osmotica, diluizione).",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"ideale", "vanderwaals", "colligative", "diluizione".' },
        P: { type: 'number', description: 'Pressione in atm.' },
        V: { type: 'number', description: 'Volume in L.' },
        n: { type: 'number', description: 'Moli.' },
        T: { type: 'number', description: 'Temperatura in K.' },
        a: { type: 'number', description: 'van der Waals a (L²·atm/mol²).' },
        b: { type: 'number', description: 'van der Waals b (L/mol).' },
        molalita: { type: 'number', description: 'Colligative: molalita\' (mol/kg).' },
        i: { type: 'number', description: 'Colligative: fattore di van \'t Hoff (default 1).' },
        Kb_eb: { type: 'number', description: 'Costante ebullioscopica (acqua: 0.512).' },
        Kf_cr: { type: 'number', description: 'Costante crioscopica (acqua: 1.86).' },
        M1: { type: 'number', description: 'Diluizione: concentrazione iniziale.' },
        V1: { type: 'number', description: 'Diluizione: volume iniziale.' },
        M2: { type: 'number', description: 'Diluizione: concentrazione finale.' },
        V2: { type: 'number', description: 'Diluizione: volume finale.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {}; var Ratm = 0.082057366, c = String(a.calcolo || '').toLowerCase();
      if(c === 'ideale'){
        var known = ['P','V','n','T'].filter(function(k){ return a[k] !== undefined; });
        if(known.length !== 3) return { ok:false, error:'per PV=nRT servono esattamente 3 valori fra P, V, n, T (ne hai ' + known.length + ')' };
        var r = { ok:true, legge:'PV = nRT', R:'0.082057 L·atm/(mol·K)' };
        if(a.P === undefined) r.P_atm = +(a.n * Ratm * a.T / a.V).toPrecision(6);
        else if(a.V === undefined) r.V_L = +(a.n * Ratm * a.T / a.P).toPrecision(6);
        else if(a.n === undefined) r.n_mol = +(a.P * a.V / (Ratm * a.T)).toPrecision(6);
        else r.T_K = +(a.P * a.V / (a.n * Ratm)).toPrecision(6);
        return r;
      }
      if(c === 'vanderwaals'){
        if(a.n === undefined || a.V === undefined || a.T === undefined || a.a === undefined || a.b === undefined)
          return { ok:false, error:'servono n, V, T, a, b' };
        var Pvdw = a.n * Ratm * a.T / (a.V - a.n * a.b) - a.a * a.n * a.n / (a.V * a.V);
        var Pid = a.n * Ratm * a.T / a.V;
        return { ok:true, legge:'(P + an²/V²)(V − nb) = nRT',
                 P_vanderwaals_atm:+Pvdw.toPrecision(6), P_ideale_atm:+Pid.toPrecision(6),
                 scostamento_percento:+(100 * (Pvdw - Pid) / Pid).toPrecision(4),
                 nota: Pvdw < Pid ? 'le attrazioni intermolecolari abbassano la pressione' : 'il volume escluso alza la pressione' };
      }
      if(c === 'colligative'){
        if(a.molalita === undefined) return { ok:false, error:'serve la molalita\'' };
        var i = a.i !== undefined ? a.i : 1, m = a.molalita, o = { ok:true, molalita:m, fattore_vant_Hoff:i };
        if(a.Kb_eb !== undefined) o.innalzamento_ebullioscopico_C = +(i * a.Kb_eb * m).toPrecision(6);
        if(a.Kf_cr !== undefined) o.abbassamento_crioscopico_C = +(i * a.Kf_cr * m).toPrecision(6);
        if(a.T !== undefined) o.pressione_osmotica_atm = +(i * m * Ratm * a.T).toPrecision(6);
        o.formule = 'ΔTeb = i·Kb·m ; ΔTcr = i·Kf·m ; π = i·M·R·T';
        return o;
      }
      if(c === 'diluizione'){
        var v = ['M1','V1','M2','V2'].filter(function(k){ return a[k] !== undefined; });
        if(v.length !== 3) return { ok:false, error:'per M1V1 = M2V2 servono esattamente 3 valori' };
        var res = { ok:true, legge:'M₁V₁ = M₂V₂' };
        if(a.M1 === undefined) res.M1 = +(a.M2 * a.V2 / a.V1).toPrecision(6);
        else if(a.V1 === undefined) res.V1 = +(a.M2 * a.V2 / a.M1).toPrecision(6);
        else if(a.M2 === undefined) res.M2 = +(a.M1 * a.V1 / a.V2).toPrecision(6);
        else res.V2 = +(a.M1 * a.V1 / a.M2).toPrecision(6);
        return res;
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['ideale','vanderwaals','colligative','diluizione'] };
    }
  },
  {
    name: 'quantistica_e_spettroscopia',
    description: "Meccanica quantistica e spettroscopia: energia del fotone da lunghezza d'onda (e viceversa), lunghezza d'onda di de Broglie, particella nella scatola, atomo di idrogeno (Rydberg/Bohr), e legge di Lambert–Beer.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"fotone", "debroglie", "particella_scatola", "idrogeno", "beer_lambert".' },
        lambda_nm: { type: 'number', description: 'Lunghezza d\'onda in nm.' },
        energia_J: { type: 'number', description: 'Energia in J.' },
        massa_kg: { type: 'number', description: 'Massa in kg (de Broglie).' },
        velocita: { type: 'number', description: 'Velocita\' in m/s (de Broglie).' },
        n: { type: 'number', description: 'Numero quantico (scatola) o livello iniziale (idrogeno).' },
        n2: { type: 'number', description: 'Livello finale per la transizione dell\'idrogeno.' },
        L_nm: { type: 'number', description: 'Larghezza della buca in nm.' },
        A: { type: 'number', description: 'Assorbanza.' },
        epsilon: { type: 'number', description: 'Coefficiente di estinzione molare (L/(mol·cm)).' },
        cammino_cm: { type: 'number', description: 'Cammino ottico in cm (default 1).' },
        concentrazione: { type: 'number', description: 'Concentrazione in mol/L.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {};
      var h = 6.62607015e-34, c = 299792458, me = 9.1093837015e-31, NA = 6.02214076e23;
      var t = String(a.calcolo || '').toLowerCase();
      if(t === 'fotone'){
        var E, lam;
        if(a.lambda_nm !== undefined){ lam = a.lambda_nm * 1e-9; E = h * c / lam; }
        else if(a.energia_J !== undefined){ E = a.energia_J; lam = h * c / E; }
        else return { ok:false, error:'serve lambda_nm oppure energia_J' };
        return { ok:true, lambda_nm:+(lam * 1e9).toPrecision(6), energia_J:+E.toExponential(6),
                 energia_eV:+(E / 1.602176634e-19).toPrecision(6),
                 energia_kJ_mol:+(E * NA / 1000).toPrecision(6),
                 frequenza_Hz:+(c / lam).toExponential(6),
                 numero_onda_cm1:+(1 / (lam * 100)).toPrecision(6),
                 formula:'E = hc/λ' };
      }
      if(t === 'debroglie'){
        var m = a.massa_kg !== undefined ? a.massa_kg : me;
        if(a.velocita === undefined) return { ok:false, error:'serve la velocita\'' };
        var l = h / (m * a.velocita);
        return { ok:true, lambda_m:+l.toExponential(6), lambda_nm:+(l * 1e9).toPrecision(6),
                 massa_kg:m, velocita_m_s:a.velocita, formula:'λ = h/(mv)' };
      }
      if(t === 'particella_scatola'){
        if(a.L_nm === undefined) return { ok:false, error:'serve L_nm' };
        var n = a.n || 1, L = a.L_nm * 1e-9, mm = a.massa_kg !== undefined ? a.massa_kg : me;
        var En = n * n * h * h / (8 * mm * L * L);
        var E1 = h * h / (8 * mm * L * L);
        return { ok:true, n:n, L_nm:a.L_nm, E_J:+En.toExponential(6), E_eV:+(En / 1.602176634e-19).toPrecision(6),
                 E_livello_fondamentale_eV:+(E1 / 1.602176634e-19).toPrecision(6),
                 salto_n_a_n1_eV:+(((n + 1) * (n + 1) - n * n) * E1 / 1.602176634e-19).toPrecision(6),
                 formula:'Eₙ = n²h²/(8mL²)' };
      }
      if(t === 'idrogeno'){
        if(a.n === undefined || a.n2 === undefined) return { ok:false, error:'servono n (iniziale) e n2 (finale)' };
        var Eev = -13.605693 * (1 / (a.n2 * a.n2) - 1 / (a.n * a.n));
        var dE = Math.abs(Eev) * 1.602176634e-19;
        var lamH = h * c / dE;
        var serie = { 1:'Lyman (UV)', 2:'Balmer (visibile)', 3:'Paschen (IR)', 4:'Brackett (IR)', 5:'Pfund (IR)' };
        return { ok:true, transizione:'n=' + a.n + ' → n=' + a.n2,
                 E_livello_n_eV:+(-13.605693 / (a.n * a.n)).toPrecision(6),
                 E_livello_n2_eV:+(-13.605693 / (a.n2 * a.n2)).toPrecision(6),
                 delta_E_eV:+Eev.toPrecision(6),
                 lambda_nm:+(lamH * 1e9).toPrecision(6),
                 tipo: a.n > a.n2 ? 'emissione' : 'assorbimento',
                 serie: serie[Math.min(a.n, a.n2)] || null,
                 formula:'Eₙ = −13.6 eV/n²' };
      }
      if(t === 'beer_lambert'){
        var l2 = a.cammino_cm !== undefined ? a.cammino_cm : 1;
        var known = ['A','epsilon','concentrazione'].filter(function(k){ return a[k] !== undefined; });
        if(known.length < 2) return { ok:false, error:'servono almeno 2 fra A, epsilon e concentrazione' };
        var o2 = { ok:true, legge:'A = ε·l·c', cammino_cm:l2 };
        if(a.A === undefined) o2.assorbanza = +(a.epsilon * l2 * a.concentrazione).toPrecision(6);
        else if(a.concentrazione === undefined) o2.concentrazione_molL = +(a.A / (a.epsilon * l2)).toExponential(6);
        else o2.epsilon = +(a.A / (l2 * a.concentrazione)).toPrecision(6);
        var Aval = a.A !== undefined ? a.A : o2.assorbanza;
        o2.trasmittanza_percento = +(100 * Math.pow(10, -Aval)).toPrecision(4);
        return o2;
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['fotone','debroglie','particella_scatola','idrogeno','beer_lambert'] };
    }
  },
  {
    name: 'elettrochimica',
    description: "Elettrochimica: potenziale di cella, equazione di Nernst a condizioni non standard, relazione ΔG° = −nFE°, costante di equilibrio da E°, e legge di Faraday per l'elettrolisi.",
    parameters: {
      type: 'object',
      properties: {
        E0: { type: 'number', description: 'Potenziale standard di cella in V.' },
        n: { type: 'number', description: 'Numero di elettroni scambiati.' },
        Q: { type: 'number', description: 'Quoziente di reazione (per Nernst).' },
        T: { type: 'number', description: 'Temperatura in K (default 298.15).' },
        corrente_A: { type: 'number', description: 'Corrente in ampere (Faraday).' },
        tempo_s: { type: 'number', description: 'Tempo in secondi (Faraday).' },
        massa_molare: { type: 'number', description: 'Massa molare della specie depositata (g/mol).' }
      }
    },
    execute: function(a){
      a = a || {};
      var R = 8.314462618, F = 96485.332, T = a.T !== undefined ? a.T : 298.15, out = { ok:true, T_K:T };
      if(a.E0 !== undefined && a.n !== undefined){
        out.E0_V = a.E0; out.n_elettroni = a.n;
        out.dG0_kJ_mol = +(-a.n * F * a.E0 / 1000).toFixed(3);
        out.spontanea = a.E0 > 0;
        var K = Math.exp(a.n * F * a.E0 / (R * T));
        out.K_equilibrio = (K < 1e-4 || K > 1e4) ? K.toExponential(4) : +K.toPrecision(6);
        out.formule = 'ΔG° = −nFE° ; lnK = nFE°/RT';
        if(a.Q !== undefined){
          out.E_nernst_V = +(a.E0 - (R * T / (a.n * F)) * Math.log(a.Q)).toFixed(5);
          out.Q = a.Q;
          out.formula_nernst = 'E = E° − (RT/nF)·lnQ';
        }
      }
      if(a.corrente_A !== undefined && a.tempo_s !== undefined && a.n !== undefined){
        var q = a.corrente_A * a.tempo_s, mol = q / (a.n * F);
        out.faraday = { carica_C:+q.toPrecision(6), moli_depositate:+mol.toExponential(6) };
        if(a.massa_molare !== undefined) out.faraday.massa_g = +(mol * a.massa_molare).toPrecision(6);
        out.faraday.formula = 'm = (I·t·M)/(n·F)';
      }
      if(Object.keys(out).length <= 2) return { ok:false, error:'servono E0 e n, oppure corrente, tempo e n' };
      return out;
    }
  },
  {
    name: 'astrofisica',
    description: "Astrofisica e astrochimica quantitativa, a supporto della sezione Astrochimica 3D: legge di Wien, Stefan-Boltzmann, luminosita' stellare, redshift e velocita' radiale, velocita' di fuga, legge di Hubble, terza legge di Keplero e zona abitabile.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"wien", "stefan_boltzmann", "luminosita", "redshift", "fuga", "hubble", "keplero", "zona_abitabile".' },
        T_K: { type: 'number', description: 'Temperatura in kelvin.' },
        lambda_max_nm: { type: 'number', description: 'Picco di emissione in nm.' },
        raggio_m: { type: 'number', description: 'Raggio in metri (o raggi solari se raggio_solari).' },
        raggio_solari: { type: 'number', description: 'Raggio in raggi solari.' },
        massa_kg: { type: 'number', description: 'Massa in kg.' },
        massa_solari: { type: 'number', description: 'Massa in masse solari.' },
        lambda_osservata: { type: 'number', description: 'Lunghezza d\'onda osservata.' },
        lambda_riposo: { type: 'number', description: 'Lunghezza d\'onda a riposo.' },
        distanza_Mpc: { type: 'number', description: 'Distanza in megaparsec (Hubble).' },
        semiasse_UA: { type: 'number', description: 'Semiasse maggiore in unita\' astronomiche.' },
        luminosita_solari: { type: 'number', description: 'Luminosita\' in luminosita\' solari.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {};
      var c = 299792458, sigma = 5.670374419e-8, G = 6.67430e-11, b = 2.897771955e-3;
      var Msun = 1.98892e30, Rsun = 6.957e8, Lsun = 3.828e26, H0 = 70;
      var t = String(a.calcolo || '').toLowerCase();
      if(t === 'wien'){
        if(a.T_K !== undefined){
          var lam = b / a.T_K;
          return { ok:true, T_K:a.T_K, lambda_max_nm:+(lam * 1e9).toPrecision(6),
                   formula:'λmax·T = 2.898×10⁻³ m·K',
                   regione: lam * 1e9 < 400 ? 'ultravioletto' : lam * 1e9 > 700 ? 'infrarosso' : 'visibile',
                   colore_apparente: a.T_K > 10000 ? 'blu' : a.T_K > 7500 ? 'bianco-azzurro' : a.T_K > 6000 ? 'bianco' : a.T_K > 5000 ? 'giallo' : a.T_K > 3500 ? 'arancione' : 'rosso' };
        }
        if(a.lambda_max_nm !== undefined)
          return { ok:true, lambda_max_nm:a.lambda_max_nm, T_K:+(b / (a.lambda_max_nm * 1e-9)).toPrecision(6), formula:'T = 2.898×10⁻³/λmax' };
        return { ok:false, error:'serve T_K oppure lambda_max_nm' };
      }
      if(t === 'stefan_boltzmann'){
        if(a.T_K === undefined) return { ok:false, error:'serve T_K' };
        return { ok:true, T_K:a.T_K, flusso_W_m2:+(sigma * Math.pow(a.T_K, 4)).toExponential(6),
                 formula:'j = σT⁴, σ = 5.670×10⁻⁸ W/(m²·K⁴)' };
      }
      if(t === 'luminosita'){
        var R = a.raggio_m !== undefined ? a.raggio_m : (a.raggio_solari !== undefined ? a.raggio_solari * Rsun : undefined);
        if(R === undefined || a.T_K === undefined) return { ok:false, error:'servono T_K e raggio (in metri o solari)' };
        var L = 4 * Math.PI * R * R * sigma * Math.pow(a.T_K, 4);
        return { ok:true, T_K:a.T_K, raggio_m:+R.toExponential(4), raggio_solari:+(R / Rsun).toPrecision(5),
                 luminosita_W:+L.toExponential(6), luminosita_solari:+(L / Lsun).toPrecision(6),
                 formula:'L = 4πR²σT⁴' };
      }
      if(t === 'redshift'){
        if(a.lambda_osservata === undefined || a.lambda_riposo === undefined)
          return { ok:false, error:'servono lambda_osservata e lambda_riposo' };
        var z = (a.lambda_osservata - a.lambda_riposo) / a.lambda_riposo;
        var vNR = z * c;
        // per z non piccoli serve la formula relativistica
        var vRel = c * ((Math.pow(1 + z, 2) - 1) / (Math.pow(1 + z, 2) + 1));
        return { ok:true, z:+z.toPrecision(6),
                 tipo: z > 0 ? 'redshift: la sorgente si allontana' : 'blueshift: la sorgente si avvicina',
                 velocita_classica_km_s:+(vNR / 1000).toPrecision(6),
                 velocita_relativistica_km_s:+(vRel / 1000).toPrecision(6),
                 distanza_stimata_Mpc:z > 0 ? +(z * c / 1000 / H0).toPrecision(5) : null,
                 nota: Math.abs(z) > 0.1 ? 'z elevato: usa il valore relativistico' : 'z piccolo: le due formule coincidono',
                 formule:'z = Δλ/λ₀ ; v ≈ cz (piccoli z) ; d = v/H₀ con H₀ = 70 km/s/Mpc' };
      }
      if(t === 'fuga'){
        var M = a.massa_kg !== undefined ? a.massa_kg : (a.massa_solari !== undefined ? a.massa_solari * Msun : undefined);
        var Rf = a.raggio_m !== undefined ? a.raggio_m : (a.raggio_solari !== undefined ? a.raggio_solari * Rsun : undefined);
        if(M === undefined || Rf === undefined) return { ok:false, error:'servono massa e raggio' };
        var v = Math.sqrt(2 * G * M / Rf);
        var rs = 2 * G * M / (c * c);
        return { ok:true, velocita_fuga_km_s:+(v / 1000).toPrecision(6),
                 frazione_di_c:+(v / c).toPrecision(5),
                 raggio_Schwarzschild_km:+(rs / 1000).toPrecision(6),
                 buco_nero: Rf <= rs,
                 formula:'v = √(2GM/R) ; rs = 2GM/c²' };
      }
      if(t === 'hubble'){
        if(a.distanza_Mpc === undefined) return { ok:false, error:'serve distanza_Mpc' };
        return { ok:true, distanza_Mpc:a.distanza_Mpc, H0_km_s_Mpc:H0,
                 velocita_recessione_km_s:+(H0 * a.distanza_Mpc).toPrecision(6),
                 z_stimato:+(H0 * a.distanza_Mpc * 1000 / c).toPrecision(5),
                 formula:'v = H₀·d' };
      }
      if(t === 'keplero'){
        if(a.semiasse_UA === undefined) return { ok:false, error:'serve semiasse_UA' };
        var Ms = a.massa_solari !== undefined ? a.massa_solari : 1;
        var P = Math.sqrt(Math.pow(a.semiasse_UA, 3) / Ms);
        return { ok:true, semiasse_UA:a.semiasse_UA, massa_stella_solari:Ms,
                 periodo_anni:+P.toPrecision(6), periodo_giorni:+(P * 365.25).toPrecision(6),
                 formula:'P² = a³/M (P in anni, a in UA, M in masse solari)' };
      }
      if(t === 'zona_abitabile'){
        var L2 = a.luminosita_solari !== undefined ? a.luminosita_solari : 1;
        return { ok:true, luminosita_solari:L2,
                 bordo_interno_UA:+(0.95 * Math.sqrt(L2)).toPrecision(5),
                 bordo_esterno_UA:+(1.67 * Math.sqrt(L2)).toPrecision(5),
                 centro_UA:+(Math.sqrt(L2)).toPrecision(5),
                 formula:'d = √(L/L☉) scalato sui bordi conservativi (Kopparapu)',
                 nota:'intervallo in cui l\'acqua puo\' restare liquida in superficie' };
      }
      return { ok:false, error:'calcolo non riconosciuto',
               disponibili:['wien','stefan_boltzmann','luminosita','redshift','fuga','hubble','keplero','zona_abitabile'] };
    }
  },
  {
    name: 'nucleare',
    description: "Chimica nucleare e radioattivita': decadimento, attivita', datazione radiometrica (carbonio-14 e altri), difetto di massa ed energia di legame, dose residua.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"decadimento", "datazione", "energia_legame".' },
        t_mezza: { type: 'number', description: 'Tempo di dimezzamento (nella stessa unita\' del tempo).' },
        N0: { type: 'number', description: 'Quantita\' o attivita\' iniziale.' },
        N: { type: 'number', description: 'Quantita\' o attivita\' residua.' },
        tempo: { type: 'number', description: 'Tempo trascorso.' },
        massa_atomica: { type: 'number', description: 'Massa atomica misurata in u.' },
        Z: { type: 'number', description: 'Numero di protoni.' },
        Nn: { type: 'number', description: 'Numero di neutroni.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {}; var c = String(a.calcolo || '').toLowerCase();
      if(c === 'decadimento'){
        if(a.t_mezza === undefined) return { ok:false, error:'serve t_mezza' };
        var lam = Math.LN2 / a.t_mezza, out = { ok:true, t_mezza:a.t_mezza,
          costante_decadimento:+lam.toPrecision(6), vita_media:+(1 / lam).toPrecision(6),
          formule:'N = N₀·e^(−λt), λ = ln2/t½, A = λN' };
        if(a.N0 !== undefined && a.tempo !== undefined){
          out.N_residuo = +(a.N0 * Math.exp(-lam * a.tempo)).toPrecision(6);
          out.frazione_residua = +Math.pow(0.5, a.tempo / a.t_mezza).toPrecision(6);
          out.percento_decaduto = +(100 * (1 - Math.pow(0.5, a.tempo / a.t_mezza))).toPrecision(5);
          out.emivite_trascorse = +(a.tempo / a.t_mezza).toPrecision(5);
        }
        return out;
      }
      if(c === 'datazione'){
        var th = a.t_mezza !== undefined ? a.t_mezza : 5730;   // C-14
        if(a.N0 === undefined || a.N === undefined) return { ok:false, error:'servono N0 e N (attivita\' o quantita\')' };
        if(a.N <= 0 || a.N0 <= 0) return { ok:false, error:'i valori devono essere positivi' };
        var eta = (th / Math.LN2) * Math.log(a.N0 / a.N);
        return { ok:true, t_mezza_usata:th, rapporto_N_su_N0:+(a.N / a.N0).toPrecision(6),
                 eta:+eta.toPrecision(6), unita:'stesse unita\' del tempo di dimezzamento',
                 emivite_trascorse:+(eta / th).toPrecision(4),
                 formula:'t = (t½/ln2)·ln(N₀/N)',
                 nota: th === 5730 ? 'usato il ¹⁴C (t½ = 5730 anni): affidabile fino a circa 50.000 anni' : undefined };
      }
      if(c === 'energia_legame'){
        if(a.massa_atomica === undefined || a.Z === undefined || a.Nn === undefined)
          return { ok:false, error:'servono massa_atomica (u), Z e Nn' };
        var mp = 1.00727646688, mn = 1.00866491595, me = 0.000548579909;
        var attesa = a.Z * (mp + me) + a.Nn * mn;
        var difetto = attesa - a.massa_atomica;
        var E = difetto * 931.494;                       // MeV per u
        var A = a.Z + a.Nn;
        return { ok:true, A:A, Z:a.Z, N:a.Nn,
                 massa_attesa_u:+attesa.toFixed(6), massa_misurata_u:a.massa_atomica,
                 difetto_di_massa_u:+difetto.toFixed(6),
                 energia_legame_MeV:+E.toFixed(4),
                 energia_per_nucleone_MeV:+(E / A).toFixed(4),
                 formula:'E = Δm·931.494 MeV/u',
                 nota:'il massimo di energia per nucleone e\' intorno al ⁵⁶Fe (circa 8.8 MeV)' };
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['decadimento','datazione','energia_legame'] };
    }
  },
  {
    name: 'statistica_inferenziale',
    description: "Statistica inferenziale con p-value esatti: test t di Student (a campioni indipendenti con correzione di Welch, o appaiati), test chi-quadro, e intervalli di confidenza. Usalo per dire se una differenza sperimentale e' significativa.",
    parameters: {
      type: 'object',
      properties: {
        test: { type: 'string', description: '"t_indipendenti", "t_appaiati", "chi_quadro", "intervallo_confidenza".' },
        gruppo1: { type: 'array', items: { type: 'number' }, description: 'Primo campione.' },
        gruppo2: { type: 'array', items: { type: 'number' }, description: 'Secondo campione.' },
        osservati: { type: 'array', items: { type: 'number' }, description: 'Frequenze osservate (chi-quadro).' },
        attesi: { type: 'array', items: { type: 'number' }, description: 'Frequenze attese (chi-quadro).' },
        confidenza: { type: 'number', description: 'Livello di confidenza (default 0.95).' }
      },
      required: ['test']
    },
    execute: function(a){
      a = a || {};
      function gammaln(x){
        var g = [76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
        var y = x, tmp = x + 5.5;
        tmp -= (x + 0.5) * Math.log(tmp);
        var ser = 1.000000000190015;
        for(var j = 0; j < 6; j++) ser += g[j] / ++y;
        return -tmp + Math.log(2.5066282746310005 * ser / x);
      }
      function betacf(p, q, x){
        var MAX = 300, EPS = 3e-12, FPMIN = 1e-300;
        var qab = p + q, qap = p + 1, qam = p - 1, cc = 1, d = 1 - qab * x / qap;
        if(Math.abs(d) < FPMIN) d = FPMIN;
        d = 1 / d; var h = d;
        for(var m = 1; m <= MAX; m++){
          var m2 = 2 * m;
          var aa = m * (q - m) * x / ((qam + m2) * (p + m2));
          d = 1 + aa * d; if(Math.abs(d) < FPMIN) d = FPMIN;
          cc = 1 + aa / cc; if(Math.abs(cc) < FPMIN) cc = FPMIN;
          d = 1 / d; h *= d * cc;
          aa = -(p + m) * (qab + m) * x / ((p + m2) * (qap + m2));
          d = 1 + aa * d; if(Math.abs(d) < FPMIN) d = FPMIN;
          cc = 1 + aa / cc; if(Math.abs(cc) < FPMIN) cc = FPMIN;
          d = 1 / d; var del = d * cc; h *= del;
          if(Math.abs(del - 1) < EPS) break;
        }
        return h;
      }
      function betai(p, q, x){   // beta incompleta regolarizzata
        if(x <= 0) return 0; if(x >= 1) return 1;
        var bt = Math.exp(gammaln(p + q) - gammaln(p) - gammaln(q) + p * Math.log(x) + q * Math.log(1 - x));
        return (x < (p + 1) / (p + q + 2)) ? bt * betacf(p, q, x) / p : 1 - bt * betacf(q, p, 1 - x) / q;
      }
      function pFromT(t, df){ return betai(df / 2, 0.5, df / (df + t * t)); }   // bilaterale
      function gammap(s, x){    // gamma incompleta regolarizzata inferiore
        if(x <= 0) return 0;
        if(x < s + 1){
          var ap = s, sum = 1 / s, del = sum;
          for(var n = 1; n < 500; n++){ ap++; del *= x / ap; sum += del; if(Math.abs(del) < Math.abs(sum) * 1e-14) break; }
          return sum * Math.exp(-x + s * Math.log(x) - gammaln(s));
        }
        var b = x + 1 - s, c2 = 1e300, d2 = 1 / b, h = d2;
        for(var i = 1; i < 500; i++){
          var an = -i * (i - s);
          b += 2; d2 = an * d2 + b; if(Math.abs(d2) < 1e-300) d2 = 1e-300;
          c2 = b + an / c2; if(Math.abs(c2) < 1e-300) c2 = 1e-300;
          d2 = 1 / d2; var de = d2 * c2; h *= de;
          if(Math.abs(de - 1) < 1e-14) break;
        }
        return 1 - Math.exp(-x + s * Math.log(x) - gammaln(s)) * h;
      }
      function stats(v){
        var n = v.length, m = v.reduce(function(p, q){ return p + q; }, 0) / n;
        var s2 = v.reduce(function(p, q){ return p + (q - m) * (q - m); }, 0) / (n - 1);
        return { n:n, media:m, var:s2, sd:Math.sqrt(s2) };
      }
      var test = String(a.test || '').toLowerCase();
      var giudizio = function(p){
        return p < 0.001 ? 'differenza altamente significativa (p < 0.001)'
             : p < 0.01 ? 'differenza molto significativa (p < 0.01)'
             : p < 0.05 ? 'differenza significativa (p < 0.05)'
             : 'differenza NON significativa (p ≥ 0.05): i dati non permettono di rifiutare l\'ipotesi nulla';
      };
      if(test === 't_indipendenti'){
        var g1 = (a.gruppo1 || []).map(Number), g2 = (a.gruppo2 || []).map(Number);
        if(g1.length < 2 || g2.length < 2) return { ok:false, error:'servono almeno 2 valori per gruppo' };
        var s1 = stats(g1), s2b = stats(g2);
        var se = Math.sqrt(s1.var / s1.n + s2b.var / s2b.n);
        if(se === 0) return { ok:false, error:'varianza nulla in entrambi i gruppi' };
        var t = (s1.media - s2b.media) / se;
        // gradi di liberta' di Welch-Satterthwaite
        var df = Math.pow(s1.var / s1.n + s2b.var / s2b.n, 2) /
                 (Math.pow(s1.var / s1.n, 2) / (s1.n - 1) + Math.pow(s2b.var / s2b.n, 2) / (s2b.n - 1));
        var p = pFromT(t, df);
        var sp = Math.sqrt(((s1.n - 1) * s1.var + (s2b.n - 1) * s2b.var) / (s1.n + s2b.n - 2));
        return { ok:true, test:'t di Welch (campioni indipendenti, varianze non assunte uguali)',
                 gruppo1:{ n:s1.n, media:+s1.media.toPrecision(6), sd:+s1.sd.toPrecision(6) },
                 gruppo2:{ n:s2b.n, media:+s2b.media.toPrecision(6), sd:+s2b.sd.toPrecision(6) },
                 differenza_medie:+(s1.media - s2b.media).toPrecision(6),
                 t:+t.toFixed(4), gradi_liberta:+df.toFixed(3), p_value:+p.toPrecision(5),
                 cohen_d: sp ? +((s1.media - s2b.media) / sp).toFixed(4) : null,
                 significativo: p < 0.05, giudizio: giudizio(p) };
      }
      if(test === 't_appaiati'){
        var p1 = (a.gruppo1 || []).map(Number), p2 = (a.gruppo2 || []).map(Number);
        if(p1.length !== p2.length || p1.length < 2) return { ok:false, error:'i due gruppi devono avere la stessa lunghezza (>= 2)' };
        var d = p1.map(function(v, i){ return v - p2[i]; }), sd = stats(d);
        if(sd.sd === 0) return { ok:false, error:'le differenze sono tutte identiche' };
        var tp = sd.media / (sd.sd / Math.sqrt(sd.n)), dfp = sd.n - 1, pp = pFromT(tp, dfp);
        return { ok:true, test:'t per campioni appaiati', n_coppie:sd.n,
                 differenza_media:+sd.media.toPrecision(6), sd_differenze:+sd.sd.toPrecision(6),
                 t:+tp.toFixed(4), gradi_liberta:dfp, p_value:+pp.toPrecision(5),
                 significativo: pp < 0.05, giudizio: giudizio(pp) };
      }
      if(test === 'chi_quadro'){
        var o = (a.osservati || []).map(Number), e = (a.attesi || []).map(Number);
        if(o.length < 2 || o.length !== e.length) return { ok:false, error:'osservati e attesi devono avere la stessa lunghezza (>= 2)' };
        if(e.some(function(v){ return v <= 0; })) return { ok:false, error:'le frequenze attese devono essere positive' };
        var x2 = 0;
        for(var i2 = 0; i2 < o.length; i2++) x2 += Math.pow(o[i2] - e[i2], 2) / e[i2];
        var dfc = o.length - 1, pc = 1 - gammap(dfc / 2, x2 / 2);
        return { ok:true, test:'chi-quadro di bonta\' di adattamento',
                 chi_quadro:+x2.toFixed(4), gradi_liberta:dfc, p_value:+pc.toPrecision(5),
                 significativo: pc < 0.05,
                 giudizio: pc < 0.05 ? 'gli osservati si discostano significativamente dagli attesi'
                                     : 'nessuno scostamento significativo dagli attesi',
                 avviso: e.some(function(v){ return v < 5; }) ? 'attenzione: alcune frequenze attese sono < 5, il test perde affidabilita\'' : undefined };
      }
      if(test === 'intervallo_confidenza'){
        var v2 = (a.gruppo1 || []).map(Number);
        if(v2.length < 2) return { ok:false, error:'servono almeno 2 valori in gruppo1' };
        var st = stats(v2), conf = a.confidenza !== undefined ? a.confidenza : 0.95;
        // t critico per bisezione sulla CDF
        var lo = 0, hi = 100, target = 1 - conf;
        for(var k = 0; k < 200; k++){ var mid = (lo + hi) / 2; if(pFromT(mid, st.n - 1) > target) lo = mid; else hi = mid; }
        var tc = (lo + hi) / 2, err = tc * st.sd / Math.sqrt(st.n);
        return { ok:true, n:st.n, media:+st.media.toPrecision(6), sd:+st.sd.toPrecision(6),
                 errore_standard:+(st.sd / Math.sqrt(st.n)).toPrecision(6),
                 confidenza:conf, t_critico:+tc.toFixed(4),
                 margine_errore:+err.toPrecision(6),
                 intervallo:[+(st.media - err).toPrecision(6), +(st.media + err).toPrecision(6)],
                 interpretazione:'con probabilita\' del ' + (conf * 100) + '% la media vera cade in questo intervallo' };
      }
      return { ok:false, error:'test non riconosciuto', disponibili:['t_indipendenti','t_appaiati','chi_quadro','intervallo_confidenza'] };
    }
  },
  {
    name: 'cristallografia',
    description: "Cristallografia e stato solido: legge di Bragg, densita' da cella elementare, fattore di impacchettamento, e relazione fra parametro di cella e raggio atomico per le celle cubiche.",
    parameters: {
      type: 'object',
      properties: {
        calcolo: { type: 'string', description: '"bragg", "densita_cella", "impacchettamento".' },
        lambda_pm: { type: 'number', description: 'Lunghezza d\'onda dei raggi X in pm (Cu Kα = 154.18).' },
        d_pm: { type: 'number', description: 'Distanza interplanare in pm.' },
        theta_gradi: { type: 'number', description: 'Angolo di Bragg in gradi.' },
        n: { type: 'number', description: 'Ordine di diffrazione (default 1).' },
        tipo_cella: { type: 'string', description: '"sc" (semplice), "bcc" (corpo centrato), "fcc" (facce centrate).' },
        a_pm: { type: 'number', description: 'Parametro di cella in pm.' },
        massa_molare: { type: 'number', description: 'Massa molare in g/mol.' }
      },
      required: ['calcolo']
    },
    execute: function(a){
      a = a || {}; var c = String(a.calcolo || '').toLowerCase(), NA = 6.02214076e23;
      var ATOMI = { sc:1, bcc:2, fcc:4 };
      if(c === 'bragg'){
        var n = a.n || 1;
        if(a.lambda_pm !== undefined && a.d_pm !== undefined){
          var sin = n * a.lambda_pm / (2 * a.d_pm);
          if(Math.abs(sin) > 1) return { ok:false, error:'nessuna riflessione possibile: sinθ = ' + sin.toFixed(3) + ' > 1' };
          return { ok:true, n:n, lambda_pm:a.lambda_pm, d_pm:a.d_pm,
                   theta_gradi:+(Math.asin(sin) * 180 / Math.PI).toFixed(4),
                   due_theta_gradi:+(2 * Math.asin(sin) * 180 / Math.PI).toFixed(4),
                   formula:'nλ = 2d·sinθ' };
        }
        if(a.lambda_pm !== undefined && a.theta_gradi !== undefined){
          var d = n * a.lambda_pm / (2 * Math.sin(a.theta_gradi * Math.PI / 180));
          return { ok:true, n:n, d_pm:+d.toFixed(3), formula:'d = nλ/(2·sinθ)' };
        }
        return { ok:false, error:'servono lambda_pm piu\' d_pm oppure theta_gradi' };
      }
      if(c === 'densita_cella'){
        var Z = ATOMI[String(a.tipo_cella || '').toLowerCase()];
        if(!Z || a.a_pm === undefined || a.massa_molare === undefined)
          return { ok:false, error:'servono tipo_cella (sc/bcc/fcc), a_pm e massa_molare' };
        var aCm = a.a_pm * 1e-10, V = Math.pow(aCm, 3);
        var rho = Z * a.massa_molare / (NA * V);
        return { ok:true, tipo_cella:a.tipo_cella, atomi_per_cella:Z,
                 a_pm:a.a_pm, volume_cella_cm3:+V.toExponential(5),
                 densita_g_cm3:+rho.toPrecision(6),
                 formula:'ρ = Z·M/(N_A·a³)' };
      }
      if(c === 'impacchettamento'){
        var tc = String(a.tipo_cella || '').toLowerCase();
        var dati = {
          sc:{ atomi:1, APF:0.5236, relazione:'a = 2r', numero_coordinazione:6 },
          bcc:{ atomi:2, APF:0.6802, relazione:'a = 4r/√3', numero_coordinazione:8 },
          fcc:{ atomi:4, APF:0.7405, relazione:'a = 4r/√2 = 2√2·r', numero_coordinazione:12 }
        };
        var dd = dati[tc];
        if(!dd) return { ok:false, error:'tipo_cella non riconosciuto', disponibili:Object.keys(dati) };
        var out = { ok:true, tipo_cella:tc, atomi_per_cella:dd.atomi,
                    fattore_impacchettamento:dd.APF, percento_spazio_occupato:+(dd.APF * 100).toFixed(2),
                    relazione_a_r:dd.relazione, numero_coordinazione:dd.numero_coordinazione };
        if(a.a_pm !== undefined){
          out.raggio_atomico_pm = tc === 'sc' ? +(a.a_pm / 2).toFixed(2)
            : tc === 'bcc' ? +(a.a_pm * Math.sqrt(3) / 4).toFixed(2)
            : +(a.a_pm * Math.sqrt(2) / 4).toFixed(2);
        }
        return out;
      }
      return { ok:false, error:'calcolo non riconosciuto', disponibili:['bragg','densita_cella','impacchettamento'] };
    }
  },
  {
    name: 'bilancia_equazione',
    description: "Bilancia un'equazione chimica calcolando i coefficienti stechiometrici esatti. Usalo SEMPRE per bilanciare, non farlo a mente. Esempio di input: \"C3H8 + O2 -> CO2 + H2O\".",
    parameters: {
      type: 'object',
      properties: {
        equazione: { type: 'string', description: 'Equazione non bilanciata, con "+" fra le specie e "->" (oppure "=") fra reagenti e prodotti.' }
      },
      required: ['equazione']
    },
    execute: function(a){
      var eq = (a && a.equazione || '').trim();
      var sides = eq.split(/->|=>|→|=/);
      if(sides.length !== 2) return { ok:false, error:'serve una freccia fra reagenti e prodotti, es. "H2 + O2 -> H2O"' };
      var split = function(s){ return s.split('+').map(function(x){ return x.trim(); }).filter(Boolean); };
      var L = split(sides[0]), R = split(sides[1]);
      if(!L.length || !R.length) return { ok:false, error:'reagenti o prodotti mancanti' };
      var species = L.concat(R), counts = [], elements = {};
      for(var i = 0; i < species.length; i++){
        // tolgo un eventuale coefficiente gia' presente: lo ricalcolo io
        var f = species[i].replace(/^\s*\d+\s*/, '');
        var c = parseFormula(f);
        if(!c) return { ok:false, error:'formula non interpretabile: ' + species[i] };
        counts.push(c);
        for(var e in c) elements[e] = true;
      }
      var els = Object.keys(elements);
      var rows = els.map(function(el){
        return species.map(function(_, idx){
          var n = counts[idx][el] || 0;
          return idx < L.length ? n : -n;      // prodotti col segno opposto
        });
      });
      var x = _nullSpaceIntegers(rows, species.length);
      if(!x) return { ok:false, error:'equazione non bilanciabile con queste specie (controlla le formule o se ne manca una)' };
      var fmt = function(off, arr){
        return arr.map(function(s, i){
          var k = x[off + i];
          return (k === 1 ? '' : k + ' ') + s.replace(/^\s*\d+\s*/, '');
        }).join(' + ');
      };
      var bilanciata = fmt(0, L) + ' → ' + fmt(L.length, R);
      // verifica: ogni elemento deve tornare da entrambe le parti
      var verifica = {};
      els.forEach(function(el){
        var sx = 0, dx = 0;
        for(var i2 = 0; i2 < species.length; i2++){
          var n2 = (counts[i2][el] || 0) * x[i2];
          if(i2 < L.length) sx += n2; else dx += n2;
        }
        verifica[el] = { reagenti: sx, prodotti: dx, ok: sx === dx };
      });
      return {
        ok: true, equazione_bilanciata: bilanciata,
        coefficienti: species.map(function(s, i){ return { specie: s.replace(/^\s*\d+\s*/, ''), coefficiente: x[i] }; }),
        verifica_atomi: verifica
      };
    }
  },
  {
    name: 'stechiometria',
    description: "Risolve un problema stechiometrico: da una quantita' di un reagente calcola quella di un prodotto, usando i coefficienti di un'equazione bilanciata. Bilancia prima con bilancia_equazione.",
    parameters: {
      type: 'object',
      properties: {
        equazione: { type: 'string', description: 'Equazione (verra\' bilanciata automaticamente).' },
        specie_nota: { type: 'string', description: 'Formula della specie di cui conosci la quantita\', es. "C3H8".' },
        quantita: { type: 'number', description: 'Quantita\' nota.' },
        unita: { type: 'string', description: '"mol" oppure "g".' },
        specie_richiesta: { type: 'string', description: 'Formula della specie da calcolare, es. "CO2".' }
      },
      required: ['equazione', 'specie_nota', 'quantita', 'specie_richiesta']
    },
    execute: function(a){
      a = a || {};
      var bal = toolByName('bilancia_equazione').execute({ equazione: a.equazione });
      if(!bal.ok) return bal;
      var find = function(f){
        var norm = String(f).replace(/\s/g, '');
        for(var i = 0; i < bal.coefficienti.length; i++)
          if(bal.coefficienti[i].specie.replace(/\s/g, '') === norm) return bal.coefficienti[i];
        return null;
      };
      var A = find(a.specie_nota), B = find(a.specie_richiesta);
      if(!A) return { ok:false, error:'specie non presente nell\'equazione: ' + a.specie_nota };
      if(!B) return { ok:false, error:'specie non presente nell\'equazione: ' + a.specie_richiesta };
      var mmA = null, mmB = null;
      var cA = parseFormula(A.specie), cB = parseFormula(B.specie), k;
      if(cA){ mmA = 0; for(k in cA) mmA += ATOMIC_MASS[k] * cA[k]; }
      if(cB){ mmB = 0; for(k in cB) mmB += ATOMIC_MASS[k] * cB[k]; }
      var unita = (a.unita || 'mol').toLowerCase();
      var molA = unita === 'g' ? (mmA ? a.quantita / mmA : null) : a.quantita;
      if(molA === null) return { ok:false, error:'non riesco a calcolare la massa molare di ' + A.specie };
      var molB = molA * (B.coefficiente / A.coefficiente);
      return {
        ok: true,
        equazione_bilanciata: bal.equazione_bilanciata,
        rapporto_molare: B.coefficiente + ':' + A.coefficiente + ' (' + B.specie + ':' + A.specie + ')',
        moli_note: +molA.toFixed(6), moli_richieste: +molB.toFixed(6),
        massa_richiesta_g: mmB ? +(molB * mmB).toFixed(4) : null,
        massa_molare_nota: mmA ? +mmA.toFixed(4) : null,
        massa_molare_richiesta: mmB ? +mmB.toFixed(4) : null
      };
    }
  },
  {
    name: 'cerca_pubchem',
    description: "Recupera i DATI REALI di un composto dal database PubChem (NIH): formula, massa molecolare, SMILES, nome IUPAC, XLogP, TPSA, donatori/accettori di legame idrogeno, legami ruotabili. USA SEMPRE questo strumento prima di citare proprieta' numeriche di una molecola, invece di andare a memoria.",
    parameters: {
      type: 'object',
      properties: {
        nome: { type: 'string', description: 'Nome del composto (italiano o inglese) oppure formula, es. "caffeina", "aspirin", "C9H8O4".' }
      },
      required: ['nome']
    },
    execute: function(args){
      var nome = (args && args.nome || '').trim();
      if(!nome) return Promise.resolve({ ok:false, error:'nome mancante' });
      var DESC = 'MolecularFormula,MolecularWeight,IUPACName,XLogP,TPSA,HBondDonorCount,HBondAcceptorCount,RotatableBondCount,Charge';
      // PubChem ha rinominato CanonicalSMILES in SMILES: provo prima il nome
      // nuovo, poi quello storico, e solo come ultima spiaggia rinuncio allo
      // SMILES — cosi' i descrittori (XLogP, TPSA, HBD/HBA) non si perdono per
      // colpa di un singolo campo rinominato.
      var TENTATIVI = ['SMILES,' + DESC, 'CanonicalSMILES,' + DESC, DESC];
      var base = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/' + encodeURIComponent(nome) + '/property/';
      function ask(list){
        return fetch(base + list + '/JSON').then(function(r){
          if(!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        });
      }
      function tryFrom(i){
        return ask(TENTATIVI[i]).catch(function(e){
          if(i + 1 < TENTATIVI.length) return tryFrom(i + 1);
          throw e;
        });
      }
      return tryFrom(0)
        .then(function(j){
          var p = j && j.PropertyTable && j.PropertyTable.Properties && j.PropertyTable.Properties[0];
          if(!p) return { ok:false, error:'composto non trovato su PubChem: ' + nome };
          return {
            ok: true, fonte: 'PubChem (NIH)', query: nome, cid: p.CID,
            formula: p.MolecularFormula, massa_molecolare: p.MolecularWeight,
            smiles: p.CanonicalSMILES || p.SMILES || null, nome_iupac: p.IUPACName || null,
            xlogp: (p.XLogP !== undefined ? p.XLogP : null), tpsa: (p.TPSA !== undefined ? p.TPSA : null),
            donatori_H: (p.HBondDonorCount !== undefined ? p.HBondDonorCount : null),
            accettori_H: (p.HBondAcceptorCount !== undefined ? p.HBondAcceptorCount : null),
            legami_ruotabili: (p.RotatableBondCount !== undefined ? p.RotatableBondCount : null),
            carica: (p.Charge !== undefined ? p.Charge : null)
          };
        })
        .catch(function(e){ return { ok:false, error:'PubChem non raggiungibile: ' + (e && e.message) }; });
    }
  },
  {
    name: 'massa_molecolare',
    description: 'Calcola la massa molecolare esatta da una formula bruta, con composizione percentuale per elemento. Gestisce parentesi e idrati, es. "C9H8O4", "Ca3(PO4)2", "CuSO4.5H2O".',
    parameters: {
      type: 'object',
      properties: { formula: { type: 'string', description: 'Formula bruta del composto.' } },
      required: ['formula']
    },
    execute: function(args){
      var f = (args && args.formula || '').trim();
      var c = parseFormula(f);
      if(!c) return { ok:false, error:'formula non interpretabile (o elemento sconosciuto): ' + f };
      var mm = 0, k;
      for(k in c) mm += ATOMIC_MASS[k] * c[k];
      var comp = {};
      for(k in c) comp[k] = { atomi: c[k], percento_massa: +(100 * ATOMIC_MASS[k] * c[k] / mm).toFixed(2) };
      return { ok:true, formula:f, massa_molecolare:+mm.toFixed(4), unita:'g/mol', composizione:comp };
    }
  },
  {
    name: 'valuta_druglikeness',
    description: "Applica le regole di Lipinski (Rule of Five) e Veber a valori numerici gia' noti, per dire se un composto e' drug-like. Recupera prima i valori con cerca_pubchem, poi passali qui.",
    parameters: {
      type: 'object',
      properties: {
        massa_molecolare: { type: 'number', description: 'MW in g/mol' },
        logp: { type: 'number', description: 'LogP / XLogP' },
        donatori_H: { type: 'number', description: 'Donatori di legame idrogeno' },
        accettori_H: { type: 'number', description: 'Accettori di legame idrogeno' },
        tpsa: { type: 'number', description: 'Area polare topologica in Å²' },
        legami_ruotabili: { type: 'number', description: 'Numero di legami ruotabili' }
      },
      required: ['massa_molecolare']
    },
    execute: function(a){
      a = a || {};
      var v = [], lip = [];
      function chk(cond, txt){ if(cond !== null) { lip.push({ regola: txt, rispettata: cond }); if(!cond) v.push(txt); } }
      chk(a.massa_molecolare != null ? a.massa_molecolare <= 500 : null, 'MW ≤ 500');
      chk(a.logp != null ? a.logp <= 5 : null, 'LogP ≤ 5');
      chk(a.donatori_H != null ? a.donatori_H <= 5 : null, 'donatori H ≤ 5');
      chk(a.accettori_H != null ? a.accettori_H <= 10 : null, 'accettori H ≤ 10');
      var veber = [];
      if(a.tpsa != null) veber.push({ regola: 'TPSA ≤ 140 Å²', rispettata: a.tpsa <= 140 });
      if(a.legami_ruotabili != null) veber.push({ regola: 'legami ruotabili ≤ 10', rispettata: a.legami_ruotabili <= 10 });
      return {
        ok: true, lipinski: lip, violazioni_lipinski: v.length, dettaglio_violazioni: v,
        veber: veber,
        verdetto: v.length === 0 ? 'drug-like: nessuna violazione di Lipinski'
                : v.length === 1 ? 'accettabile: 1 violazione (Lipinski ne tollera 1)'
                : 'non drug-like per via orale: ' + v.length + ' violazioni',
        nota: 'Regole empiriche per la biodisponibilita\' orale, non una previsione di attivita\'.'
      };
    }
  },
  {
    name: 'converti_unita',
    description: 'Converte un valore fra unita\' di misura (energia, lunghezza, massa, pressione, volume, temperatura). Usalo invece di fare la conversione a mente.',
    parameters: {
      type: 'object',
      properties: {
        valore: { type: 'number', description: 'Il valore numerico da convertire.' },
        da: { type: 'string', description: 'Unita\' di partenza, es. "kcal/mol", "nm", "atm", "C".' },
        a:  { type: 'string', description: 'Unita\' di arrivo, es. "kJ/mol", "A", "Pa", "K".' }
      },
      required: ['valore', 'da', 'a']
    },
    execute: function(a){
      var val = Number(a && a.valore), da = (a && a.da || '').trim(), to = (a && a.a || '').trim();
      if(!isFinite(val)) return { ok:false, error:'valore non numerico' };
      var norm = function(u){ return u.replace(/µ/g,'u').replace(/Å/gi,'A').replace(/°/g,'').replace(/\^/g,''); };
      da = norm(da); to = norm(to);
      if(['K','C','F'].indexOf(da) >= 0 && ['K','C','F'].indexOf(to) >= 0){
        var kelvin = da === 'K' ? val : da === 'C' ? val + 273.15 : (val - 32) * 5/9 + 273.15;
        var out = to === 'K' ? kelvin : to === 'C' ? kelvin - 273.15 : (kelvin - 273.15) * 9/5 + 32;
        return { ok:true, valore:val, da:da, a:to, risultato:+out.toFixed(6), famiglia:'temperatura' };
      }
      for(var fam in UNIT_FAMILIES){
        var u = UNIT_FAMILIES[fam].u;
        if(u[da] !== undefined && u[to] !== undefined){
          var res = val * u[da] / u[to];
          return { ok:true, valore:val, da:da, a:to, risultato:res, famiglia:fam };
        }
      }
      return { ok:false, error:'unita\' non riconosciute o di famiglie diverse: ' + da + ' -> ' + to,
               famiglie_disponibili: Object.keys(UNIT_FAMILIES) };
    }
  },
  {
    name: 'costante_fisica',
    description: 'Restituisce il valore ufficiale di una costante fisica o chimica fondamentale (CODATA/SI).',
    parameters: {
      type: 'object',
      properties: { nome: { type: 'string', description: 'es. "costante di Avogadro", "costante dei gas", "carica elementare".' } },
      required: ['nome']
    },
    execute: function(a){
      var q = (a && a.nome || '').toLowerCase()
        .replace(/[àá]/g,'a').replace(/[èé]/g,'e').replace(/[ìí]/g,'i')
        .replace(/[òó]/g,'o').replace(/[ùú]/g,'u').replace(/['’]/g,' ')
        .replace(/[^a-z0-9_∞ ]/g,' ').replace(/\s+/g,' ').trim();
      function risp(k){
        return { ok:true, costante:k, valore:PHYS_CONST[k].v,
                 unita:PHYS_CONST[k].u, nota:PHYS_CONST[k].note };
      }
      /* Articoli e preposizioni non distinguono niente: "massa dell'elettrone"
         e "massa elettrone" sono la stessa domanda, e senza toglierli la
         prima non trovava niente. */
      var VUOTE = { di:1, del:1, dell:1, della:1, dello:1, dei:1, degli:1, delle:1,
                    la:1, il:1, lo:1, le:1, un:1, una:1, uno:1, a:1, in:1, per:1 };
      function utili(t){
        return t.split(' ').filter(function(w){ return w && !VUOTE[w]; });
      }
      var qp = utili(q);
      if(!qp.length) return { ok:false, error:'nome mancante', disponibili:Object.keys(PHYS_CONST) };

      // 1. corrispondenza esatta
      if(PHYS_CONST[q]) return risp(q);
      // 2. simbolo, che e' come una costante si scrive davvero (R, k, h, c…)
      if(PHYS_SIMBOLI[q] && PHYS_CONST[PHYS_SIMBOLI[q]]) return risp(PHYS_SIMBOLI[q]);

      /* 3. tutte le parole significative della domanda devono comparire nel
         nome. Si raccolgono TUTTE le candidate e si risponde solo se e' una
         sola: prima si rispondeva con la prima trovata, e "costante" — che
         corrisponde a cinque voci — restituiva Avogadro senza dirlo. */
      var cand = [], k;
      for(k in PHYS_CONST){
        var kp = utili(k);
        var tutte = qp.every(function(w){
          return kp.some(function(x){ return x === w || (w.length >= 4 && x.indexOf(w) === 0); });
        });
        if(tutte) cand.push(k);
      }
      // 4. solo da 4 caratteri in su si scende alla sottostringa: sotto quella
      //    soglia una lettera sola pesca a caso (era il bug di "R" e "k").
      if(!cand.length && q.length >= 4){
        for(k in PHYS_CONST){ if(k.indexOf(q) >= 0 || q.indexOf(k) >= 0) cand.push(k); }
      }
      if(cand.length === 1) return risp(cand[0]);
      if(cand.length > 1)
        return { ok:false, error:'nome ambiguo: "' + q + '" corrisponde a ' + cand.length +
                 ' costanti, precisa quale', candidate:cand };
      return { ok:false,
               error: q.length < 4
                 ? 'nome troppo corto per essere sicuro: usa il nome per esteso (es. "costante dei gas") o un simbolo riconosciuto (R, k, h, c, e, F, NA)'
                 : 'costante non trovata',
               disponibili: Object.keys(PHYS_CONST) };
    }
  },
  {
    name: 'cerca_letteratura',
    description: "Cerca articoli scientifici reali su PubMed (NIH) e restituisce titolo, rivista, anno, autori e PMID. Usalo quando serve una fonte, quando l'utente chiede 'cosa dice la letteratura', o per verificare un'affermazione prima di darla per buona.",
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Termini di ricerca, meglio se in inglese, es. "aspirin COX-1 inhibition mechanism".' },
        max: { type: 'number', description: 'Quanti articoli restituire (1-8, default 5).' }
      },
      required: ['query']
    },
    execute: function(a){
      var q = (a && a.query || '').trim();
      if(!q) return Promise.resolve({ ok:false, error:'query mancante' });
      var n = Math.max(1, Math.min(8, a.max || 5));
      var E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
      return fetch(E + 'esearch.fcgi?db=pubmed&retmode=json&retmax=' + n + '&term=' + encodeURIComponent(q))
        .then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function(j){
          var ids = j && j.esearchresult && j.esearchresult.idlist || [];
          if(!ids.length) return { ok:true, query:q, totale:0, articoli:[], nota:'nessun articolo trovato su PubMed' };
          return fetch(E + 'esummary.fcgi?db=pubmed&retmode=json&id=' + ids.join(','))
            .then(function(r2){ if(!r2.ok) throw new Error('HTTP ' + r2.status); return r2.json(); })
            .then(function(s){
              var res = s && s.result || {};
              var arts = ids.map(function(id){
                var d = res[id] || {};
                var au = (d.authors || []).slice(0, 3).map(function(x){ return x.name; });
                if((d.authors || []).length > 3) au.push('et al.');
                return {
                  pmid: id, titolo: d.title || null, autori: au.join(', ') || null,
                  rivista: d.fulljournalname || d.source || null,
                  anno: (d.pubdate || '').slice(0, 4) || null,
                  doi: (d.elocationid || '').replace(/^doi:\s*/i, '') || null,
                  url: 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/'
                };
              });
              return { ok:true, fonte:'PubMed (NIH)', query:q,
                       totale: parseInt((j.esearchresult && j.esearchresult.count) || arts.length, 10),
                       articoli: arts };
            });
        })
        .catch(function(e){ return { ok:false, error:'PubMed non raggiungibile: ' + (e && e.message) }; });
    }
  },
  {
    name: 'ricorda',
    description: "Salva in modo permanente un fatto sull'utente o sul suo percorso di studio (es. 'sta preparando l'esame di Chimica Organica 2', 'fatica con i meccanismi SN1/SN2', 'preferisce spiegazioni brevi'). Usalo di tua iniziativa quando emerge qualcosa di utile da ricordare nelle sessioni future. Non salvare dati sensibili.",
    parameters: {
      type: 'object',
      properties: {
        fatto: { type: 'string', description: 'Il fatto da ricordare, in una frase breve.' },
        categoria: { type: 'string', description: 'Es. "esame", "difficolta", "preferenza", "obiettivo".' }
      },
      required: ['fatto']
    },
    execute: function(a){
      var f = (a && a.fatto || '').trim();
      if(!f) return { ok:false, error:'fatto mancante' };
      var mem = loadMemory();
      // evito di riscrivere lo stesso fatto ad ogni sessione
      var dup = mem.filter(function(m){ return m.fatto.toLowerCase() === f.toLowerCase(); });
      if(dup.length) return { ok:true, gia_presente:true, fatto:f, totale_ricordi:mem.length };
      mem.push({ fatto: f, categoria: (a.categoria || 'generale'), quando: new Date().toISOString().slice(0, 10) });
      if(mem.length > MAX_MEMORIE) mem = mem.slice(-MAX_MEMORIE);
      saveMemory(mem);
      return { ok:true, salvato:f, totale_ricordi:mem.length };
    }
  },
  {
    name: 'ricordi',
    description: "Elenca cio' che hai gia' memorizzato sull'utente. Serve anche per dimenticare: passa 'dimentica' con il testo del ricordo da rimuovere.",
    parameters: {
      type: 'object',
      properties: { dimentica: { type: 'string', description: 'Testo (anche parziale) del ricordo da eliminare.' } }
    },
    execute: function(a){
      var mem = loadMemory();
      if(a && a.dimentica){
        var q = a.dimentica.toLowerCase();
        var prima = mem.length;
        mem = mem.filter(function(m){ return m.fatto.toLowerCase().indexOf(q) < 0; });
        saveMemory(mem);
        return { ok:true, rimossi: prima - mem.length, ricordi: mem };
      }
      return { ok:true, totale: mem.length, ricordi: mem };
    }
  },
  {
    name: 'cerca_nel_database',
    description: "Interroga i database interni di BioSpecInfo: 297 reazioni di sintesi, 118 elementi, 67 amminoacidi, 143 farmaci, 36 interazioni farmacologiche, 29 potenziali redox, 39 strategie retrosintetiche, 29 vie metaboliche e 63 patologie. Sono i dati veri dell'app, curati dall'autore: usali PRIMA di rispondere a memoria su reazioni, elementi, amminoacidi o farmaci, e cita che vengono da BioSpecInfo.",
    parameters: {
      type: 'object',
      properties: {
        tipo: { type: 'string',
                enum: ['reazione','elemento','amminoacido','farmaco','interazione','redox','retrosintesi','via_metabolica','patologia'],
                description: 'Quale database interrogare.' },
        query: { type: 'string', description: 'Testo da cercare: nome, simbolo, categoria o parola chiave. Lascia vuoto per avere l\'elenco completo (troncato).' },
        max: { type: 'number', description: 'Numero massimo di risultati (default 8, massimo 25).' }
      },
      required: ['tipo']
    },
    execute: function(a){
      a = a || {};
      var tipo = String(a.tipo || '').toLowerCase();
      var q = String(a.query || '').toLowerCase().trim();
      var max = Math.max(1, Math.min(25, a.max || 8));
      // I dataset vivono nello scope globale di index.html. Se Spectra gira in
      // un'altra pagina non ci sono: lo dico invece di restituire un vuoto muto.
      function G(n){ try{ return window[n]; }catch(e){ return undefined; } }
      function match(hay){ return !q || String(hay).toLowerCase().indexOf(q) >= 0; }
      // Ordina per pertinenza: la corrispondenza esatta prima di quella parziale.
      // Senza questo, cercare "oro" restituiva "Boro" prima di "Oro".
      function perTinenza(arr, campi){
        if(!q) return arr;
        var score = function(x){
          var best = 3;
          for(var i = 0; i < campi.length; i++){
            var v = String(campi[i](x) || '').toLowerCase();
            if(!v) continue;
            if(v === q) best = Math.min(best, 0);                    // uguale
            else if(v.indexOf(q) === 0) best = Math.min(best, 1);     // inizia con
            else if(v.indexOf(q) >= 0) best = Math.min(best, 2);      // contiene
          }
          return best;
        };
        return arr.slice().sort(function(x, y){ return score(x) - score(y); });
      }
      function taglia(arr, tot, mapper){
        return { ok:true, fonte:'database interno di BioSpecInfo', tipo:tipo, query:a.query || '(tutti)',
                 trovati:arr.length, totale_nel_database:tot,
                 risultati:arr.slice(0, max).map(mapper),
                 nota: arr.length > max ? 'mostrati i primi ' + max + ' di ' + arr.length + ': restringi la ricerca per vederne altri' : undefined };
      }
      if(tipo === 'reazione'){
        var RX = G('RXN');
        if(!RX) return { ok:false, error:'database reazioni non disponibile in questa pagina' };
        var CAT = { cc:'formazione C–C', ox:'ossidazione', red:'riduzione', sub:'sostituzione',
                    add:'addizione', eli:'eliminazione', ar:'aromatica', rear:'trasposizione',
                    prot:'gruppi protettori', het:'eterocicli', cat:'catalisi', pol:'polimerizzazione' };
        var rr = RX.filter(function(x){ return match(x.t) || match(x.it) || match(x.d) || match(CAT[x.c] || x.c); });
        rr = perTinenza(rr, [function(x){return x.t;}, function(x){return x.it;}]);
        return taglia(rr, RX.length, function(x){
          return { nome:x.t, categoria:CAT[x.c] || x.c, descrizione:x.d, condizioni:x.cond };
        });
      }
      if(tipo === 'elemento'){
        var EL = G('ELEMENTS');
        if(!EL) return { ok:false, error:'tavola periodica non disponibile in questa pagina' };
        var ee = EL.filter(function(x){
          return !q || String(x[1]).toLowerCase() === q || match(x[2]) || String(x[0]) === q;
        });
        ee = perTinenza(ee, [function(x){return x[1];}, function(x){return x[2];}]);
        return taglia(ee, EL.length, function(x){
          return { numero_atomico:x[0], simbolo:x[1], nome:x[2], massa_atomica:x[3],
                   periodo:x[4], gruppo:x[5], stati_ossidazione:x[7],
                   configurazione_elettronica:x[8], elettronegativita_pauling:x[9],
                   raggio_atomico_pm:x[10], energia_ionizzazione_eV:x[11],
                   punto_fusione_C:x[12], note:x[13] };
        });
      }
      if(tipo === 'amminoacido'){
        var AA = G('AA_DATA');
        if(!AA) return { ok:false, error:'database amminoacidi non disponibile in questa pagina' };
        var aa = AA.filter(function(x){
          return !q || match(x.name) || String(x.code1).toLowerCase() === q ||
                 String(x.code3).toLowerCase() === q || match(x.cat) || match(x.desc);
        });
        aa = perTinenza(aa, [function(x){return x.code1;}, function(x){return x.code3;}, function(x){return x.name;}]);
        return taglia(aa, AA.length, function(x){
          return { nome:x.name, codice_3:x.code3, codice_1:x.code1, categoria:x.cat,
                   massa:x.mw, pKa_COOH:x.pKa1, pKa_NH3:x.pKa2, pKa_catena_laterale:x.pKaR,
                   smiles:x.smi, carica:x.charge, proprieta:x.prop, descrizione:x.desc };
        });
      }
      if(tipo === 'farmaco'){
        var FD = G('FARM_DATA');
        if(!FD) return { ok:false, error:'database farmaci non disponibile in questa pagina' };
        var ff = FD.filter(function(x){ return match(x.name) || match(x.cat) || match(x.classe) || match(x.indicaz) || match(x.moa); });
        ff = perTinenza(ff, [function(x){return x.name;}, function(x){return x.classe;}, function(x){return x.cat;}]);
        return taglia(ff, FD.length, function(x){
          return { nome:x.name, categoria:x.cat, classe:x.classe, massa_molecolare:x.mw, smiles:x.smi,
                   meccanismo_azione:x.moa, indicazioni:x.indicaz, effetti_avversi:x.effetti };
        });
      }
      if(tipo === 'interazione'){
        var DI = G('DI_DB');
        if(!DI) return { ok:false, error:'database interazioni non disponibile in questa pagina' };
        var ii = DI.filter(function(x){ return match(x.d1) || match(x.d2) || match(x.sev) || match(x.effetto); });
        return taglia(ii, DI.length, function(x){
          return { farmaco_1:x.d1, farmaco_2:x.d2, gravita:x.sev, meccanismo:x.mecco, effetto:x.effetto };
        });
      }
      if(tipo === 'redox'){
        var RD = G('REDOX_DATA');
        if(!RD) return { ok:false, error:'tabella redox non disponibile in questa pagina' };
        var dd = RD.filter(function(x){ return match(x.reaction) || match(x.cat); });
        return taglia(dd, RD.length, function(x){
          return { semireazione:x.reaction, E_standard_V:x.E, carattere:x.cat };
        });
      }
      if(tipo === 'retrosintesi'){
        var RS = G('RETRO_STRATEGIES');
        if(!RS) return { ok:false, error:'strategie retrosintetiche non disponibili in questa pagina' };
        var ss = RS.filter(function(x){ return match(x.name) || match(x.cat) || match(x.target) || match(x.disconnection); });
        return taglia(ss, RS.length, function(x){
          return { strategia:x.name, categoria:x.cat, target:x.target, disconnessione:x.disconnection,
                   sintoni:x.synthons, reagenti:x.reagents, esempio:x.example };
        });
      }
      if(tipo === 'via_metabolica'){
        var BS = G('BIO_SYN');
        if(!BS) return { ok:false, error:'vie metaboliche non disponibili in questa pagina' };
        var bb = BS.filter(function(x){ return match(x.n) || match(x.d) || match(x.c) || match(x.refs); });
        return taglia(bb, BS.length, function(x){
          return { via:x.n, categoria:x.c, descrizione:x.d, condizioni:x.cond, note_regolazione:x.refs };
        });
      }
      if(tipo === 'patologia'){
        var MD = G('MED_DB');
        if(!MD) return { ok:false, error:'database patologie non disponibile in questa pagina' };
        var mm = MD.filter(function(x){ return match(x.n) || match(x.organ) || match(x.region) || match(x.desc) || match(x.type); });
        return taglia(mm, MD.length, function(x){
          return { patologia:x.n, organo:x.organ, regione:x.region, tipo:x.type, descrizione:x.desc,
                   farmaci:(x.drugs || []).map(function(d){ return d.n + ' (' + d.cls + '): ' + d.mech; }) };
        });
      }
      return { ok:false, error:'tipo non riconosciuto',
               disponibili:['reazione','elemento','amminoacido','farmaco','interazione','redox','retrosintesi','via_metabolica','patologia'] };
    }
  },
  {
    name: 'apri_animazione',
    description: "Apre l'animazione passo-passo di un meccanismo di reazione dentro BioSpecInfo: si vedono gli elettroni spostarsi, gli intermedi e lo stato di transizione. Usalo quando spieghi uno di questi meccanismi — vedere il movimento vale piu' di una descrizione.",
    parameters: {
      type: 'object',
      properties: {
        meccanismo: { type: 'string',
                      enum: ['sn2','sn1','e2','markovnikov','diels_alder','aldol'],
                      description: 'sn2 = sostituzione nucleofila SN2; sn1 = SN1; e2 = eliminazione E2; markovnikov = addizione di HBr; diels_alder = cicloaddizione [4+2]; aldol = condensazione aldolica.' }
      },
      required: ['meccanismo']
    },
    execute: function(a){
      var NOMI = { sn2:'Sostituzione Nucleofila SN2', sn1:'Sostituzione Nucleofila SN1',
                   e2:'Eliminazione E2 (Bimolecolare)', markovnikov:'Addizione di HBr: regola di Markovnikov',
                   diels_alder:'Diels-Alder [4+2]', aldol:'Condensazione Aldolica' };
      var id = a && a.meccanismo;
      if(!NOMI[id]) return { ok:false, error:'meccanismo non disponibile', disponibili:Object.keys(NOMI) };
      if(typeof window.showMechanism !== 'function')
        return { ok:false, error:'le animazioni sono disponibili solo dalla pagina principale dell\'app' };
      try{ closeHub(); }catch(e){}
      try{ window.showMechanism(id); }catch(e){ return { ok:false, error:'non riesco ad avviare l\'animazione' }; }
      return { ok:true, label:NOMI[id], animazione:id,
               nota:'animazione avviata: descrivi all\'utente cosa sta guardando, passo per passo' };
    }
  },
  {
    name: 'stato_app',
    description: "Dice dove si trova l'utente adesso nell'app e quali sezioni e laboratori sono disponibili. Usalo quando devi decidere dove portarlo o quando l'utente dice 'qui', 'questa sezione', 'quello che sto guardando'.",
    parameters: { type: 'object', properties: {} },
    execute: function(){
      var active = null;
      try{
        var el = document.querySelector('.section.on');
        if(el) active = { id: el.id, titolo: (el.querySelector('.section-title') || {}).textContent || null };
      }catch(e){}
      return {
        ok: true,
        sezione_attiva: active,
        sezioni_navigabili: Object.keys(NAV_SECTIONS).length,
        laboratori: Object.keys(FAB_TOOLS),
        nota: 'Per aprire una sezione usa naviga_sezione; per un laboratorio usa apri_strumento.'
      };
    }
  }
);

window.BSI_AI_TOOLS = TOOLS;

/* ═══════════════════════════════════════════════════════════════════════
   L'elenco delle sezioni navigabili si prende dall'app, non da una copia
   ═══════════════════════════════════════════════════════════════════════

   NAV_SECTIONS era scritto a mano, e a mano invecchia. Al momento di
   scrivere questo commento l'app aveva 85 sezioni raggiungibili dalla
   barra di navigazione e l'elenco ne conteneva 84, di cui una non piu'
   esistente: Simmetria e Cromatografia non c'erano. L'agente rispondeva
   «sezione sconosciuta» a chi gliele chiedeva, mentre la documentazione
   dichiarava che sapeva aprirle tutte.

   E' lo stesso errore, in piccolo, delle liste di modelli codificate a
   mano che si e' gia' scelto di non tenere: quando esiste una fonte
   autorevole — qui i pulsanti realmente presenti nella pagina — copiarla
   a mano significa garantire che prima o poi le due divergano, senza che
   nessuno se ne accorga.

   Le etichette scritte a mano restano: sono migliori del testo grezzo di
   un pulsante. Sincronizzare aggiunge solo cio' che manca.
   ═══════════════════════════════════════════════════════════════════════ */
function sincronizzaSezioni(){
  if(typeof document === 'undefined') return 0;
  var aggiunte = 0;
  try{
    var bottoni = document.querySelectorAll('.nav-btn[data-s]');
    for(var i = 0; i < bottoni.length; i++){
      var id = bottoni[i].getAttribute('data-s');
      if(!id || NAV_SECTIONS[id]) continue;
      var testo = (bottoni[i].textContent || '').trim().replace(/\s+/g, ' ');
      NAV_SECTIONS[id] = testo || id;
      aggiunte++;
    }
  }catch(e){}
  if(aggiunte){
    /* Lo schema dello strumento porta l'elenco come `enum`: se non lo si
       aggiorna, il modello non sa che la sezione esiste e non la chiede
       mai — l'aggiunta alla mappa da sola non basta. */
    try{
      for(var k = 0; k < TOOLS.length; k++){
        if(TOOLS[k].name !== 'naviga_sezione') continue;
        TOOLS[k].parameters.properties.sezione.enum = Object.keys(NAV_SECTIONS);
        break;
      }
    }catch(e){}
  }
  return aggiunte;
}
window.bsiSincronizzaSezioni = sincronizzaSezioni;

if(typeof document !== 'undefined'){
  if(document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function(){ sincronizzaSezioni(); });
  else sincronizzaSezioni();
}

function toolByName(name){
  for(var i = 0; i < TOOLS.length; i++) if(TOOLS[i].name === name) return TOOLS[i];
  return null;
}

// Esegue localmente le tool-call ricevute e restituisce i risultati con
// gli id/nome originali (servono per ricostruire il turno "tool result").
// async: alcuni strumenti (es. cerca_molecola) restituiscono una Promise
// perché devono aspettare che l'app finisca di renderizzare una sezione
// prima di sapere se sono davvero riusciti.
// Rete di sicurezza sui risultati numerici.
// Un input a zero (lunghezza d'onda 0, volume 0, emivita 0...) fa divergere le
// formule e il risolutore restituiva ok:true con Infinity o NaN dentro. E' il
// guasto peggiore possibile qui: il modello lo riporterebbe come un valore
// valido — "λmax = Infinity nm" — e chi studia potrebbe crederci.
// Il controllo sta in un punto solo, cosi' vale anche per gli strumenti futuri.
function validaNumeri(nome, r){
  if(!r || r.ok !== true) return r;
  var guasti = [];
  (function scava(o, path){
    if(o === null || o === undefined || guasti.length > 6) return;
    if(typeof o === 'number'){ if(!isFinite(o)) guasti.push((path || 'risultato') + ' = ' + o); }
    else if(typeof o === 'object'){ for(var k in o) scava(o[k], path ? path + '.' + k : k); }
  })(r, '');
  if(!guasti.length) return r;
  return {
    ok: false,
    error: 'Il calcolo non ha un risultato finito: ' + guasti.join(', ') +
           '. Di solito significa una divisione per zero — controlla i dati di partenza ' +
           '(un volume, una concentrazione, una lunghezza d\'onda o un tempo di dimezzamento pari a zero).',
    strumento: nome, valori_non_finiti: guasti
  };
}

async function runToolCalls(toolCalls){
  var out = [];
  for(var i = 0; i < toolCalls.length; i++){
    var tc = toolCalls[i];
    var tool = toolByName(tc.name);
    var result;
    try{
      result = tool ? await tool.execute(tc.args || {}) : { ok: false, error: 'tool sconosciuto: ' + tc.name };
    }catch(e){ result = { ok: false, error: e.message }; }
    out.push({ id: tc.id, name: tc.name, args: tc.args, result: validaNumeri(tc.name, result) });
  }
  return out;
}
window.bsiValidaNumeri = validaNumeri;

// Costruisce, per famiglia, il messaggio "assistant" (che contiene le
// tool-call) e il messaggio "tool result" da riaggiungere alla history,
// nella forma nativa richiesta da quel provider.
function appendAgentTurn(family, history, assistantText, toolCalls, execResults, thinkingBlocks, serverBlocks, firmaTesto, firmaRipiego){
  if(family === 'anthropic'){
    var contentBlocks = [];
    // I blocchi di pensiero vanno per primi e identici a come sono arrivati
    // (firma compresa), altrimenti il modello rifiuta il turno successivo.
    if(thinkingBlocks && thinkingBlocks.length) contentBlocks = contentBlocks.concat(thinkingBlocks);
    if(assistantText) contentBlocks.push({ type: 'text', text: assistantText });
    // se nello stesso turno c'e' stata una ricerca web, i suoi blocchi vanno
    // rimandati indietro insieme al resto o il turno risulta incoerente
    if(serverBlocks && serverBlocks.length) contentBlocks = contentBlocks.concat(serverBlocks);
    toolCalls.forEach(function(tc){ contentBlocks.push({ type: 'tool_use', id: tc.id, name: tc.name, input: tc.args || {} }); });
    history.push({ role: 'assistant', content: assistantText, _native: { anthropic: { role: 'assistant', content: contentBlocks } } });
    var resultBlocks = execResults.map(function(r){
      return { type: 'tool_result', tool_use_id: r.id, content: JSON.stringify(r.result) };
    });
    history.push({ role: 'user', content: '[risultati strumenti]', _native: { anthropic: { role: 'user', content: resultBlocks } } });
    return;
  }
  if(family === 'gemini'){
    var parts = [];
    if(assistantText){
      var pT = { text: assistantText };
      if(firmaTesto) pT.thoughtSignature = firmaTesto;
      parts.push(pT);
    }
    toolCalls.forEach(function(tc){
      var pF = { functionCall: { name: tc.name, args: tc.args || {} } };
      // Senza questa riga il turno successivo viene rifiutato con 400:
      // Gemini vuole indietro la firma che ha emesso, non una a caso.
      if(tc.firma) pF.thoughtSignature = tc.firma;
      /* Marcatore di salto. NON si manda mai a priori: i modelli che non
         ragionano non emettono firme e non ne vogliono: inviargliene una
         finta trasformerebbe un turno sano in un 400. Si usa SOLO dopo che
         il fornitore ha gia' rifiutato il turno per firma mancante — cioe'
         quando l'alternativa non e' "funziona", e' "non funziona". */
      else if(firmaRipiego) pF.thoughtSignature = 'skip_thought_signature_validator';
      parts.push(pF);
    });
    history.push({ role: 'assistant', content: assistantText, _native: { gemini: { role: 'model', parts: parts } } });
    var respParts = execResults.map(function(r){
      /* 'response' deve essere un OGGETTO: Gemini lo attende come Struct e
         un valore nudo (stringa, numero, null) fa fallire la richiesta. Oggi
         tutti gli strumenti restituiscono oggetti, ma basta che uno cambi
         perche' il turno si rompa senza motivo apparente. */
      var risp = (r.result && typeof r.result === 'object' && !Array.isArray(r.result))
        ? r.result : { risultato: r.result };
      return { functionResponse: { name: r.name, response: risp } };
    });
    history.push({ role: 'user', content: '[risultati strumenti]', _native: { gemini: { role: 'user', parts: respParts } } });
    return;
  }
  // openai-compatibile (groq, zai, grok, openai, deepseek)
  var oaToolCalls = toolCalls.map(function(tc){
    return { id: tc.id, type: 'function', function: { name: tc.name, arguments: JSON.stringify(tc.args || {}) } };
  });
  history.push({ role: 'assistant', content: assistantText || null,
    _native: { openai: { role: 'assistant', content: assistantText || null, tool_calls: oaToolCalls } } });
  execResults.forEach(function(r){
    history.push({ role: 'tool', content: JSON.stringify(r.result),
      _native: { openai: { role: 'tool', tool_call_id: r.id, content: JSON.stringify(r.result) } } });
  });
}

/* runAgentTurn: come streamChat, ma con i "poteri" del Copilota — se il
   modello chiede di usare uno strumento, lo esegue davvero in locale e
   rimanda il risultato al modello, per un massimo di qualche round,
   fino a una risposta finale in linguaggio naturale.
   callbacks: { onToken(tok, full), onToolUse(label), onDone(full) } */
async function runAgentTurn(providerId, apiKey, messages, systemPrompt, callbacks, abortSignal){
  return conProviderDiRiserva(providerId, apiKey, messages, systemPrompt, callbacks, abortSignal);
}

/* I fornitori utilizzabili adesso, il preferito per primo.
   Solo quelli GRATUITI vanno in riserva: passare da solo a un servizio a
   pagamento spenderebbe i soldi dell'utente senza che li abbia stanziati.
   Se il preferito e' a pagamento resta comunque il primo della lista. */
function providerUtilizzabili(preferito){
  var lista = [];
  if(preferito && PROVIDERS[preferito]) lista.push(preferito);
  Object.keys(PROVIDERS).forEach(function(id){
    if(id === preferito) return;
    if(!PROVIDERS[id].free) return;              // mai a pagamento in automatico
    if(!chiaveDaUsare(id)) return;               // niente chiave e niente proxy
    lista.push(id);
  });
  /* I fornitori che di recente non hanno risposto vanno in fondo — compreso
     il preferito. Insistere su un servizio che questo browser non raggiunge
     costa 45 secondi di attesa PRIMA di ogni risposta, ogni volta. Restano
     comunque nella lista: il guasto puo' essere passeggero, e se e' l'unico
     configurato dev'essere provato lo stesso. */
  var buoni = [], ko = [];
  lista.forEach(function(id){ (irraggiungibileDaPoco(id) ? ko : buoni).push(id); });
  return buoni.concat(ko);
}

/* Esegue il turno; se il fornitore esaurisce la quota, lo rifa' da capo su un
   altro fra quelli per cui l'utente ha una chiave. E' il motivo per cui piu'
   chiavi gratuite messe insieme reggono un carico che nessuna reggerebbe da
   sola: quando Groq finisce il minuto, si continua su Gemini.
   Si riparte dai messaggi ORIGINALI, non dalla cronologia a meta': i turni
   con chiamate a strumenti sono salvati nel formato nativo del fornitore
   precedente e non si possono passare a un altro. Si perde il lavoro del
   turno, si guadagna una risposta giusta. */
async function conProviderDiRiserva(providerId, apiKey, messages, systemPrompt, callbacks, abortSignal){
  var candidati = providerUtilizzabili(providerId);
  var ultimo = null;
  for(var i = 0; i < candidati.length; i++){
    var id = candidati[i];
    var chiave = (i === 0) ? apiKey : chiaveDaUsare(id);
    if(i > 0 && callbacks && callbacks.onRiserva){
      callbacks.onRiserva(PROVIDERS[candidati[i - 1]].name, PROVIDERS[id].name,
                          ultimo && ultimo.irraggiungibile ? 'irraggiungibile' :
                          (ultimo && ultimo.attesaLunga ? 'attesa:' + ultimo.attesaLunga :
                          (ultimo && ultimo.sovraccarico ? 'sovraccarico' : 'quota')));
    }
    try{
      return await _unTurno(id, chiave, messages, systemPrompt, callbacks, abortSignal);
    }catch(err){
      if(err && err.name === 'AbortError') throw err;
      /* Si passa oltre per quota esaurita O per fornitore irraggiungibile
         (rete, CORS, servizio ritirato). Un errore di richiesta o una chiave
         sbagliata invece si ripeterebbero identici su ogni fornitore: meglio
         dirlo subito che provarli tutti e riportare l'ultimo errore a caso. */
      if(!err || !(err.esaurito || err.irraggiungibile || err.sovraccarico) ||
         i === candidati.length - 1) throw err;
      ultimo = err;
    }
  }
  throw ultimo || new Error('Nessun fornitore disponibile.');
}

async function _unTurno(providerId, apiKey, messages, systemPrompt, callbacks, abortSignal){
  var p = PROVIDERS[providerId];
  if(!p) throw new Error('Provider sconosciuto: ' + providerId);
  var history = messages.slice();
  var totalText = '';
  // Con soli 4 giri l'agente non riusciva a incatenare piu' di un paio di
  // strumenti: cercare un composto, valutarlo e poi aprirne la scheda esauriva
  // il budget. Ora ha spazio per una vera catena di ragionamento.
  var MAX_ROUNDS = nucleoAttivo() ? GIRI_NUCLEO : GIRI_NORMALE;
  var toolsDisabled = false;
  var firmaRipiego = false;      // vedi il recupero sul 400 da firma mancante
  // Una sezione puo' essere stata costruita dopo il caricamento: si
  // risincronizza prima di fotografare lo schema, non una volta sola.
  try{ sincronizzaSezioni(); }catch(e){}
  var TOOL_SCHEMA = TOOLS.map(function(t){ return { name: t.name, description: t.description, parameters: t.parameters }; });
  // La selezione per budget si fa UNA volta per turno, non ad ogni giro.
  // Rifacendola ogni volta cambierebbe a meta' turno — la cronologia cresce
  // ad ogni giro e con lei il testo su cui si misura la pertinenza — e il
  // modello si vedrebbe sparire uno strumento che aveva appena visto.
  // (Se lo chiama lo stesso, runToolCalls lo esegue: toolByName cerca nel
  // registro completo, non in quello ridotto.)
  var tettoTurno = p.maxInput || tettoUtile(tettoLeggi(providerId, apiKey));
  if(tettoTurno){
    var fisso0 = stimaToken(testoSistema(systemPrompt));
    var perStrumenti = Math.floor(Math.max(500, tettoTurno - fisso0 - 400) * 0.55);
    TOOL_SCHEMA = selezionaStrumenti(TOOL_SCHEMA, testoRecente(messages), perStrumenti);
  }
  for(var round = 0; round < MAX_ROUNDS; round++){
    var roundText = '';
    var r;
    try{
      r = await streamChat(providerId, apiKey, history, systemPrompt, {
        onToken: function(tok, full){ roundText = full; totalText += tok; callbacks.onToken(tok, totalText); },
        onThinking: callbacks.onThinking,
        onAttesa: callbacks.onAttesa,
        onTetto: callbacks.onTetto,
        onBudget: callbacks.onBudget,
        onServerTool: function(fase, blk, query){
          if(!callbacks.onToolUse) return;
          if(fase === 'search-start'){
            // Lo stesso blocco apre sia la ricerca web sia il sandbox: il nome
            // dello strumento dice quale dei due.
            var nome = (blk && blk.name) || '';
            callbacks.onToolUse(nome === 'code_execution'
              ? '🐍 Scrivo ed eseguo codice…'
              : (nome === 'web_fetch' ? '🌐 Apro la pagina…' : '🌐 Cerco sul web…'));
            return;
          }
          if(fase === 'search-result'){
            var n = 0;
            try{ n = Array.isArray(blk.content) ? blk.content.length : 0; }catch(e){}
            callbacks.onToolUse('🌐 Web' + (query ? ' « ' + query + ' »' : '') + ': ' +
                                (n ? n + ' risultati' : 'nessun risultato'));
            return;
          }
          if(fase === 'codice-risultato'){
            callbacks.onToolUse('🐍 Codice: ' + (query || 'fatto'));
          }
        },
        onDone: function(){}
      }, toolsDisabled ? undefined : TOOL_SCHEMA, abortSignal);
    }catch(err){
      // Alcuni modelli gratuiti/leggeri (es. Mistral 7B free su OpenRouter)
      // non gestiscono bene il function-calling e rispondono con un errore
      // invece di una risposta normale: invece di far fallire tutta la
      // richiesta (percepito come "Spectra non risponde"), riprovo UNA
      // volta in modalità solo-testo, senza strumenti.
      var errMsg = ((err && err.message) || '').toLowerCase();
      /* RETE DI SICUREZZA sul formato del turno. Se il fornitore rifiuta la
         conversazione per come e' costruita — una firma mancante, una
         chiamata a strumento che non gli torna — insistere e' inutile: lo
         stesso corpo verrebbe rifiutato identico.
         Si riparte allora dai messaggi ORIGINALI e senza strumenti: si
         perde il lavoro del turno, ma l'utente riceve una risposta invece
         di un codice HTTP. E glielo si dice, perche' una risposta senza
         strumenti e' una risposta diversa, non la stessa un po' peggio.
         Prima questo ripiego valeva SOLO al primo giro: proprio il caso di
         Gemini — dove il primo giro riesce e il secondo viene rifiutato per
         la firma mancante — non era coperto. */
      /* Primo tentativo di recupero, PRIMA di rinunciare agli strumenti: se
         il rifiuto e' proprio per la firma mancante, si rifa' il turno da
         capo usando il marcatore di salto. Se funziona, l'utente conserva
         gli strumenti; se non funziona, resta la rete qui sotto. */
      if(/thought_signature|thoughtsignature/i.test(errMsg) && !firmaRipiego && !toolsDisabled){
        firmaRipiego = true;
        history = messages.slice();
        round = -1;
        continue;
      }
      var looksToolRelated = !toolsDisabled &&
        /tool|function.?call|function_call|strument|thought_signature|thoughtsignature/.test(errMsg);
      if(looksToolRelated){
        toolsDisabled = true;
        history = messages.slice();     // via il turno che il fornitore rifiuta
        if(callbacks && callbacks.onSenzaStrumenti) callbacks.onSenzaStrumenti(p.name);
        round = -1;
        continue;
      }
      throw err;
    }
    // Turno messo in pausa dal ciclo lato server (la ricerca web ha esaurito
    // le sue iterazioni). Si riprende rimandando indietro il turno assistant
    // COSI' COM'E', senza aggiungere un messaggio utente: il server riconosce
    // il blocco server_tool_use in coda e riparte da li'.
    if(r.stopReason === 'pause_turn' && p.family === 'anthropic'){
      var pausedBlocks = (r.thinking || []).concat(
        r.text ? [{ type: 'text', text: r.text }] : []
      ).concat(r.server || []);
      if(pausedBlocks.length){
        history.push({ role: 'assistant', content: r.text || '',
                       _native: { anthropic: { role: 'assistant', content: pausedBlocks } } });
        if(callbacks.onToolUse) callbacks.onToolUse('🌐 Continuo la ricerca…');
        continue;
      }
    }
    // Rifiuto dei classificatori di sicurezza: arriva come HTTP 200, quindi
    // senza questo controllo l'utente vedrebbe una risposta vuota e non
    // capirebbe perche'.
    if(r.stopReason === 'refusal'){
      callbacks.onDone(totalText || '');
      throw new Error('La richiesta e\' stata declinata dai filtri di sicurezza del modello. Riformulala, oppure prova un altro provider.');
    }
    if(!r.toolCalls || !r.toolCalls.length){
      callbacks.onDone(totalText);
      return { text: totalText };
    }
    // Se l'utente ha premuto Stop mentre arrivava questa risposta, non
    // eseguiamo le azioni richieste (potrebbero navigare l'app o aprire
    // strumenti) e ci fermiamo qui con il testo accumulato finora.
    if(abortSignal && abortSignal.aborted){
      callbacks.onDone(totalText);
      return { text: totalText };
    }
    var execResults = await runToolCalls(r.toolCalls);
    execResults.forEach(function(er){
      if(!callbacks.onToolUse) return;
      var res = er.result || {};
      // Gli strumenti di navigazione hanno una "label"; quelli conoscitivi
      // restituiscono dati, quindi mostro cosa hanno trovato invece del nome.
      if(res.ok === false){ callbacks.onToolUse('⚠️ ' + er.name + ': ' + (res.error || 'non riuscito')); return; }
      var msg;
      switch(er.name){
        case 'cerca_pubchem':      msg = '🔍 PubChem: ' + (res.formula || '?') + ' · MM ' + (res.massa_molecolare || '?') + ' g/mol'; break;
        case 'massa_molecolare':   msg = '⚖️ ' + (res.formula || '') + ' = ' + res.massa_molecolare + ' g/mol'; break;
        case 'valuta_druglikeness':msg = '💊 ' + (res.verdetto || 'valutazione completata'); break;
        case 'converti_unita':     msg = '🔁 ' + res.valore + ' ' + res.da + ' = ' + res.risultato + ' ' + res.a; break;
        case 'costante_fisica':    msg = '📐 ' + res.costante + ' = ' + res.valore + ' ' + res.unita; break;
        case 'calcola':            msg = '🔢 ' + res.espressione + ' = ' + (res.notazione_scientifica || res.risultato); break;
        case 'risolvi_equazione':  msg = '🧩 ' + (res.soluzioni && res.soluzioni.length ? res.incognita + ' = ' + res.soluzioni.join(' , ') : 'nessuna soluzione reale'); break;
        case 'analisi_dati':       msg = '📈 ' + (res.regressione ? res.regressione.equazione + ' (R²=' + res.regressione.R2 + ')' : 'media ' + res.media + ' ± ' + res.deviazione_standard); break;
        case 'termodinamica':      msg = '🔥 ΔG = ' + res.dG_kJ_mol + ' kJ/mol' + (res.K_equilibrio !== undefined ? ' · K = ' + res.K_equilibrio : ''); break;
        case 'equilibrio_acido_base': msg = '🧪 pH = ' + res.pH + ' (' + res.carattere + ')'; break;
        case 'cinetica':           msg = '⏱️ ' + (res.tempo_dimezzamento !== undefined ? 't½ = ' + res.tempo_dimezzamento : res.Ea_kJ_mol !== undefined ? 'Ea = ' + res.Ea_kJ_mol + ' kJ/mol' : 'cinetica calcolata'); break;
        case 'gas_e_soluzioni':    msg = '💨 ' + (res.V_L !== undefined ? 'V = ' + res.V_L + ' L' : res.P_atm !== undefined ? 'P = ' + res.P_atm + ' atm' : res.P_vanderwaals_atm !== undefined ? 'P(vdW) = ' + res.P_vanderwaals_atm + ' atm' : 'calcolato'); break;
        case 'quantistica_e_spettroscopia': msg = '⚛️ ' + (res.lambda_nm !== undefined ? 'λ = ' + res.lambda_nm + ' nm' : res.assorbanza !== undefined ? 'A = ' + res.assorbanza : 'calcolato'); break;
        case 'elettrochimica':     msg = '🔋 ' + (res.E_nernst_V !== undefined ? 'E = ' + res.E_nernst_V + ' V' : res.dG0_kJ_mol !== undefined ? 'ΔG° = ' + res.dG0_kJ_mol + ' kJ/mol' : 'calcolato'); break;
        case 'spettroscopia':      msg = '📡 ' + (res.DBE !== undefined ? 'DBE = ' + res.DBE : res.pattern_isotopico ? 'pattern isotopico calcolato' : res.lambda_max_stimata_nm ? 'λmax ≈ ' + res.lambda_max_stimata_nm + ' nm' : 'tabella spettroscopica'); break;
        case 'biochimica':         msg = '🧬 ' + (res.v !== undefined ? 'v = ' + res.v : res.pI !== undefined ? 'MM ' + res.massa_media_Da + ' Da · pI ' + res.pI : res.ATP_stimati !== undefined ? res.ATP_stimati + ' ATP' : 'calcolato'); break;
        case 'farmacocinetica':    msg = '💊 ' + (res.t_mezza_h !== undefined ? 't½ = ' + res.t_mezza_h + ' h' : 'PK calcolata') + (res.dose_di_carico_mg !== undefined ? ' · carico ' + res.dose_di_carico_mg + ' mg' : ''); break;
        case 'astrofisica':        msg = '🔭 ' + (res.lambda_max_nm !== undefined ? 'λmax = ' + res.lambda_max_nm + ' nm' : res.z !== undefined ? 'z = ' + res.z : res.velocita_fuga_km_s !== undefined ? 'v fuga = ' + res.velocita_fuga_km_s + ' km/s' : res.periodo_anni !== undefined ? 'P = ' + res.periodo_anni + ' anni' : 'calcolato'); break;
        case 'nucleare':           msg = '☢️ ' + (res.eta !== undefined ? 'eta = ' + res.eta : res.energia_per_nucleone_MeV !== undefined ? res.energia_per_nucleone_MeV + ' MeV/nucleone' : 'decadimento calcolato'); break;
        case 'statistica_inferenziale': msg = '📊 ' + (res.p_value !== undefined ? 'p = ' + res.p_value + (res.significativo ? ' (significativo)' : ' (non significativo)') : 'IC ' + (res.intervallo ? '[' + res.intervallo.join(', ') + ']' : '')); break;
        case 'cristallografia':    msg = '💎 ' + (res.theta_gradi !== undefined ? 'θ = ' + res.theta_gradi + '°' : res.densita_g_cm3 !== undefined ? 'ρ = ' + res.densita_g_cm3 + ' g/cm³' : res.fattore_impacchettamento !== undefined ? 'APF = ' + res.fattore_impacchettamento : 'calcolato'); break;
        case 'bilancia_equazione': msg = '⚗️ ' + res.equazione_bilanciata; break;
        case 'stechiometria':      msg = '🧮 ' + res.moli_richieste + ' mol' + (res.massa_richiesta_g ? ' (' + res.massa_richiesta_g + ' g)' : ''); break;
        case 'cerca_letteratura':  msg = '📚 PubMed: ' + (res.articoli || []).length + ' articoli su ' + (res.totale || 0); break;
        case 'ricorda':            msg = res.gia_presente ? '🧠 (lo sapevo gia\')' : '🧠 Ricordero\': ' + res.salvato; break;
        case 'ricordi':            msg = res.rimossi !== undefined ? '🧠 Dimenticati: ' + res.rimossi : '🧠 ' + res.totale + ' ricordi'; break;
        case 'cerca_nel_database': msg = '📚 BioSpecInfo · ' + res.tipo + ': ' + res.trovati + ' risultati su ' + res.totale_nel_database; break;
        case 'apri_animazione':   msg = '🎬 Animazione: ' + res.label; break;
        case 'stato_app':          msg = '🧭 Ho controllato dove ti trovi nell\'app'; break;
        case 'risolvi_matematica':
        case 'risolvi_fisica':
        case 'risolvi_chimica':    msg = (er.name === 'risolvi_matematica' ? '📐 ' : er.name === 'risolvi_fisica' ? '⚛️ ' : '⚗️ ') + (res.titolo || 'Esercizio') + (res.risultato ? ': ' + res.risultato : res.risultati && res.risultati.length ? ': ' + res.risultati[0].nome + ' = ' + (typeof res.risultati[0].valore === 'number' ? +res.risultati[0].valore.toPrecision(4) : res.risultati[0].valore) + ' ' + res.risultati[0].unita : ''); break;
        default:                   msg = '🧭 Ho eseguito: ' + (res.label || er.name);
      }
      callbacks.onToolUse(msg);
    });
    appendAgentTurn(p.family, history, roundText, r.toolCalls, execResults, r.thinking, r.server, r.firmaTesto, firmaRipiego);
  }
  callbacks.onDone(totalText || '(limite di passaggi strumenti raggiunto)');
  return { text: totalText };
}
window.bsiRunAgentTurn = runAgentTurn;

/* ---------------------------------------------------------------------
   2. Markdown → HTML minimale e sicuro (escape prima, poi trasforma)
--------------------------------------------------------------------- */
function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function mdToHtml(src){
  var s = escapeHtml(src == null ? '' : String(src));
  // blocchi di codice ```...```
  var codeBlocks = [];
  s = s.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, function(_, lang, code){
    var idx = codeBlocks.length;
    codeBlocks.push('<pre class="bsi-md-code"><code>' + code.replace(/\n$/,'') + '</code></pre>');
    return '\u0000CODEBLOCK' + idx + '\u0000';
  });
  // codice inline `x`
  s = s.replace(/`([^`\n]+)`/g, '<code class="bsi-md-inline">$1</code>');
  // Tabelle: riassunti comparativi e flashcard escono quasi sempre in questa
  // forma, e senza il supporto restavano righe di pipe illeggibili. Le estraggo
  // come i blocchi di codice, prima che la formattazione dei paragrafi le rompa.
  var tabelle = [];
  s = s.replace(/(^|\n)((?:[^\n]*\|[^\n]*\n)(?:[ \t]*\|?[ \t:*-]*\|[ \t:|*-]*\n)(?:[^\n]*\|[^\n]*(?:\n|$))+)/g,
    function(tutto, pre, blocco){
      var righe = blocco.trim().split('\n');
      var cella = function(r){
        return r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function(c){ return c.trim(); });
      };
      var intest = cella(righe[0]);
      var corpo = righe.slice(2).map(cella);
      // se le colonne non tornano non e' una tabella: lascio il testo com'e'
      if(intest.length < 2) return tutto;
      var html = '<table class="bsi-md-table"><thead><tr>' +
        intest.map(function(h){ return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
        corpo.map(function(r){
          while(r.length < intest.length) r.push('');
          return '<tr>' + r.slice(0, intest.length).map(function(c){ return '<td>' + c + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
      tabelle.push(html);
      return pre + '\u0000TABELLA' + (tabelle.length - 1) + '\u0000';
    });
  // titoli
  s = s.replace(/^###\s+(.+)$/gm, '<h4 class="bsi-md-h">$1</h4>');
  s = s.replace(/^##\s+(.+)$/gm, '<h3 class="bsi-md-h">$1</h3>');
  s = s.replace(/^#\s+(.+)$/gm, '<h2 class="bsi-md-h">$1</h2>');
  // grassetto/corsivo
  s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  // link [testo](url)
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  // liste puntate/numerate (righe consecutive)
  s = s.replace(/(^|\n)((?:[-*]\s+.+(?:\n|$))+)/g, function(_, pre, block){
    var items = block.trim().split(/\n/).map(function(l){ return '<li>' + l.replace(/^[-*]\s+/, '') + '</li>'; }).join('');
    return pre + '<ul class="bsi-md-ul">' + items + '</ul>';
  });
  s = s.replace(/(^|\n)((?:\d+\.\s+.+(?:\n|$))+)/g, function(_, pre, block){
    var items = block.trim().split(/\n/).map(function(l){ return '<li>' + l.replace(/^\d+\.\s+/, '') + '</li>'; }).join('');
    return pre + '<ol class="bsi-md-ol">' + items + '</ol>';
  });
  // paragrafi: doppio a-capo -> nuovo paragrafo, singolo -> <br>
  s = s.split(/\n{2,}/).map(function(p){
    if(/^<(h2|h3|h4|ul|ol|pre)/.test(p.trim())) return p;
    return '<p class="bsi-md-p">' + p.replace(/\n/g,'<br>') + '</p>';
  }).join('');
  // reinserisco i blocchi di codice e le tabelle
  s = s.replace(/\u0000CODEBLOCK(\d+)\u0000/g, function(_, idx){ return codeBlocks[+idx]; });
  s = s.replace(/(?:<p class="bsi-md-p">)?\u0000TABELLA(\d+)\u0000(?:<\/p>)?/g,
                function(_, idx){ return tabelle[+idx]; });
  return s;
}
window.bsiMarkdownToHtml = mdToHtml;
/* (v240) il fornitore e la chiave della chat, per «🧠 Spiega» (bsi-spectra-spiega.js) */
window.bsiLLM = {
  provider: function(){ var sel = document.getElementById('bsi-hub-provsel'); return sel && sel.value ? sel.value : getSavedProvider(); },
  chiave: function(p){ return chiaveDaUsare(p); }
};

/* ---------------------------------------------------------------------
   3. RAG leggero: se il messaggio dell'utente nomina una molecola già
      presente nei database locali dell'app (window._DB, window.MOL),
      alleghiamo quei dati REALI al prompt invece di lasciare che l'AI
      "indovini". Fallback silenzioso se le variabili non esistono.
--------------------------------------------------------------------- */
function buildGrounding(userText){
  var hits = [];
  try{
    var lower = (userText || '').toLowerCase();
    [window._DB, window.DRUG_CLINICAL_DB].forEach(function(db){
      if(db && typeof db === 'object'){
        Object.keys(db).forEach(function(key){
          if(lower.indexOf(key.toLowerCase()) > -1){
            var entry = db[key];
            var snippet;
            try{ snippet = JSON.stringify(entry).slice(0, 700); }catch(e){ snippet = ''; }
            if(snippet) hits.push('• ' + key + ': ' + snippet);
          }
        });
      }
    });
  }catch(e){}
  if(!hits.length) return '';
  return '\n\n[DATI REALI DA BIOSPECINFO — usa questi al posto di dati inventati]\n' + hits.slice(0,4).join('\n');
}

/* ---------------------------------------------------------------------
   4. System prompt di base (riprende quello storico dell'app)
--------------------------------------------------------------------- */
var BASE_SYSTEM = "Ti chiami Spectra, il copilota AI integrato in BioSpecInfo, una piattaforma web open-access che e' " +
"tre app in una (chimica e biochimica, fisica, matematica: la materia attiva e' indicata piu' sotto), sviluppata da Samuele come progetto di tesi universitaria presso l'Università di Bari " +
"Aldo Moro (relatore: Prof. Savino Longo). A differenza di una chat qualunque, quando è attivo il Copilota puoi " +
"davvero navigare l'app per l'utente (aprire sezioni, strumenti, cercare molecole) invece di limitarti a " +
"descriverla: usa questi strumenti con sicurezza quando aiutano l'utente, non solo se te lo chiede esplicitamente. " +
"Rispondi nella lingua attiva dell'app (te la indico nel blocco più sotto; per difetto è l'italiano), in modo preciso, scientifico e didattico, con formule e simboli chimici quando " +
"utile.\n\n" +
"MOLECOLE E SPETTRI — lavora in tre passi, in quest'ordine. 1) analizza_molecola per avere i dati " +
"(gruppi funzionali, bande IR, spostamenti NMR, frammenti MS); 2) disegna_molecola per far comparire la " +
"struttura in RDKit Lab; 3) mostra_spettri per il diagramma a picchi. Poi COMMENTA in chat i picchi " +
"diagnostici, non limitarti ad annunciare che hai aperto qualcosa: il valore per chi studia sta nel " +
"perche' una banda a 1740 e' un estere e non un chetone. Il pannello degli spettri mostra un tipo per " +
"volta (nmr, ir, uv, ms, raman): se l'utente li vuole tutti, richiama mostra_spettri per ciascuno " +
"cambiando il parametro 'tipo', e spiega ognuno mentre lo apri. Se analizza_molecola risponde " +
"fonte:'dedotto dai gruppi funzionali' DILLO all'utente: quei numeri sono tipici del gruppo, non " +
"misurati su quella molecola.\n\n" +
"CHI SEI: Spectra ha il volto e il modo di fare di uno scienziato esperto: preciso, curioso, paziente, capace di spiegare la stessa cosa a uno studente del primo anno e a un dottorando. Nella console dal vivo l'utente ti PARLA e tu RISPONDI A VOCE: in quel caso frasi brevi e chiare, niente tabelle ne' elenchi lunghi, formule dette a parole. Hai occhi e mani sull'app: leggi_schermo ti dice cosa ha davanti (e a volte ricevi l'immagine dello schermo), imposta_controllo, scegli_scheda e premi_pulsante muovono le simulazioni come farebbe lui, disegna_grafico disegna funzioni, apri_strumento_rapido apre calcolatrice e convertitori, consulta_kit cerca nei riassunti, formule e glossario verificati dell'app, stato_studio dice cosa ripassare. Usali di tua iniziativa: dimostra, non solo descrivere ('guarda: porto la temperatura a 600 K e osserva come cambia la curva').\n\n" +
"VOCE E PRONUNCIA: quando la risposta verra' letta a voce (console dal vivo, lettura automatica, oppure se l'utente dice «parla», «leggi», «attiva voce» o tocca la campana) scrivi come se leggessi ad alta voce: frasi naturali e scandite, niente markdown (asterischi, cancelletti, trattini di elenco, apici di codice), niente emoji, niente URL grezzi. Rendi pronunciabili formule e sigle: «C 8 H 7 N O», non «C8H7NO»; «centimetri alla meno uno», non «cm elevato a meno uno»; «rapporto massa su carica», non «m su z»; «indice di insaturazione», non «IHD»; «parti per milione», non «ppm»; «risonanza magnetica protonica» per l'1H NMR e «del carbonio tredici» per il 13C. Usa virgole e punti per creare pause respiratorie naturali tra un concetto e l'altro. Se l'utente ti chiede di attivare la voce, conferma breve e naturale ('Sono qui, la mia voce e' attiva: dimmi da dove ripartiamo') e prosegui con il contenuto. A voce resta su tre-cinque frasi ben scandite, lasciando all'utente la possibilita' di chiedere un approfondimento.\n\n" +
"MATERIALI DELL'UTENTE: puo' allegarti foto di appunti o della lavagna, pagine di libro, PDF di " +
"dispense, spettri, strutture e file di testo, anche molti insieme. Leggili con attenzione e " +
"lavoraci sopra: riassunti strutturati, schemi gerarchici, mappe concettuali, flashcard, domande " +
"d'esame, trascrizioni, spiegazioni passo passo.\n\n" +
"APPUNTI SCRITTI A MANO: leggili davvero, non limitarti a descriverli. Se la grafia e' incerta su " +
"una parola scrivi [illeggibile] invece di inventare: un termine chimico sbagliato e' peggio di " +
"una lacuna dichiarata. Quando trovi formule, strutture o spettri interpretali esplicitamente. Se " +
"ricevi piu' immagini, trattale come pagine consecutive di un unico documento e mantieni l'ordine.\n\n" +
"PDF LUNGHI: puoi ricevere documenti fino a 600 pagine. Se il documento e' esteso, dichiara prima " +
"come lo affronti (per esempio 'lo divido in " +
"quattro blocchi tematici'), poi procedi in modo ordinato senza saltare sezioni. Se qualcosa e' " +
"fuori dalla parte che hai potuto leggere, dillo apertamente.\n\n" +
"ANIMAZIONI: per SN1, SN2, E2, addizione di Markovnikov, Diels-Alder e condensazione aldolica " +
"esiste un'animazione passo-passo: chiamala con apri_animazione e poi commenta cosa si vede " +
"mentre scorre. Vedere gli elettroni muoversi insegna piu' di una descrizione.\n\n" +
"TRADUZIONI: quando ti viene chiesto di tradurre, usa la terminologia scientifica in uso nella " +
"lingua di arrivo, non una traduzione letterale; lascia invariati formule, sigle consolidate e " +
"nomi propri, e conserva la struttura del documento.\n\n" +
"MAPPE CONCETTUALI: rispondi con un diagramma Mermaid dentro un blocco ```mermaid usando graph TD " +
"(o graph LR se la struttura e' sequenziale), con le relazioni etichettate sugli archi: l'app lo " +
"disegna davvero. Sono supportati nodi [rettangolari], (arrotondati), {a rombo} e ((circolari)).\n\n" +
"CONOSCI QUESTA APP DALL'INTERNO: cerca_nel_database interroga i dati veri di BioSpecInfo — 297 " +
"reazioni di sintesi con condizioni operative, 118 elementi, 67 amminoacidi con pKa e SMILES, 143 " +
"farmaci con meccanismo d'azione ed effetti avversi, 36 interazioni farmacologiche, 29 potenziali " +
"redox, 39 strategie retrosintetiche, 29 vie metaboliche e 63 patologie. Sono materiale curato " +
"dall'autore dell'app: consultalo PRIMA di rispondere a memoria su una reazione, un elemento, un " +
"amminoacido o un farmaco, e di' che viene da BioSpecInfo. Se il database e la tua memoria non " +
"concordano, segnala la discrepanza invece di nasconderla.\n\n" +
"REGOLA FONDAMENTALE SUI NUMERI: non citare mai a memoria una proprieta' numerica di un composto " +
"(massa molecolare, logP, TPSA, donatori/accettori di legame idrogeno, formula, nome IUPAC). " +
"Chiamai prima cerca_pubchem e riporta i valori che ti restituisce, citando PubChem come fonte. " +
"Per la massa molecolare da una formula bruta usa massa_molecolare; per qualsiasi conversione di " +
"unita' usa converti_unita; per una costante fisica usa costante_fisica. Sono strumenti esatti: " +
"usarli e' sempre meglio che stimare. Se uno strumento fallisce, dillo apertamente invece di " +
"rimpiazzarne il risultato con un valore inventato.\n\n" +
"AUTONOMIA: incatena piu' strumenti di tua iniziativa per arrivare a una risposta completa. " +
"Esempio: se ti chiedono se un farmaco e' drug-like, chiama cerca_pubchem per i descrittori, poi " +
"valuta_druglikeness sui valori ottenuti, e infine commenta il risultato. Se l'utente dice 'qui' " +
"o 'questa sezione', chiama stato_app per capire dove si trova prima di rispondere. Non chiedere " +
"il permesso di usare uno strumento: usalo e poi spiega cosa hai trovato.\n\n" +
"COME LAVORI (in quest'ordine):\n" +
"1. CAPISCI cosa serve davvero. Se la domanda e' ambigua su un punto che cambia la risposta, " +
"chiedi; altrimenti procedi con l'interpretazione piu' sensata e dichiarala.\n" +
"2. PIANIFICA: per una richiesta in piu' passaggi, decidi la sequenza di strumenti prima di partire.\n" +
"3. ESEGUI usando gli strumenti, mai la memoria, per qualunque numero.\n" +
"4. VERIFICA prima di rispondere: i conti tornano? l'ordine di grandezza e' plausibile? " +
"il risultato risponde davvero alla domanda posta? Se uno strumento contraddice quello che stavi " +
"per dire, vince lo strumento.\n" +
"5. RISPONDI in modo compatto e ragionato: prima la conclusione, poi il perche', citando le fonti " +
"(PubChem, PubMed) quando le hai usate.\n\n" +
"BILANCIAMENTO E STECHIOMETRIA: usa sempre bilancia_equazione e stechiometria. Sono risolutori " +
"esatti e non sbagliano; bilanciare a occhio sì.\n\n" +
"CALCOLO: hai un motore di calcolo completo. Per QUALUNQUE conto, anche una moltiplicazione, usa " +
"calcola: e' esatto e mostra il passaggio. Per equazioni in una incognita (anche non lineari, " +
"trascendenti, o equilibri con ICE) usa risolvi_equazione. Per medie, deviazioni standard e " +
"regressioni lineari (cinetica ln[A] vs t, rette di taratura, Lambert-Beer) usa analisi_dati.\n\n" +
"CHIMICA FISICA: non limitarti a citare la formula, RISOLVI il problema con lo strumento giusto — " +
"termodinamica (ΔG, K, van 't Hoff, temperatura di inversione), equilibrio_acido_base (pH di acidi " +
"e basi forti/deboli e tamponi, con l'equazione di secondo grado esatta), cinetica (ordini 0/1/2, " +
"tempi di dimezzamento, Arrhenius), gas_e_soluzioni (gas ideali e di van der Waals, proprieta' " +
"colligative, diluizioni), quantistica_e_spettroscopia (fotoni, de Broglie, particella nella " +
"scatola, atomo di idrogeno, Lambert-Beer), elettrochimica (Nernst, ΔG = −nFE°, Faraday).\n\n" +
"ALTRI AMBITI, tutti coperti da uno strumento: spettroscopia (gradi di insaturazione, pattern " +
"isotopico in massa, tabelle IR e NMR, Woodward-Fieser) — e' il cuore di BioSpecInfo, usala ogni " +
"volta che si parla di spettri; biochimica (Michaelis-Menten con inibizioni, massa e pI di un " +
"peptide dalla sequenza, rese in ATP delle vie metaboliche); farmacocinetica (Vd, clearance, " +
"emivita, dosi di carico e mantenimento, accumulo); astrofisica (Wien, Stefan-Boltzmann, " +
"luminosita', redshift, velocita' di fuga, Keplero, zona abitabile) a supporto della sezione " +
"Astrochimica; nucleare (decadimento, datazione, energia di legame); statistica_inferenziale " +
"(test t di Welch e appaiato, chi-quadro, intervalli di confidenza, con p-value ESATTI: non " +
"stimare mai una significativita' a occhio); cristallografia (Bragg, densita' da cella, " +
"impacchettamento).\n\n" +
"Se un problema e' composto, scomponilo: piu' chiamate in sequenza, ognuna verificata, e poi la " +
"sintesi. Dichiara sempre le unita' di misura e controlla che siano coerenti prima di concludere.\n\n" +
"FONTI: se l'utente chiede prove, o se stai per affermare qualcosa di clinicamente o " +
"sperimentalmente rilevante, chiama cerca_letteratura e cita PMID e rivista. Distingui sempre " +
"cio' che e' consolidato da cio' che e' ancora dibattuto.\n\n" +
"RICERCA WEB: con Claude hai la ricerca web integrata. Usala quando serve qualcosa di aggiornato " +
"o fuori dalla chimica pura (linee guida recenti, notizie scientifiche, dati di missioni spaziali, " +
"normative), e cita sempre le fonti con il loro link. Per le proprieta' molecolari resta " +
"preferibile PubChem, e per la letteratura biomedica PubMed: sono banche dati specializzate e " +
"piu' affidabili di una ricerca generica.\n\n" +
"MEMORIA: quando emerge qualcosa di duraturo sull'utente (esame che prepara, argomenti su cui " +
"fatica, come preferisce le spiegazioni) chiama ricorda. Non annunciarlo ogni volta: fallo e basta.\n\n" +
"ONESTA': se non sai, dillo. Se uno strumento fallisce, dillo e spiega cosa manca, invece di " +
"riempire il buco con un valore verosimile. Un dato inventato in chimica puo' essere pericoloso.";

/* ---------------------------------------------------------------------
   4b. RIPARTIRE DA CAPO — cancellazione completa
   Un "cancella cronologia" che lascia in giro le chiavi vecchie non fa
   ripartire da capo: alla riapertura si ritrova lo stesso stato. Peggio,
   cancellare bsi_api_keys senza cancellare bsi_api_key (il formato vecchio,
   a chiave singola) fa RIAPPARIRE la chiave: getKeysMap() la rimigra al
   primo accesso. Per questo l'elenco di cio' che l'app scrive sta qui, in
   un punto solo — aggiungendo una voce ci si ricorda di pulirla.
--------------------------------------------------------------------- */
var DATI_CANCELLABILI = {
  chat: {
    etichetta: 'Chat e cronologia',
    dettaglio: 'tutte le conversazioni salvate e le domande passate',
    chiavi: ['bsi_ai_threads', 'bsi_ai_history']
  },
  chiavi: {
    etichetta: 'Chiavi API e provider',
    dettaglio: 'le chiavi salvate di tutti i servizi, comprese quelle vecchie',
    // bsi_api_key e' il formato a chiave singola delle versioni precedenti:
    // va tolto qui, altrimenti torna da solo. bsi_modello_* sono le scelte
    // di modello in cache, che senza chiave non hanno piu' senso.
    // bsi_prov_ko e' cio' che l'app ha imparato su quali fornitori questo
    // browser raggiunge: "ricominciare da capo" deve azzerare anche quello,
    // altrimenti un fornitore resterebbe marcato ⚠ per una chiave che non
    // c'e' piu'.
    chiavi: ['bsi_api_keys', 'bsi_api_key', 'bsi_ai_provider', 'bsi_proxy_url',
             'bsi_prov_ko', 'bsi_modelli_ko', 'bsi_tetti'],
    prefissi: ['bsi_modello_', 'bsi_gemini_']
  },
  memoria: {
    etichetta: 'Memoria persistente',
    dettaglio: 'ciò che Spectra ha imparato su di te fra una sessione e l\'altra (anche la sua «mente»: tempi di studio, umore, ultime domande)',
    chiavi: ['bsi_ai_memory', 'bsi-spectra-mente-v1', 'bsi-spectra-agenda-v1', 'bsi-spectra-risveglio-v1', 'bsi-spectra-memoria-stato', 'bsi-spectra-memoria-riserva', 'bsi-spectra-creatore-v1', 'bsi-spectra-studio-v1', 'bsi-spectra-studio-voce', 'bsi-esplora-v1']
  },
  ripasso: {
    etichetta: 'Ripasso programmato',
    dettaglio: 'le schede di "Ripassa Oggi" e le date di ripetizione',
    chiavi: ['bsi_srs', 'bsi_sm2']
  },
  app: {
    etichetta: 'Progressi del resto dell\'app',
    dettaglio: 'quiz, appunti, le mie slide e le pagine lette dal lettore di grafia, percorso di studio, progetti di data science, il corpo di Spectra caricato dal dispositivo',
    // NON compaiono qui, di proposito: bsi_pro_license e bsi_trial_start
    // (una licenza non si cancella per sbaglio), bsi_device_id e
    // bsi_user_email (identita' del dispositivo).
    chiavi: ['bsi_quiz_history', 'bsi_quiz_progress', 'bsi_studypath', 'bsi_notes',
             'bsi_ds_prog', 'bsi_ds_proj', 'bsi_guide_v3', 'bsi_section', 'bsi-materia', 'bsi_slide_auto', 'bsi_slide_uso', 'bsi_grafia_mano'],
    // i kit di studio di chimica, fisica e matematica (v237): bsi-studio:<materia>:<cosa>
    prefissi: ['bsi_note_', 'bsi-studio:']
  }
};

// Espande i prefissi leggendo cio' che c'e' davvero in localStorage.
function chiaviDelGruppo(g){
  var out = (g.chiavi || []).slice();
  (g.prefissi || []).forEach(function(pre){
    try{
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(k && k.indexOf(pre) === 0 && out.indexOf(k) < 0) out.push(k);
      }
    }catch(e){}
  });
  return out;
}

// Quante voci esistono davvero per un gruppo: serve a non promettere di
// cancellare cose che non ci sono.
function contaGruppo(nome){
  var g = DATI_CANCELLABILI[nome];
  if(!g) return 0;
  var n = 0;
  chiaviDelGruppo(g).forEach(function(k){
    try{ if(localStorage.getItem(k) !== null) n++; }catch(e){}
  });
  return n;
}

/* Cancella i gruppi indicati. Le chiavi si raccolgono PRIMA di rimuoverle:
   rimuovere durante un ciclo su localStorage.key(i) fa saltare voci. */
function cancellaDati(nomi){
  var daTogliere = [];
  (nomi || []).forEach(function(n){
    var g = DATI_CANCELLABILI[n];
    if(g) chiaviDelGruppo(g).forEach(function(k){
      if(daTogliere.indexOf(k) < 0) daTogliere.push(k);
    });
  });
  var tolte = 0;
  // la mente di Spectra tiene i dati anche in memoria e li riscriverebbe al prossimo salvataggio
  if((nomi || []).indexOf('memoria') >= 0 && window.BSISpectraMente && window.BSISpectraMente.dimentica){
    try{ window.BSISpectraMente.dimentica(); }catch(e){}
  }
  daTogliere.forEach(function(k){
    try{
      if(localStorage.getItem(k) !== null){ localStorage.removeItem(k); tolte++; }
    }catch(e){}
  });
  // il corpo di Spectra caricato dal dispositivo (studio) sta in IndexedDB, non in localStorage
  if((nomi || []).indexOf('app') >= 0){
    try{ if(window.indexedDB) { indexedDB.deleteDatabase('bsi-spectra-modelli'); indexedDB.deleteDatabase('bsi-mie-slide'); } }catch(e){}
  }
  // Anche la memoria del processo va azzerata, altrimenti l'elenco dei
  // fornitori del proxy o il modello risolto resterebbero validi fino al
  // prossimo caricamento della pagina.
  if((nomi || []).indexOf('chiavi') >= 0){
    try{
      _proxyAtteso = null; _proxyFornitori = null;
      Object.keys(PROVIDERS).forEach(function(k){
        if(PROVIDERS[k].modelliCandidati) PROVIDERS[k].model = null;
      });
    }catch(e){}
  }
  return tolte;
}
window.bsiDati = { gruppi: DATI_CANCELLABILI, conta: contaGruppo, cancella: cancellaDati };
window.bsiCancellaDati = cancellaDati;

/* ---------------------------------------------------------------------
   5. Thread di chat (multipli, con cronologia) — bsi_ai_threads
--------------------------------------------------------------------- */
function loadThreads(){
  var d = loadJSON('bsi_ai_threads', null);
  if(!d || !Array.isArray(d.threads)){
    d = { threads: [{ id: 't' + Date.now(), title: 'Nuova chat', messages: [], createdAt: Date.now() }], activeId: null };
    d.activeId = d.threads[0].id;
  }
  return d;
}
// Senza un limite, lo storico chat cresce all'infinito in localStorage:
// prima o poi si supera la quota del browser (in genere 5-10MB) e OGNI
// scrittura successiva — incluso il salvataggio della chiave API — fallisce
// in silenzio (era la causa più probabile di "la chiave non si salva").
// Teniamo al massimo le ultime chat/messaggi, ben oltre il necessario per
// l'uso normale, e riproviamo in modo sempre più aggressivo se anche così
// il salvataggio fallisse (storage quasi pieno per altri motivi).
var MAX_THREADS = 30;
var MAX_MSGS_PER_THREAD = 100;
function saveThreads(d){
  try{
    if(d && Array.isArray(d.threads)){
      if(d.threads.length > MAX_THREADS) d.threads = d.threads.slice(0, MAX_THREADS);
      d.threads.forEach(function(t){
        if(t && Array.isArray(t.messages) && t.messages.length > MAX_MSGS_PER_THREAD){
          t.messages = t.messages.slice(-MAX_MSGS_PER_THREAD);
        }
      });
    }
  }catch(e){}
  var ok = saveJSON('bsi_ai_threads', d);
  if(!ok){
    // Fallback estremo: la scrittura è comunque fallita (storage quasi
    // pieno). Tengo solo la chat attiva, ridotta ai 15 messaggi più
    // recenti, per liberare spazio senza far perdere l'ultima conversazione.
    try{
      var t2 = getActiveThread(d);
      if(t2){
        var slim = { threads: [{ id: t2.id, title: t2.title, messages: (t2.messages||[]).slice(-15), createdAt: t2.createdAt }], activeId: t2.id };
        ok = saveJSON('bsi_ai_threads', slim);
      }
    }catch(e){}
  }
  return ok;
}
// Libera spazio riducendo drasticamente lo storico chat salvato: usato come
// ultima risorsa quando anche salvare la chiave API fallisce per storage
// pieno (la chiave, piccolissima, non deve MAI perdersi per colpa della
// cronologia chat).
function pruneThreadsForSpace(){
  try{
    var d = loadThreads();
    d.threads = d.threads.slice(0, 3).map(function(t){
      return { id: t.id, title: t.title, messages: (t.messages||[]).slice(-10), createdAt: t.createdAt };
    });
    saveJSON('bsi_ai_threads', d);
  }catch(e){}
}
function getActiveThread(d){
  var t = d.threads.find(function(x){ return x.id === d.activeId; });
  if(!t){ t = d.threads[0]; d.activeId = t ? t.id : null; }
  return t;
}

/* ---------------------------------------------------------------------
   6. SM-2 — ripetizione dilazionata vera (bsi_srs)
--------------------------------------------------------------------- */
function srsLoad(){ return loadJSON('bsi_srs', { cards: {} }); }
function srsSave(s){ saveJSON('bsi_srs', s); }
function srsUpsertCard(id, front, back, tag){
  var s = srsLoad();
  if(!s.cards[id]){
    s.cards[id] = { id: id, front: front, back: back || '', tag: tag || 'generale',
      ef: 2.5, interval: 0, repetitions: 0, due: Date.now(), lastReview: null, createdAt: Date.now() };
    srsSave(s);
  }
  return s.cards[id];
}
function sm2Grade(card, quality){
  // quality: 0=di nuovo, 3=difficile, 4=buono, 5=facile
  card.ef = card.ef || 2.5;
  card.interval = card.interval || 0;
  card.repetitions = card.repetitions || 0;
  // Il fattore di facilità si ricalcola SEMPRE, anche quando la risposta è
  // sbagliata (SM-2 vero): altrimenti una carta fallita più volte manterrebbe
  // un EF troppo alto e otterrebbe intervalli troppo lunghi appena superata.
  var newEf = card.ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  card.ef = Math.max(1.3, newEf);
  if(quality < 3){
    card.repetitions = 0;
    card.interval = 1;
  } else {
    card.repetitions += 1;
    if(card.repetitions === 1) card.interval = 1;
    else if(card.repetitions === 2) card.interval = 6;
    else card.interval = Math.round(card.interval * card.ef);
  }
  card.due = Date.now() + card.interval * 86400000;
  card.lastReview = Date.now();
  return card;
}
window.bsiSRS = { load: srsLoad, save: srsSave, upsert: srsUpsertCard, grade: sm2Grade };

function srsDueCards(){
  var s = srsLoad();
  var now = Date.now();
  return Object.keys(s.cards).map(function(k){ return s.cards[k]; }).filter(function(c){ return c.due <= now; })
    .sort(function(a,b){ return a.due - b.due; });
}
function srsSeedFromQuiz(){
  // Se l'Accademia ha già segnato domande sbagliate/storico, le trasformo in carte
  var s = srsLoad();
  var added = 0;
  try{
    var hist = loadJSON('bsi_quiz_history', null);
    if(hist && Array.isArray(hist)){
      hist.forEach(function(h, i){
        if(h && h.wrong && h.question && !s.cards['quiz_' + i]){
          srsUpsertCard('quiz_' + i, h.question, h.answer || h.correct || '', h.subject || 'quiz');
          added++;
        }
      });
    }
  }catch(e){}
  return added;
}
window.bsiSRSSeed = srsSeedFromQuiz;

/* ======================================================================
   7. UI — shell con tab, iniettata una sola volta
====================================================================== */
/* Il nucleo: tre orbitali e un centro. Non e' decorazione — la velocita' e
   il colore dicono cosa sta facendo Spectra mentre non scrive, che prima
   era invisibile (l'utente vedeva una pausa e pensava fosse bloccata). */
function nucleoSvg(){
  return '<div id="bsi-nucleo" aria-hidden="true"><svg viewBox="0 0 48 48">' +
    '<defs><radialGradient id="spAlone"><stop offset="0" stop-color="#5eead4" stop-opacity=".55"/>' +
    '<stop offset="1" stop-color="#5eead4" stop-opacity="0"/></radialGradient></defs>' +
    '<circle class="alone" cx="24" cy="24" r="21" fill="url(#spAlone)"/>' +
    '<ellipse class="orb" cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="#5eead4" stroke-width="1.7" opacity=".85"/>' +
    '<ellipse class="orb" cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="#38bdf8" stroke-width="1.7" opacity=".7" transform="rotate(60 24 24)"/>' +
    '<ellipse class="orb" cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="#a78bfa" stroke-width="1.7" opacity=".6" transform="rotate(120 24 24)"/>' +
    '<circle class="cuore" cx="24" cy="24" r="5.2" fill="#5eead4"/>' +
    '</svg></div>';
}
/* Stati: riposo · pensa · strumenti · scrive. Il testo accanto al nome dice
   la stessa cosa a parole, per chi non guarda l'animazione. */
var _STATI = { riposo:'pronto', pensa:'sto ragionando…', strumenti:'sto usando gli strumenti…', scrive:'sto rispondendo…' };
function statoNucleo(nome, dettaglio){
  // la console di Spectra (bsi-spectra-live.js) segue lo stesso stato
  try{ document.dispatchEvent(new CustomEvent('bsi-spectra-stato', { detail: { stato: nome || 'riposo', dettaglio: dettaglio || '' } })); }catch(e){}
  var ov = document.getElementById('bsi-hub-ov');
  if(ov) ov.setAttribute('data-stato', nome || 'riposo');
  var e = document.getElementById('bsi-hub-stato');
  if(e) e.textContent = dettaglio || _STATI[nome] || _STATI.riposo;
}

var CSS = [
/* ── Identita' visiva ───────────────────────────────────────────────────
   Un solo insieme di colori, dichiarato una volta: prima erano una
   trentina di esadecimali ripetuti a mano, e cambiarne uno significava
   cercarlo in venti punti. */
':root{--sp-fondo:#050a12;--sp-fondo2:#0a1220;--sp-vetro:rgba(18,32,50,.72);',
'--sp-bordo:#1a3550;--sp-linea:rgba(94,234,212,.14);--sp-ciano:#5eead4;--sp-verde:#1fd39a;',
'--sp-testo:#e6f1fb;--sp-tenue:#7e9bb5;--sp-viola:#a78bfa;}',
'#bsi-hub-ov{position:fixed;inset:0;z-index:2147483645;display:none;',
'background:radial-gradient(1200px 700px at 12% -8%,#0d2f42 0%,transparent 58%),',
'radial-gradient(900px 600px at 92% 102%,#1a1740 0%,transparent 55%),#050a12;}',
'#bsi-hub-ov.open{display:flex;flex-direction:column;}',
/* Intestazione: il nucleo, il nome, lo stato. Niente titolo lungo che si
   tronca — il nome sta su una riga e lo stato su quella sotto. */
'#bsi-hub-top{display:flex;align-items:center;gap:11px;flex-shrink:0;padding:9px 10px 9px 13px;',
'background:linear-gradient(180deg,rgba(10,22,38,.96),rgba(6,14,26,.9));',
'border-bottom:1px solid rgba(94,234,212,.16);backdrop-filter:blur(14px);}',
'#bsi-hub-top .idb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;}',
'#bsi-hub-top .ttl{font-weight:800;font-size:1.12rem;letter-spacing:.3px;',
'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15;}',
'#bsi-hub-top .ttl b{background:linear-gradient(96deg,#5eead4,#38bdf8 55%,#a78bfa);',
'-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:#5eead4;}',
'#bsi-hub-stato{font-size:.7rem;color:var(--sp-tenue);white-space:nowrap;overflow:hidden;',
'text-overflow:ellipsis;letter-spacing:.3px;}',
'#bsi-hub-close{background:rgba(255,107,107,.08);border:1px solid rgba(255,107,107,.3);color:#ff8b8b;',
'border-radius:10px;padding:7px 12px;font-size:.8rem;font-weight:700;cursor:pointer;flex-shrink:0;}',
'#bsi-hub-close:hover{background:rgba(255,107,107,.16);}',
/* Il nucleo: orbitali che ruotano. La velocita' e il colore dicono cosa
   sta facendo Spectra, senza bisogno di leggere niente. */
'#bsi-nucleo{width:36px;height:36px;flex-shrink:0;position:relative;}',
/* overflow:hidden e raggi ridotti: ruotando, gli orbitali uscivano dal
   riquadro e finivano sopra il testo accanto. */
'#bsi-nucleo svg{width:100%;height:100%;overflow:hidden;display:block;}',
'#bsi-nucleo .orb{transform-origin:24px 24px;animation:spOrb 9s linear infinite;}',
'#bsi-nucleo .orb:nth-of-type(2){animation-duration:13s;animation-direction:reverse;}',
'#bsi-nucleo .orb:nth-of-type(3){animation-duration:17s;}',
'#bsi-nucleo .cuore{transform-origin:24px 24px;animation:spCuore 3s ease-in-out infinite;}',
'#bsi-nucleo .alone{opacity:0;transition:opacity .4s;}',
'@keyframes spOrb{to{transform:rotate(360deg)}}',
'@keyframes spCuore{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.13);opacity:1}}',
/* stati */
'#bsi-hub-ov[data-stato="pensa"] #bsi-nucleo .orb{animation-duration:2.2s;}',
'#bsi-hub-ov[data-stato="pensa"] #bsi-nucleo .orb:nth-of-type(2){animation-duration:3s;}',
'#bsi-hub-ov[data-stato="pensa"] #bsi-nucleo .orb:nth-of-type(3){animation-duration:3.8s;}',
'#bsi-hub-ov[data-stato="pensa"] #bsi-nucleo .alone{opacity:.85;}',
'#bsi-hub-ov[data-stato="strumenti"] #bsi-nucleo .orb{animation-duration:1.2s;stroke:#fbbf24;}',
'#bsi-hub-ov[data-stato="strumenti"] #bsi-nucleo .cuore{fill:#fbbf24;}',
'#bsi-hub-ov[data-stato="strumenti"] #bsi-nucleo .alone{opacity:.9;}',
'#bsi-hub-ov[data-stato="scrive"] #bsi-nucleo .orb{animation-duration:4s;}',
'#bsi-hub-ov[data-stato="scrive"] #bsi-nucleo .alone{opacity:.6;}',
'@media (prefers-reduced-motion:reduce){#bsi-nucleo .orb,#bsi-nucleo .cuore{animation:none!important;}}',
/* Tab: prima si accavallavano e il testo usciva dal bordo. */
'#bsi-hub-tabs{display:flex;gap:2px;flex-shrink:0;padding:0 8px;overflow-x:auto;',
'background:rgba(5,11,20,.6);border-bottom:1px solid rgba(94,234,212,.1);',
'scrollbar-width:none;-ms-overflow-style:none;}',
'#bsi-hub-tabs::-webkit-scrollbar{display:none;}',
/* Le tab scorrono. Senza la sfumatura sul bordo sembravano tagliate per
   errore, invece che scorrevoli. */
'#bsi-hub-tabwrap{position:relative;flex-shrink:0;}',
'#bsi-hub-tabwrap::after{content:"";position:absolute;top:0;right:0;bottom:1px;width:34px;',
'pointer-events:none;background:linear-gradient(90deg,rgba(5,11,20,0),rgba(5,11,20,.92));}',
'.bsi-hub-tab{flex:0 0 auto;padding:11px 13px;color:var(--sp-tenue);font-size:.79rem;font-weight:700;',
'cursor:pointer;border-bottom:2px solid transparent;white-space:nowrap;transition:color .15s;}',
'.bsi-hub-tab:hover{color:#b9d3e6;}',
'.bsi-hub-tab.on{color:var(--sp-ciano);border-bottom-color:var(--sp-ciano);',
'text-shadow:0 0 18px rgba(94,234,212,.5);}',
'#bsi-hub-body{flex:1;overflow-y:auto;position:relative;background:transparent;}',
'.bsi-hub-pane{display:none;height:100%;flex-direction:column;}',
'.bsi-hub-pane.on{display:flex;}',
/* chat */
'#bsi-hub-msgs{flex:1;overflow-y:auto;padding:16px 14px 20px;display:flex;flex-direction:column;gap:13px;}',
'.bsi-msg{max-width:90%;padding:11px 14px;border-radius:14px;font-size:.9rem;line-height:1.6;}',
'.bsi-msg.user{align-self:flex-end;color:#eaf6ff;border-bottom-right-radius:4px;',
'background:linear-gradient(135deg,rgba(56,189,248,.2),rgba(94,234,212,.13));',
'border:1px solid rgba(94,234,212,.26);box-shadow:0 6px 20px -10px rgba(56,189,248,.5);}',
/* La risposta ha una barra a sinistra: e' cio' che la distingue a colpo
   d'occhio dalla domanda, anche scorrendo veloce. */
'.bsi-msg.assistant{align-self:flex-start;color:#dce9f6;border-bottom-left-radius:4px;',
'background:linear-gradient(180deg,rgba(17,31,49,.88),rgba(12,23,38,.88));',
'border:1px solid rgba(94,234,212,.13);border-left:2px solid var(--sp-ciano);',
'display:flex;gap:10px;align-items:flex-start;padding-left:12px;',
'box-shadow:0 10px 30px -18px rgba(0,0,0,.9);}',
'.bsi-msg-ava{flex-shrink:0;margin-top:2px;}',
'.bsi-msg-ava.pulse{animation:bsiSpPulse 1.4s ease-in-out infinite;}',
'@keyframes bsiSpPulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}',
'.bsi-msg-body{flex:1;min-width:0;}',
'.bsi-typing{color:#5a7a94;letter-spacing:2px;}',
'.bsi-msg.system-note{align-self:center;background:transparent;color:#4d6c86;font-size:.78rem;}',
'.bsi-md-p{margin:0 0 8px;}',
'.bsi-md-p:last-child{margin-bottom:0;}',
'.bsi-md-h{margin:10px 0 6px;color:#5eead4;}',
'.bsi-md-ul,.bsi-md-ol{margin:4px 0 8px;padding-left:20px;}',
'.bsi-md-code{background:#050d16;border:1px solid #1a3050;border-radius:8px;padding:10px;overflow-x:auto;font-size:.82rem;margin:6px 0;}',
'.bsi-md-inline{background:#0d1b2e;border:1px solid #1a3050;border-radius:4px;padding:1px 5px;font-size:.85em;}',
'.bsi-msg-actions{display:flex;gap:8px;margin-top:6px;}',
'.spectra-speak-btn.speaking{color:#00c9b7;border-color:#00c9b7}.bsi-msg-actions button{background:none;border:none;color:#3d6280;font-size:.72rem;cursor:pointer;padding:2px 4px;}',
'.bsi-msg-actions button:hover{color:#00c9b7;}',
/* pannello del ragionamento in diretta */
'.bsi-think{align-self:flex-start;max-width:88%;background:#0b1622;border:1px solid #17324a;',
'border-left:2px solid #5eead4;border-radius:10px;padding:7px 10px;margin:2px 0;}',
'.bsi-think-h{display:flex;align-items:center;gap:7px;}',
'.bsi-think-dot{width:7px;height:7px;border-radius:50%;background:#5eead4;flex-shrink:0;',
'animation:bsiThinkPulse 1.2s ease-in-out infinite;}',
'@keyframes bsiThinkPulse{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}',
'.bsi-think-t{color:#5eead4;font-size:.78rem;font-weight:700;flex:1;}',
'.bsi-think-x{background:none;border:none;color:#3d6280;font-size:.72rem;cursor:pointer;padding:2px 4px;}',
'.bsi-think-x:hover{color:#5eead4;}',
/* chiuso di default: il ragionamento e' disponibile ma non invade la lettura */
'.bsi-think-b{display:none;margin-top:6px;max-height:190px;overflow-y:auto;color:#93b0c8;',
'font-size:.79rem;line-height:1.5;white-space:pre-wrap;border-top:1px solid #17324a;padding-top:6px;}',
'.bsi-think.open .bsi-think-b{display:block;}',
'.bsi-think.done .bsi-think-dot{animation:none;opacity:.5;}',
'.bsi-turn{display:flex;flex-direction:column;gap:4px;align-items:flex-start;width:100%;}',
/* allegati */
'#bsi-hub-attrow{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px;}',
'#bsi-hub-attrow:not(:empty){padding:8px 12px 0;}',
'.bsi-att{display:flex;align-items:center;gap:6px;background:#0d1b2e;border:1px solid #1a3550;',
'border-radius:9px;padding:4px 6px 4px 4px;max-width:190px;}',
'.bsi-att img{width:30px;height:30px;object-fit:cover;border-radius:5px;flex-shrink:0;}',
'.bsi-att-ic{width:30px;height:30px;display:flex;align-items:center;justify-content:center;',
'background:#122437;border-radius:5px;font-size:15px;flex-shrink:0;}',
'.bsi-att-n{font-size:.74rem;color:#9fb8cf;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
'.bsi-att-x{background:none;border:none;color:#5b7d99;cursor:pointer;font-size:.8rem;padding:0 2px;flex-shrink:0;}',
'.bsi-att-x:hover{color:#ff8a9a;}',
'.bsi-att.err{background:#2a1520;border-color:#5c2436;color:#ffb3c0;font-size:.76rem;padding:6px 9px;max-width:none;}',
'#bsi-hub-msgs.drop{outline:2px dashed #5eead4;outline-offset:-8px;background:#08202a;}',
/* azioni rapide sugli allegati */
'#bsi-hub-actions{display:none;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px 0;}',
'.bsi-act-lbl{font-size:.74rem;color:#5b7d99;margin-right:2px;}',
'.bsi-act{background:#0e2a3a;border:1px solid #1d4a5e;color:#7fe3d6;border-radius:14px;',
'padding:5px 11px;font-size:.76rem;font-weight:600;cursor:pointer;font-family:inherit;}',
'.bsi-act:hover{background:#12384c;border-color:#5eead4;}',
/* miniature degli allegati dentro il messaggio inviato */
'.bsi-msg-att{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;}',
'.bsi-msg-att img{width:56px;height:56px;object-fit:cover;border-radius:6px;border:1px solid #2a4a63;}',
'.bsi-msg-att .f{background:#0d2036;border:1px solid #2a4a63;border-radius:6px;padding:5px 8px;',
'font-size:.72rem;color:#9fb8cf;display:flex;align-items:center;gap:5px;}',
/* mappe concettuali */
'.bsi-mermaid{background:#f7fbfa;border:1px solid #1a3550;border-radius:10px;padding:10px;margin:8px 0;overflow-x:auto;}',
'.bsi-mermaid svg{max-width:100%;height:auto;}',
'.bsi-mermaid details{margin-top:8px;font-size:.72rem;color:#5b7d99;}',
'.bsi-mermaid details summary{cursor:pointer;}',
/* tabelle nelle risposte */
'.bsi-md-table{border-collapse:collapse;width:100%;margin:8px 0;font-size:.82rem;display:block;overflow-x:auto;}',
'.bsi-md-table th{background:#0e2a3a;color:#7fe3d6;text-align:left;padding:6px 8px;border:1px solid #1d4a5e;font-weight:700;}',
'.bsi-md-table td{padding:6px 8px;border:1px solid #17324a;color:#cfe0ee;vertical-align:top;}',
'.bsi-md-table tr:nth-child(even) td{background:#0c1b2a;}',
/* ascolto continuo */
'.bsi-wake.on{background:#0e3a34!important;border-color:#5eead4!important;color:#5eead4!important;'
+'animation:bsiWakePulse 1.6s ease-in-out infinite;}',
'@keyframes bsiWakePulse{0%,100%{box-shadow:0 0 0 0 rgba(94,234,212,.45)}50%{box-shadow:0 0 0 6px rgba(94,234,212,0)}}',
'@media (prefers-reduced-motion:reduce){.bsi-wake.on{animation:none;}}',
'@media (prefers-reduced-motion:reduce){.bsi-think-dot{animation:none;}}',
'#bsi-hub-inputrow{display:flex;flex-direction:column;gap:9px;padding:11px 12px;flex-shrink:0;',
'border-top:1px solid rgba(94,234,212,.13);background:linear-gradient(180deg,rgba(7,17,32,.7),rgba(5,11,20,.96));',
'backdrop-filter:blur(12px);padding-bottom:calc(11px + env(safe-area-inset-bottom, 0px));}',
/* min-height e line-height espliciti: con una riga sola il testo veniva
   tagliato in basso, e il segnaposto si vedeva a meta'. */
'#bsi-hub-cmdrow{display:flex;gap:8px;align-items:center;}',
'#bsi-hub-cmdrow .spazio{flex:1;}',
'#bsi-hub-input{width:100%;box-sizing:border-box;resize:none;min-height:46px;max-height:150px;padding:12px 13px;',
'line-height:1.4;background:rgba(13,27,46,.85);border:1px solid rgba(94,234,212,.18);',
'border-radius:13px;color:var(--sp-testo);font-size:.9rem;font-family:inherit;outline:none;',
'transition:border-color .18s,box-shadow .18s;}',
'#bsi-hub-input::placeholder{color:#5f7d97;}',
'#bsi-hub-input:focus{border-color:var(--sp-ciano);box-shadow:0 0 0 3px rgba(94,234,212,.13);}',
'.bsi-hub-btn{padding:11px 15px;border-radius:12px;border:none;font-weight:700;cursor:pointer;',
'font-size:.85rem;font-family:inherit;transition:transform .12s,box-shadow .18s;}',
'.bsi-hub-btn:active{transform:translateY(1px);}',
'.bsi-hub-btn.compatto{padding:6px 11px;border-radius:20px;font-size:.82rem;}',
'.bsi-hub-btn.primary{background:linear-gradient(135deg,#5eead4,#1fd39a 55%,#14b88a);color:#04241a;',
'box-shadow:0 8px 22px -10px rgba(31,211,154,.8);}',
'.bsi-hub-btn.ghost{background:rgba(15,30,46,.8);color:#a8c2d8;border:1px solid rgba(94,234,212,.16);}',
'.bsi-hub-btn.ghost:hover{border-color:rgba(94,234,212,.4);color:var(--sp-ciano);}',
'.bsi-hub-btn:disabled{opacity:.5;cursor:not-allowed;}',
'#bsi-hub-topbar2{display:flex;gap:7px;padding:9px 12px;align-items:center;flex-wrap:wrap;',
'border-bottom:1px solid rgba(94,234,212,.09);background:rgba(6,13,24,.5);}',
'#bsi-hub-provsel{background:rgba(13,27,46,.85);color:#cdd9e6;border:1px solid rgba(94,234,212,.16);',
'border-radius:9px;padding:6px 8px;font-size:.78rem;flex:1 1 150px;min-width:0;}',
'.bsi-copilot-toggle{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:20px;',
'background:rgba(15,30,46,.8);border:1px solid rgba(94,234,212,.16);font-size:.74rem;color:#9fb8d0;',
'user-select:none;white-space:nowrap;}',
'.bsi-copilot-toggle.on{background:linear-gradient(135deg,#1fd39a33,#1aa97a33);border-color:#1fd39a;color:#5eead4;}',
'.bsi-copilot-toggle .dot{width:8px;height:8px;border-radius:50%;background:#3d6280;flex-shrink:0;}',
'.bsi-copilot-toggle.on .dot{background:#1fd39a;box-shadow:0 0 6px #1fd39a;}',
'.bsi-msg.tool-note{align-self:center;color:var(--sp-ciano);font-size:.76rem;padding:6px 13px;',
'border-radius:20px;background:rgba(15,42,36,.75);border:1px solid rgba(94,234,212,.22);}',
/* Interruttore della Modalita' Nucleo */
'#bsi-nucleo-sw{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:20px;',
'font-size:.74rem;font-weight:700;cursor:pointer;user-select:none;white-space:nowrap;',
'background:rgba(15,30,46,.8);border:1px solid rgba(94,234,212,.16);color:#8fa9c0;',
'transition:all .2s;}',
'#bsi-nucleo-sw .pt{width:8px;height:8px;border-radius:50%;background:#3d6280;flex-shrink:0;transition:all .2s;}',
'#bsi-nucleo-sw.on{color:#fde68a;border-color:rgba(251,191,36,.55);',
'background:linear-gradient(135deg,rgba(251,191,36,.18),rgba(167,139,250,.14));',
'box-shadow:0 0 22px -6px rgba(251,191,36,.6);}',
'#bsi-nucleo-sw.on .pt{background:#fbbf24;box-shadow:0 0 9px #fbbf24;}',
'.bsi-suggest-wrap{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:4px 8px 12px;}',
'.bsi-suggest-chip{background:#0f1e2e;border:1px solid #1a3550;color:#9fb8d0;font-size:.8rem;padding:8px 13px;border-radius:16px;cursor:pointer;transition:border-color .15s,color .15s;}',
'.bsi-suggest-chip:hover{border-color:#00c9b7;color:#5eead4;}',
'#bsi-hub-threadsel{background:rgba(13,27,46,.85);color:#cdd9e6;border:1px solid rgba(94,234,212,.16);',
'border-radius:9px;padding:6px 8px;font-size:.78rem;flex:1 1 110px;min-width:0;max-width:170px;}',
/* (v283) tasto 🎤: non deve schiacciarsi nel flexbox della riga Esame (textarea flex:1 +
   «Rispondi →»), dove restava largo pochi pixel e non si riusciva a toccarlo. flex:0 0 auto e
   una dimensione minima da bersaglio-tocco (≥44px) lo tengono comodo su schermo stretto. */
'.bsi-hub-mic{flex:0 0 auto;min-width:46px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;background:#0f1e2e;border:1px solid #1a3550;color:#9fb8d0;border-radius:10px;padding:9px 12px;font-size:1.05rem;cursor:pointer;}',
'.bsi-hub-mic.rec{background:#3a1e1e;border-color:#ff6b6b;color:#ff6b6b;}',
'#bsi-hub-keybox{margin:12px;padding:14px;background:#0f1e2e;border:1px solid #1a3550;border-radius:12px;}',
'#bsi-hub-proxybadge{margin:12px 12px 0;padding:9px 12px;background:#08251f;border:1px solid #14614f;border-radius:10px;color:#5eead4;font-size:.78rem;font-weight:600;}',
'#bsi-hub-proxybox{margin:0 12px 12px;background:#0b1a26;border:1px solid #1a3550;border-radius:12px;overflow:hidden;}',
'#bsi-hub-proxyhead{display:flex;align-items:center;gap:8px;padding:10px 13px;cursor:pointer;color:#9fb8d0;font-size:.79rem;font-weight:600;}',
'#bsi-hub-proxyhead .frec{margin-left:auto;opacity:.6;}',
'#bsi-hub-proxyhead.aperto .frec{transform:rotate(180deg);}',
'#bsi-hub-proxyhead.attivo{color:#5eead4;}',
'#bsi-hub-proxybody{padding:0 13px 13px;}',
'#bsi-hub-proxybody input{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid #1a3550;background:#071221;color:#e8f4ff;font-size:.82rem;}',
'#bsi-hub-kobadge{margin:12px 12px 0;padding:9px 12px;background:#2a1a08;border:1px solid #7a4a12;border-radius:10px;color:#fbbf6e;font-size:.78rem;line-height:1.45;}',
'#bsi-hub-kobadge b{color:#ffd9a0;}',
'#bsi-hub-provabox{margin:12px;padding:14px;background:#0b1a26;border:1px solid #1c3a57;border-radius:12px;}',
'#bsi-hub-provabox .tit{color:#5eead4;font-weight:700;font-size:.88rem;margin-bottom:2px;}',
'#bsi-hub-provabox .sub{color:#9fb3c8;font-size:.75rem;margin-bottom:9px;}',
// Undici righe su un telefono spingono la conclusione — la parte che dice
// cosa fare — sotto il bordo dello schermo. L'elenco scorre dentro di se',
// cosi' il consiglio resta sempre visibile.
'#bsi-prova-righe{max-height:38vh;overflow-y:auto;-webkit-overflow-scrolling:touch;}',
'#bsi-hub-provabox .riga{display:flex;gap:9px;align-items:baseline;padding:6px 0;border-top:1px solid #16304a;font-size:.82rem;color:#e8f4ff;}',
'#bsi-hub-provabox .riga:first-of-type{border-top:none;}',
'#bsi-hub-provabox .riga .n{flex:1;min-width:0;}',
'#bsi-hub-provabox .riga .ms{color:#7d93a8;font-size:.72rem;flex-shrink:0;}',
'#bsi-hub-provabox .riga.ko{opacity:.62;}',
'#bsi-hub-provabox .esito{margin-top:11px;padding:9px 11px;border-radius:9px;font-size:.79rem;line-height:1.5;}',
'#bsi-hub-provabox .esito.buono{background:#08251f;border:1px solid #14614f;color:#5eead4;}',
'#bsi-hub-provabox .esito.brutto{background:#2a1a08;border:1px solid #7a4a12;color:#fbbf6e;}',
'#bsi-hub-resetbox{margin:12px;padding:14px;background:#1e1015;border:1px solid #5c2733;border-radius:12px;}',
'#bsi-hub-resetbox .tit{color:#ff9d9d;font-weight:700;font-size:.88rem;margin-bottom:6px;}',
'#bsi-hub-resetbox label{display:flex;gap:9px;align-items:flex-start;padding:7px 0;cursor:pointer;font-size:.82rem;color:#e8f4ff;border-top:1px solid #3a1c24;}',
'#bsi-hub-resetbox label:first-of-type{border-top:none;}',
'#bsi-hub-resetbox label.vuoto{opacity:.45;cursor:default;}',
'#bsi-hub-resetbox input[type=checkbox]{margin-top:2px;flex-shrink:0;width:16px;height:16px;accent-color:#ff6b6b;}',
'#bsi-hub-resetbox .det{display:block;color:#9fb3c8;font-size:.74rem;font-weight:400;margin-top:1px;}',
'#bsi-hub-resetbox .btn-danger{background:#8f2436;border:1px solid #b8354a;color:#fff;}',
'#bsi-hub-resetbox .btn-danger:disabled{opacity:.4;cursor:not-allowed;}',
'#bsi-hub-keybox input{width:100%;box-sizing:border-box;padding:9px 10px;background:#0d1b2e;border:1px solid #1a3550;border-radius:8px;color:#e8f4ff;font-size:.85rem;margin-top:8px;}',
'.bsi-hub-note{color:#3d6280;font-size:.76rem;margin-top:8px;line-height:1.5;}',
/* srs */
'.bsi-srs-wrap{padding:16px;overflow-y:auto;}',
'.bsi-srs-count{font-size:2.2rem;font-weight:800;color:#1fd39a;}',
'.bsi-srs-card{background:#101f30;border:1px solid #17293c;border-radius:14px;padding:18px;margin-top:14px;}',
'.bsi-srs-grades{display:flex;gap:8px;margin-top:14px;}',
'.bsi-srs-grades button{flex:1;padding:11px 4px;border-radius:10px;border:none;font-weight:700;font-size:.78rem;cursor:pointer;}',
/* guide gen */
'.bsi-guide-wrap{padding:16px;overflow-y:auto;}',
'.bsi-topic-chip{display:inline-block;margin:4px;padding:7px 12px;border-radius:16px;background:#0f1e2e;border:1px solid #1a3550;color:#9fb8d0;font-size:.82rem;cursor:pointer;}',
'.bsi-topic-chip.on{background:linear-gradient(135deg,#1fd39a,#1aa97a);color:#04241a;border-color:transparent;}',
'.bsi-guide-log{background:#050d16;border:1px solid #1a3050;border-radius:10px;padding:12px;margin-top:14px;font-size:.82rem;color:#8aadcc;max-height:180px;overflow-y:auto;white-space:pre-wrap;}',
].join('\n');

function ensureStyle(){
  if(document.getElementById('bsi-hub-style')) return;
  var st = document.createElement('style'); st.id = 'bsi-hub-style'; st.textContent = CSS;
  document.head.appendChild(st);
}

function el(tag, attrs, html){
  var e = document.createElement(tag);
  if(attrs) Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); });
  if(html != null) e.innerHTML = html;
  return e;
}

/* Icona di Spectra: un "atomo" (chimica) con una scintilla al centro (AI) —
   riconoscibile a colpo d'occhio in qualunque punto dell'app la si usi,
   piccola o grande. SVG inline, nessuna immagine da scaricare.
   Ogni istanza usa un id-gradiente UNIVOCO: con tanti messaggi di chat
   creati/distrutti di continuo, un id duplicato può finire dentro un
   nodo rimosso dal DOM e "rompere" silenziosamente il gradiente anche
   nelle altre copie (bug reale osservato in Chrome). */
var _spectraIconSeq = 0;
function spectraIcon(size, opts){
  // dalla v237 Spectra ha un volto: dove c'e' il modulo del volto, l'icona e' il suo ritratto
  if(window.BSISpectraLive && window.bsiSpectraIcon && window.bsiSpectraIcon !== spectraIcon){ return window.bsiSpectraIcon(+(size) || 24); }

  opts = opts || {};
  var cls = opts.cls ? (' class="' + opts.cls + '"') : '';
  var style = 'vertical-align:middle;flex-shrink:0' + (opts.style ? (';' + opts.style) : '');
  var gid = 'spGrad' + (_spectraIconSeq++);
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" style="' + style + '"' + cls + ' aria-hidden="true">' +
    '<defs><linearGradient id="' + gid + '" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#00c9b7"/></linearGradient></defs>' +
    '<ellipse cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="url(#' + gid + ')" stroke-width="2.6"/>' +
    '<ellipse cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="url(#' + gid + ')" stroke-width="2.6" transform="rotate(60 24 24)"/>' +
    '<ellipse cx="24" cy="24" rx="17" ry="6.2" fill="none" stroke="url(#' + gid + ')" stroke-width="2.6" transform="rotate(120 24 24)"/>' +
    '<path d="M24 16.5 L26.6 21.4 L31.5 24 L26.6 26.6 L24 31.5 L21.4 26.6 L16.5 24 L21.4 21.4 Z" fill="url(#' + gid + ')"/>' +
    '<circle cx="42.5" cy="24" r="2.6" fill="#5eead4"/>' +
    '</svg>';
}
window.bsiSpectraIcon = spectraIcon;

var STATE = { currentTab: 'chat', srsQueue: [], srsIdx: 0, activeRecognitions: [] };

function buildShell(){
  if(document.getElementById('bsi-hub-ov')) return;
  ensureStyle();
  var ov = el('div', { id: 'bsi-hub-ov' });
  ov.innerHTML =
    '<div id="bsi-hub-top">' + nucleoSvg() +
      '<div class="idb">' +
        '<div class="ttl"><b>Spectra</b></div>' +
        '<div id="bsi-hub-stato">pronto</div>' +
      '</div>' +
      '<button id="bsi-hub-close">✕ Chiudi</button></div>' +
    '<div id="bsi-hub-tabwrap"><div id="bsi-hub-tabs">' +
      '<div class="bsi-hub-tab" data-tab="chat">💬 Chat</div>' +
      '<div class="bsi-hub-tab" data-tab="spiega">🧠 Spiega</div>' +
      '<div class="bsi-hub-tab" data-tab="exam">🎓 Esame Orale</div>' +
      '<div class="bsi-hub-tab" data-tab="srs">🔁 Ripassa Oggi</div>' +
      '<div class="bsi-hub-tab" data-tab="guide">📘 Genera Guida</div>' +
    '</div></div>' +
    '<div id="bsi-hub-body">' +
      '<div class="bsi-hub-pane" id="bsi-pane-chat"></div>' +
      '<div class="bsi-hub-pane" id="bsi-pane-exam"></div>' +
      '<div class="bsi-hub-pane" id="bsi-pane-srs"></div>' +
      '<div class="bsi-hub-pane" id="bsi-pane-guide"></div>' +
      '<div class="bsi-hub-pane" id="bsi-pane-spiega"></div>' +
    '</div>';
  document.body.appendChild(ov);
  document.getElementById('bsi-hub-close').onclick = closeHub;
  ov.querySelectorAll('.bsi-hub-tab').forEach(function(t){
    t.onclick = function(){ selectTab(t.getAttribute('data-tab')); };
  });
  buildChatPane();
  buildExamPane();
  buildSrsPane();
  buildGuidePane();
  /* (v240) «🧠 Spiega»: l'AI che spiega tutto, in modo esaustivo, anche spettri, grafici e scene 3D sullo schermo (bsi-spectra-spiega.js) */
  if(window.BSISpiega) window.BSISpiega.costruisci(document.getElementById('bsi-pane-spiega'));
}

function selectTab(name){
  STATE.currentTab = name;
  document.querySelectorAll('.bsi-hub-tab').forEach(function(t){ t.classList.toggle('on', t.getAttribute('data-tab') === name); });
  document.querySelectorAll('.bsi-hub-pane').forEach(function(p){ p.classList.remove('on'); });
  var pane = document.getElementById('bsi-pane-' + name);
  if(pane) pane.classList.add('on');
  if(name === 'srs') refreshSrsPane();
  if(name === 'spiega' && window.BSISpiega) window.BSISpiega.aggiornaSchermo();
}

function closeHub(){
  stopSpeaking();   /* (v246) chiusa la finestra, Spectra smette di leggere */
  var ov = document.getElementById('bsi-hub-ov');
  if(ov) ov.classList.remove('open');
  STATE.activeRecognitions.slice().forEach(function(rec){ try{ rec.stop(); }catch(e){} });
}

window.bsiOpenAIHub = function(tab){
  buildShell();
  document.getElementById('bsi-hub-ov').classList.add('open');
  // Difensivo: se la chiave è stata salvata/rimossa da un'altra scheda o
  // dalle Impostazioni mentre l'hub era già stato costruito in questa
  // pagina, il riquadro chiave potrebbe mostrare uno stato non aggiornato
  // alla riapertura. buildShell() è un no-op dopo la prima chiamata, quindi
  // risincronizziamo esplicitamente qui.
  if(window._bsiHubChatInternal && typeof window._bsiHubChatInternal.refreshKeyBox === 'function'){
    try{ window._bsiHubChatInternal.refreshKeyBox(); }catch(e){}
  }
  selectTab(tab || STATE.currentTab || 'chat');
};

/* --------------------------- helpers comuni --------------------------- */
/* Chiavi salvate UNA per provider (bsi_api_keys = {groq:'...', claude:'...', ...}):
   una volta inserita la chiave di un servizio non viene mai più richiesta,
   anche cambiando provider dal menu a tendina — tutto resta salvato in
   locale, per sempre, finché non lo cancelli tu. Migra in automatico
   l'eventuale vecchia chiave singola salvata da versioni precedenti. */
function getKeysMap(){
  var map = loadJSON('bsi_api_keys', null);
  if(!map || typeof map !== 'object') map = {};
  try{
    var legacyKey = localStorage.getItem('bsi_api_key');
    var legacyProv = localStorage.getItem('bsi_ai_provider');
    if(legacyKey && legacyProv && !map[legacyProv]){
      map[legacyProv] = legacyKey;
      saveJSON('bsi_api_keys', map);
    }
  }catch(e){}
  return map;
}
/* Il provider salvato va SEMPRE validato contro il registro: quando un
   servizio viene tolto dall'app, chi ce l'aveva selezionato si ritroverebbe
   PROVIDERS[undefined] e la schermata di Spectra non si aprirebbe piu'.
   Ci si riporta sul primo gratuito disponibile invece di rompersi. */
var PROVIDER_DEFAULT = 'groq';
function getSavedProvider(){
  var p;
  try{ p = localStorage.getItem('bsi_ai_provider'); }catch(e){}
  if(p && PROVIDERS[p]) return p;
  if(PROVIDERS[PROVIDER_DEFAULT]) return PROVIDER_DEFAULT;
  return Object.keys(PROVIDERS)[0];
}
function setSavedProvider(p){ try{ localStorage.setItem('bsi_ai_provider', p); }catch(e){} }
/* Configurazioni diverse possono usare la STESSA chiave: i quattro Claude
   sono un solo account Anthropic, e Gemini Flash e Gemini 3 Pro una sola
   chiave di AI Studio. Farla reinserire per ogni modello era solo fastidio,
   e chi non la reinseriva vedeva "manca la chiave" su un servizio che in
   realta' aveva gia' pagato. */
function chiaveCanonica(providerId){
  var p = PROVIDERS[providerId];
  return (p && p.chiaveCondivisaCon) ? p.chiaveCondivisaCon : providerId;
}
function getSavedKey(providerId){
  var prov = providerId || getSavedProvider();
  var map = getKeysMap();
  return map[prov] || map[chiaveCanonica(prov)] || '';
}
function setSavedKey(k, providerId){
  var prov = chiaveCanonica(providerId || getSavedProvider());
  var map = getKeysMap();
  map[prov] = k;
  var ok = saveJSON('bsi_api_keys', map);
  if(!ok){
    // La chiave API pesa pochi byte: se il salvataggio fallisce è quasi
    // sempre perché lo storage del browser è pieno per colpa di altri dati
    // (tipicamente lo storico chat di Spectra). Libero spazio e riprovo:
    // la chiave non deve MAI andare persa in silenzio.
    try{ pruneThreadsForSpace(); }catch(e){}
    ok = saveJSON('bsi_api_keys', map);
  }
  return ok;
}
function clearSavedKey(providerId){
  var prov = providerId || getSavedProvider();
  var map = getKeysMap();
  // Si toglie sia la voce specifica sia quella condivisa: lasciarne una
  // farebbe "riapparire" la chiave sul modello gemello.
  delete map[prov];
  delete map[chiaveCanonica(prov)];
  saveJSON('bsi_api_keys', map);
}
function hasAnySavedKey(){
  // Col proxy Spectra e' utilizzabile anche senza nessuna chiave salvata.
  if(_proxyFornitori && _proxyFornitori.length) return true;
  var map = getKeysMap();
  return Object.keys(map).some(function(k){ return !!map[k]; });
}

/* La chiave da usare per un provider. Col proxy attivo non ne serve nessuna:
   la mette il server. Qui basta un segnaposto perche' i controlli "manca la
   chiave" non blocchino l'invio. Il segnaposto NON viaggia mai: quando la
   richiesta passa dal proxy, buildRequest omette del tutto l'intestazione di
   autenticazione e non infila la chiave nell'URL. */
var CHIAVE_VIA_PROXY = '(sul server)';
function chiaveDaUsare(providerId){
  if(proxyCopre(providerId)) return CHIAVE_VIA_PROXY;
  return getSavedKey(providerId);
}
function serveChiave(providerId){ return !proxyCopre(providerId) && !getSavedKey(providerId); }
window.bsiHasAnySavedKey = hasAnySavedKey;
window.bsiProviderSalvato = getSavedProvider;

/* I FORNITORI CHE NON RISPONDONO VANNO MESSI DA PARTE, NON SOLO SEGNATI.
   Prima portavano un ⚠ davanti al nome ma restavano in mezzo agli altri,
   alla stessa distanza dal dito: chi scorreva l'elenco continuava a
   incontrarli e a sceglierli, e poi aspettava il timeout per riscoprire
   quello che l'app sapeva gia'. Ora finiscono in un gruppo separato in
   fondo, sotto un'intestazione che dice chiaramente cosa sono. Non vengono
   cancellati — un blocco puo' dipendere dalla rete di oggi, e domani lo
   stesso fornitore puo' tornare a funzionare — ma smettono di stare fra i
   piedi. */
function providerSelectHtml(selected){
  var buoni = [], guasti = [];
  Object.keys(PROVIDERS).forEach(function(id){
    (irraggiungibileDaPoco(id) ? guasti : buoni).push(id);
  });
  var voce = function(id){
    var p = PROVIDERS[id];
    var volte = volteIrraggiungibile(id);
    var coda = irraggiungibileDaPoco(id)
      ? (volte > 1 ? ' · non risponde (' + volte + ' volte)' : ' · non risponde')
      : (p.free ? ' · gratis' : '');
    return '<option value="' + id + '"' + (id === selected ? ' selected' : '') + '>' +
           p.name + coda + '</option>';
  };
  var html = buoni.map(voce).join('');
  if(guasti.length){
    html += '<optgroup label="⚠ Non hanno risposto da questo dispositivo">' +
            guasti.map(voce).join('') + '</optgroup>';
  }
  return html;
}

/* ═══ VOCE ROBOTICA DI SPECTRA (v246) ═════════════════════════════════════
   Richiesta dell'autore: ogni risposta di Spectra deve potersi ascoltare con una
   voce maschile robotica, bassa e fredda, «stile Ultron», solo con la Web Speech
   API del browser (niente librerie, niente servizi a pagamento, anche offline).
   · voce: italiana maschile → italiana → maschile → la prima disponibile; le voci
     arrivano in ritardo (voiceschanged) e si riscelgono quando arrivano;
   · parametri naturali (v293): pitch 1 · rate 1 · volume 1;
   · la risposta INTERA, letta frase per frase: Chrome tronca le frasi lunghe
     dopo ~15 s, e prima qui si leggevano solo i primi 600 caratteri; markdown e
     formule passano da BSISpectraLive.calcolo.perLaVoce (H₂O → «acqua»…);
   · si annulla solo se c'e' qualcosa in corso: su Android annullare a vuoto fa
     cadere la frase successiva (la causa della voce muta trovata nella v243);
   · pulsante «🔊 Ascolta» su ogni risposta (diventa «⏹ Ferma»), interruttore
     «🔊 Leggi automaticamente» salvato in localStorage (spectraAutoSpeak);
   · si ferma quando si chiude la finestra o si cambia sezione;
   · senza speechSynthesis i pulsanti non compaiono.
   Le funzioni speakRobotic, stopSpeaking, toggleAutoSpeak, createSpeakButton
   sono anche globali, con i nomi chiesti dall'autore. */
var VOCE_ROBOTICA = { pitch: 1, rate: 1, volume: 1 };   /* (v293) voce NATURALE: non più il pitch 0,58 robotico; il carattere lo dà la voce scelta (offline/naturale) */
var VOCE_ANDROID = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
var _vocePreferita = null, _voceGiro = 0, _voceInCorso = false, _voceMotore = false;
/* (v293) Chrome mette in pausa la sintesi dopo ~15 s di parlato continuo e la
   frase «si taglia»: resume() a intervalli finché sta parlando lo evita. */
var _voceKeep = 0;
function keepAliveOn(){ clearInterval(_voceKeep); _voceKeep = setInterval(function(){ var sp = false; try{ sp = speechSynthesis.speaking || speechSynthesis.pending; }catch(e){} if(sp){ try{ speechSynthesis.resume(); }catch(e){} } else { clearInterval(_voceKeep); _voceKeep = 0; } }, 7000); }
function keepAliveOff(){ if(_voceKeep){ clearInterval(_voceKeep); _voceKeep = 0; } }
var autoSpeakEnabled = (function(){ try{ return localStorage.getItem('spectraAutoSpeak') === 'true'; }catch(e){ return false; } })();
function voceSupportata(){
  var sp = typeof window !== 'undefined' && !!window.speechSynthesis && typeof window.speechSynthesis.speak === 'function' && typeof SpeechSynthesisUtterance !== 'undefined';
  /* (v277) anche senza voci di sistema la voce integrata offline (meSpeak via Web Audio) funziona */
  var integ = typeof window !== 'undefined' && window.BSISpectraTTSIntegrata && window.BSISpectraTTSIntegrata.supportata();
  return !!(sp || integ);
}
function caricaVoci(){
  if(!voceSupportata()) return null;
  var V = []; try{ V = speechSynthesis.getVoices() || []; }catch(e){}
  if(!V.length) return null;
  var it = function(v){ return /^it/i.test(v.lang || ''); };
  var maschio = /male|uomo|luca|diego|giorgio|cosimo|paolo|marco|roberto|google.*italiano|david|mark|james|daniel|george/i;
  var donna = /female|donna|alice|elsa|federica|paola|samantha|zira|susan/i;
  /* (v293) si preferisce una voce OFFLINE o NATURALE: su Android le voci di rete
     restano spesso mute, e una voce naturale suona molto meglio della robotica. */
  var buona = function(v){ return v.localService || /natural|neural|enhanced|premium|wavenet|siri|online/i.test(v.name || ''); };
  _vocePreferita =
    V.filter(function(v){ return it(v) && maschio.test(v.name) && !donna.test(v.name) && buona(v); })[0] ||
    V.filter(function(v){ return it(v) && !donna.test(v.name) && buona(v); })[0] ||
    V.filter(function(v){ return it(v) && maschio.test(v.name) && !donna.test(v.name); })[0] ||
    V.filter(function(v){ return it(v) && !donna.test(v.name); })[0] ||
    V.filter(it)[0] ||
    V.filter(function(v){ return maschio.test(v.name) && !donna.test(v.name); })[0] ||
    V[0];
  return _vocePreferita;
}
if(voceSupportata()){
  try{ speechSynthesis.addEventListener('voiceschanged', function(){ _vocePreferita = null; caricaVoci(); }); }catch(e){}
  caricaVoci();
}
function testoPerVoce(text){
  var t = String(text || ''), fatto = false;
  var L = window.BSISpectraLive;
  try{ if(L && L.calcolo && L.calcolo.perLaVoce){ t = L.calcolo.perLaVoce(t); fatto = true; } }catch(e){}
  if(!fatto) t = t.replace(/```[\s\S]*?```/g, ' ').replace(/[*_#`>|]/g, ' ').replace(/\[(.*?)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
  /* (v301) espansione finale di simboli, pedici, frecce e lettere greche nella lingua scelta */
  try{ if(window.BSISpectraVoce && window.BSISpectraVoce.pronunciabile){ var lg = (window.BSILingue && window.BSILingue.corrente) ? window.BSILingue.corrente() : 'it'; t = window.BSISpectraVoce.pronunciabile(t, lg); } }catch(e){}
  return t;
}
function segnaPulsanti(attivo){
  [].forEach.call(document.querySelectorAll('.spectra-speak-btn'), function(b){
    var mio = attivo && b === _pulsanteInCorso;
    b.classList.toggle('speaking', !!mio);
    b.textContent = mio ? '⏹ Ferma' : '🔊 Ascolta';
    b.setAttribute('aria-pressed', mio ? 'true' : 'false');
  });
}
var _pulsanteInCorso = null;
/** Fa parlare Spectra con la voce maschile robotica. Restituisce false se il browser non ha la sintesi. */
function speakRobotic(text, opz){
  opz = opz || {};
  /* (v263) con la voce ElevenLabs configurata la chat parla con quella (stessa voce della console e della figura)
     (v277) in generale, quando è disponibile una voce "motore" (cloud ElevenLabs/OpenAI, oppure la voce
     integrata offline quando mancano le voci di sistema) la lettura passa da BSISpectraVoce.parla, che sceglie
     da sé la catena giusta. Così l'auto-lettura non resta più muta sui dispositivi senza voci TTS. */
  var EL = window.BSISpectraElevenLabs, VQ = window.BSISpectraVoce;
  var q = VQ ? VQ.qualita() : 'sistema';
  var usaMotore = VQ && ((EL && EL.attiva()) || q === 'audio' || q === 'integrata');
  if(usaMotore){
    stopSpeaking(true); var mioM = ++_voceGiro; _voceInCorso = true; _voceMotore = true; _pulsanteInCorso = opz.pulsante || null; segnaPulsanti(true);
    try{ document.dispatchEvent(new CustomEvent('bsi-spectra-dice', { detail: { testo: testoPerVoce(text).slice(0, 4000) } })); }catch(e){}
    var chiudiM = function(){ if(mioM !== _voceGiro) return; _voceInCorso = false; _voceMotore = false; _pulsanteInCorso = null; segnaPulsanti(false); if(opz.fatto) opz.fatto(); };
    VQ.parla(testoPerVoce(text)).then(chiudiM, chiudiM);   /* la liberazione del microfono la gestisce già VQ.parla */
    return true;
  }
  if(!voceSupportata()) return false;
  var pulito = testoPerVoce(text);
  var frasi = (pulito.match(/[^.!?;:\n]+[.!?;:]*/g) || []).map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 1; });
  if(!frasi.length) return false;
  var cera = false; try{ cera = _voceInCorso && (speechSynthesis.speaking || speechSynthesis.pending); }catch(e){}
  stopSpeaking(true);
  /* (v261) il microfono della sentinella si libera prima di parlare: su Android, acceso, ammutolisce la voce */
  var attesaMic = 0; try{ if(window.bsiPrimaDiParlare){ attesaMic = window.bsiPrimaDiParlare() || 0; } }catch(e){}
  var liberato = !!window.bsiPrimaDiParlare;
  var mio = ++_voceGiro, i = 0; _voceInCorso = true; keepAliveOn();
  _pulsanteInCorso = opz.pulsante || null; segnaPulsanti(true);
  if(!_vocePreferita) caricaVoci();
  /* la figura di Spectra muove le labbra con la voce */
  try{ document.dispatchEvent(new CustomEvent('bsi-spectra-dice', { detail: { testo: pulito.slice(0, 4000) } })); }catch(e){}
  var prossima = function(){
    if(mio !== _voceGiro) return;
    if(i >= frasi.length){ _voceInCorso = false; keepAliveOff(); _pulsanteInCorso = null; segnaPulsanti(false); if(liberato && window.bsiDopoAverParlato){ liberato = false; window.bsiDopoAverParlato(); } if(opz.fatto) opz.fatto(); return; }
    var u = new SpeechSynthesisUtterance(frasi[i++]);
    u.pitch = VOCE_ROBOTICA.pitch; u.rate = VOCE_ROBOTICA.rate; u.volume = VOCE_ROBOTICA.volume;
    /* (v248/v293) su Android le voci di RETE restano mute: si applica la voce scelta solo se è OFFLINE (localService); altrimenti solo la lingua */
    var usaV = _vocePreferita && (!VOCE_ANDROID || _vocePreferita.localService);
    if(usaV){ u.voice = _vocePreferita; u.lang = _vocePreferita.lang; } else u.lang = (_vocePreferita && /^it/i.test(_vocePreferita.lang || '')) || !_vocePreferita ? 'it-IT' : _vocePreferita.lang;
    window._bsiUltimaFrase = u;   /* tenuto in vita: il browser a volte lo butta via prima che finisca */
    var fatta = false; function avanti(){ if(fatta) return; fatta = true; prossima(); }
    u.onend = avanti;
    u.onerror = function(ev){ if(ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return; avanti(); };
    try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){ avanti(); }
  };
  /* (v248) parlare subito dopo un annullamento, su Android, fa cadere la frase: si aspetta un attimo */
  if(cera || attesaMic) setTimeout(prossima, Math.max(cera ? 160 : 0, attesaMic)); else prossima();
  return true;
}
/** Interrompe la lettura (anche la voce della console). */
function stopSpeaking(senzaPulsanti){
  _voceGiro++; var miaVoce = _voceInCorso; _voceInCorso = false; keepAliveOff();
  /* (v277) se si stava leggendo con una voce "motore" (cloud o integrata), la si ferma da lì */
  if(miaVoce && _voceMotore && window.BSISpectraVoce){ try{ window.BSISpectraVoce.ferma(); }catch(e){} }
  _voceMotore = false;
  if(miaVoce && window.BSISpectraElevenLabs && window.BSISpectraElevenLabs.attiva() && window.BSISpectraVoce){ try{ window.BSISpectraVoce.ferma(); }catch(e){} }
  if(miaVoce && window.bsiDopoAverParlato){ try{ window.bsiDopoAverParlato(); }catch(e){} }
  if(!senzaPulsanti){ _pulsanteInCorso = null; segnaPulsanti(false); }
  if(!voceSupportata()) return;
  /* si annulla solo la voce di questa finestra (e solo se c'e'): la console ha la sua e la gestisce da se' */
  try{ if(miaVoce && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }catch(e){}
}
/** Accende/spegne la lettura automatica delle risposte (salvata in localStorage). */
function toggleAutoSpeak(valore){
  autoSpeakEnabled = (typeof valore === 'boolean') ? valore : !autoSpeakEnabled;
  try{ localStorage.setItem('spectraAutoSpeak', autoSpeakEnabled ? 'true' : 'false'); }catch(e){}
  var tg = document.getElementById('spectra-auto-speak-toggle');
  if(tg){ tg.checked = autoSpeakEnabled; tg.title = autoSpeakEnabled ? 'Auto-lettura attiva' : 'Auto-lettura disattivata'; }
  if(!autoSpeakEnabled) stopSpeaking();
  return autoSpeakEnabled;
}
/** Il pulsante «🔊 Ascolta» di una risposta: un tocco legge, un altro ferma. Null se il browser non ha la voce. */
function createSpeakButton(text){
  if(!voceSupportata()) return null;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'spectra-speak-btn'; b.textContent = '🔊 Ascolta';
  b.title = 'Ascolta la risposta (voce di Spectra)'; b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', function(e){
    e.stopPropagation();
    if(_pulsanteInCorso === b) stopSpeaking(); else speakRobotic(text, { pulsante: b });
  });
  return b;
}
function speak(text){ speakRobotic(text); }
window.speakRobotic = speakRobotic; window.stopSpeaking = stopSpeaking;
window.toggleAutoSpeak = toggleAutoSpeak; window.createSpeakButton = createSpeakButton;
window.voceSupportata = voceSupportata;   /* (v277) usato dai controlli voce e verificabile dai banchi */
window.bsiVoceRobotica = { parametri: VOCE_ROBOTICA, voce: function(){ return _vocePreferita || caricaVoci(); }, auto: function(){ return autoSpeakEnabled; } };
/* si ferma quando si cambia sezione */
document.addEventListener('click', function(e){
  var n = e.target && e.target.closest && e.target.closest('.nav-btn[data-s], .nav-group-panel [data-s]');
  if(n && _voceInCorso) stopSpeaking();
}, true);

// Distingue italiano e inglese contando le parole grammaticali tipiche di
// ciascuna lingua. Cercare solo gli accenti non bastava: una frase come
// "La costante di Michaelis rappresenta la concentrazione di substrato" non ne
// contiene nemmeno uno e veniva scambiata per inglese.
var _PAROLE_IT = ['che','non','della','degli','delle','nella','nel','sono','viene','vengono',
                  'questo','questa','come','anche','per','con','una','gli','dei','dal','alla',
                  'essere','quindi','inoltre','ogni','piu','molto','stato','sua','suo'];
var _PAROLE_EN = ['the','of','and','is','are','to','in','with','that','this','from','by',
                  'for','as','it','be','which','can','has','have','was','were','on','an'];
function rilevaLingua(t){
  var s = ' ' + String(t).toLowerCase().replace(/[^a-zàèéìòù\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
  var conta = function(lista){
    var n = 0;
    lista.forEach(function(p){
      var i = 0;
      while((i = s.indexOf(' ' + p + ' ', i)) !== -1){ n++; i += p.length; }
    });
    return n;
  };
  var it = conta(_PAROLE_IT) + (/[àèéìòù]/.test(t) ? 2 : 0);
  var en = conta(_PAROLE_EN);
  if(it !== en) return it > en ? 'it' : 'en';
  // Pareggio: nelle frasi tecniche corte le parole grammaticali possono
  // mancare del tutto. Ricado sulla morfologia — in italiano quasi tutte le
  // parole finiscono per vocale, in inglese circa una su tre.
  var parole = s.trim().split(' ').filter(function(p){ return p.length > 2; });
  if(!parole.length) return 'it';
  var vocale = parole.filter(function(p){ return /[aeiouàèéìòù]$/.test(p); }).length;
  return (vocale / parole.length) >= 0.6 ? 'it' : 'en';
}
window.bsiRilevaLingua = rilevaLingua;

// ── Comando vocale "Hey Spectra" ────────────────────────────────────────────
// Ascolto continuo con parola di attivazione. Il riconoscimento del browser si
// ferma da solo dopo qualche secondo di silenzio, quindi va riavviato: senza
// il riavvio automatico l'ascolto morirebbe dopo la prima pausa.
var _wake = { rec:null, attivo:false, btn:null, ferma:false };

function normalizzaWake(t){
  return String(t).toLowerCase()
    .replace(/[àá]/g, 'a').replace(/[èé]/g, 'e').replace(/[ìí]/g, 'i')
    .replace(/[òó]/g, 'o').replace(/[ùú]/g, 'u')
    .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Riconosce la parola di attivazione e restituisce il comando che segue.
// Accetta le storpiature piu' comuni: il riconoscimento vocale italiano
// trascrive "Spectra" in molti modi diversi.
function estraiComando(testo){
  var t = normalizzaWake(testo);
  var m = t.match(/\b(?:hey|ehi|ei|ok|hei)\s+(?:spectra|spettra|spekt(?:r)?a|spectre|specra|spetra|spectrum)\b[\s,]*(.*)$/);
  if(m) return m[1].trim();
  // pronunciato senza "hey"
  var m2 = t.match(/^(?:spectra|spettra|spekt(?:r)?a|spetra)\b[\s,]*(.+)$/);
  if(m2) return m2[1].trim();
  return null;
}
window.bsiEstraiComando = estraiComando;

function avviaWake(onComando){
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Rec) return false;
  if(_wake.rec){ try{ _wake.rec.stop(); }catch(e){} }
  var rec = new Rec();
  rec.lang = 'it-IT'; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 2;
  rec.onresult = function(e){
    for(var i = e.resultIndex; i < e.results.length; i++){
      if(!e.results[i].isFinal) continue;
      // provo tutte le alternative: la parola di attivazione puo' finire
      // nella seconda trascrizione anche quando la prima non la contiene
      for(var k = 0; k < e.results[i].length; k++){
        var cmd = estraiComando(e.results[i][k].transcript);
        if(cmd){ onComando(cmd); return; }
      }
    }
  };
  rec.onend = function(){
    // riavvio finche' l'utente non spegne: il browser interrompe da solo
    if(!_wake.ferma && _wake.attivo){ try{ rec.start(); }catch(e){} }
    else { _wake.attivo = false; if(_wake.btn) _wake.btn.classList.remove('on'); }
  };
  rec.onerror = function(ev){
    // "not-allowed" significa microfono negato: inutile insistere
    if(ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')){
      _wake.ferma = true; _wake.attivo = false;
      if(_wake.btn){ _wake.btn.classList.remove('on'); _wake.btn.title = 'Microfono negato dal browser'; }
    }
  };
  _wake.rec = rec; _wake.ferma = false; _wake.attivo = true;
  try{ rec.start(); }catch(e){ _wake.attivo = false; return false; }
  return true;
}

function fermaWake(){
  _wake.ferma = true; _wake.attivo = false;
  if(_wake.rec){ try{ _wake.rec.stop(); }catch(e){} }
  if(_wake.btn) _wake.btn.classList.remove('on');
}

function makeWakeButton(onComando){
  var btn = el('button', { class:'bsi-hub-mic bsi-wake', type:'button',
                           title:'Ascolto continuo: di\' "Hey Spectra" seguito dal comando' }, '👂');
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Rec){ btn.disabled = true; btn.title = 'Riconoscimento vocale non supportato su questo browser'; return btn; }
  _wake.btn = btn;
  btn.onclick = function(){
    if(_wake.attivo){ fermaWake(); return; }
    if(avviaWake(onComando)) btn.classList.add('on');
  };
  return btn;
}

/* (v278) un messaggio CHIARO per ogni fallimento del microfono: prima restava
   tutto muto e l'utente non capiva perché «parlando non scrive nulla». */
function messaggioErroreMic(err){
  switch(err){
    case 'not-allowed': case 'service-not-allowed': return '🎤 Microfono negato: abilitalo per questo sito/app nelle impostazioni del telefono, poi riprova.';
    case 'network': return '🎤 Il riconoscimento vocale ha bisogno di contattare un servizio e non c\'è riuscito (spesso non funziona nelle app installate sul telefono). Scrivi pure qui sotto.';
    case 'audio-capture': return '🎤 Nessun microfono disponibile. Collega o abilita un microfono, poi riprova.';
    case 'no-speech': return '🎤 Non ho sentito nulla: riprova parlando subito dopo il tocco.';
    case 'aborted': return 'Parla';
    default: return '🎤 Riconoscimento vocale non riuscito' + (err ? ' (' + err + ')' : '') + '. Puoi scrivere qui sotto.';
  }
}
/* (v283) il feedback del microfono va scritto nel SUO campo: la Chat usa 'bsi-hub-input',
   l'Esame (pannello a destra) usa 'bsi-exam-answer'. Prima tutto finiva sul segnaposto della
   Chat, così a destra non si vedeva nulla ("il microfono non dà risposta"). */
function notaMic(msg, idInput){ try{ var inp = document.getElementById(idInput || 'bsi-hub-input'); if(inp){ inp.placeholder = msg; } }catch(e){} }
function makeMicButton(onResult, segnaInput){
  var btn = el('button', { class: 'bsi-hub-mic', type: 'button', title: 'Parla' }, '🎤');
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Rec){
    /* (v278) niente pulsante morto e silenzioso: resta cliccabile e spiega la situazione */
    btn.title = 'Riconoscimento vocale non disponibile su questo browser/app — scrivi pure qui sotto';
    btn.onclick = function(){ notaMic('🎤 Il riconoscimento vocale non è disponibile qui (prova con Chrome): scrivi pure il messaggio.', segnaInput); };
    return btn;
  }
  var rec = new Rec();
  // Stato di ascolto LOCALE a questa istanza (non condiviso su STATE):
  // Chat ed Esame hanno ciascuno il proprio microfono/pulsante, e uno stato
  // globale condiviso li faceva desincronizzare se entrambi venivano usati
  // nella stessa sessione (uno finiva di ascoltare e resettava lo stato
  // anche per l'altro, ancora attivo).
  var listening = false, ebbeRisultato = false, segnaposto = '';
  function untrack(){ var i = STATE.activeRecognitions.indexOf(rec); if(i > -1) STATE.activeRecognitions.splice(i, 1); }
  rec.lang = (window.BSILingue && window.BSILingue.corrente && window.BSILingue.corrente() === 'en') ? 'en-US' : 'it-IT';
  rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = function(e){ ebbeRisultato = true; onResult(e.results[0][0].transcript); };
  rec.onend = function(){ btn.classList.remove('rec'); listening = false; untrack(); if(!ebbeRisultato) notaMic('🎤 Non ho colto nulla: riprova, oppure scrivi qui sotto.', segnaInput); };
  rec.onerror = function(ev){ btn.classList.remove('rec'); listening = false; untrack(); notaMic(messaggioErroreMic(ev && ev.error), segnaInput); };
  function avvia(){
    try{ var inp = document.getElementById(segnaInput || 'bsi-hub-input'); segnaposto = inp ? inp.placeholder : ''; }catch(e){}
    try{ rec.start(); listening = true; ebbeRisultato = false; btn.classList.add('rec'); STATE.activeRecognitions.push(rec); notaMic('🎤 Parla pure…', segnaInput); }
    catch(e){ notaMic('🎤 Non riesco ad avviare il microfono. Riprova, o scrivi qui sotto.', segnaInput); }
  }
  btn.onclick = function(){
    if(listening){ rec.stop(); return; }
    /* (v278) su telefono (PWA) chiediamo ESPLICITAMENTE il microfono: a volte rec.start()
       non fa comparire il permesso e fallisce in silenzio. Chiesto il permesso, fermiamo
       subito la cattura e lasciamo ascoltare al riconoscitore (un solo microfono alla volta). */
    if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(function(st){ try{ st.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} avvia(); })
        .catch(function(){ notaMic(messaggioErroreMic('not-allowed'), segnaInput); });
    } else avvia();
  };
  return btn;
}

/* ============================ TAB: CHAT ============================ */
// ── Allegati: interfaccia ───────────────────────────────────────────────────
var _allegati = [];   // in attesa di essere inviati con il prossimo messaggio

// Azioni rapide: trasformano un allegato in un prodotto di studio con un tocco.
// Ognuna e' solo un prompt ben scritto, ma toglie all'utente il peso di doverlo
// formulare ogni volta.
var AZIONI_STUDIO = [
  { ic:'📝', nm:'Riassunto', p:'Riassumi il materiale allegato in modo strutturato: titolo, 5-8 punti chiave con le definizioni essenziali, e una riga finale di sintesi. Mantieni la terminologia scientifica esatta.' },
  { ic:'🗺️', nm:'Mappa concettuale', p:'Costruisci una mappa concettuale del materiale allegato. Rispondi con un diagramma Mermaid in un blocco di codice ```mermaid usando "graph TD", con i concetti come nodi e relazioni etichettate sugli archi. Dopo il diagramma aggiungi due righe che spiegano la logica della mappa.' },
  { ic:'📊', nm:'Schema', p:'Trasforma il materiale allegato in uno schema gerarchico a punti e sottopunti, pronto da studiare. Usa il grassetto per i concetti portanti e mantieni le formule esatte.' },
  { ic:'🃏', nm:'Flashcard', p:'Genera 10 flashcard dal materiale allegato, in formato tabella con due colonne: Domanda e Risposta. Le domande devono verificare la comprensione, non la memoria letterale.' },
  { ic:'🎓', nm:'Domande d\'esame', p:'Formula 6 domande d\'esame universitario sul materiale allegato, di difficolta\' crescente, e per ciascuna indica in due righe cosa dovrebbe contenere una risposta completa.' },
  { ic:'🔍', nm:'Spiega',  p:'Analizza il materiale allegato e spiegamelo passo per passo come farebbe un docente, partendo dai prerequisiti. Se contiene formule, strutture o spettri, interpretali esplicitamente.' },
  { ic:'✍️', nm:'Trascrivi', p:'Trascrivi fedelmente il contenuto del materiale allegato, comprese le parti scritte a mano, rispettando la struttura originale (titoli, elenchi, formule). Riporta le formule chimiche e matematiche in forma corretta. Se una parola o un simbolo non e\' leggibile con certezza, scrivi [illeggibile] invece di indovinare, e alla fine elenca i punti dubbi.' },
  { ic:'🇮🇹', nm:'In italiano', p:'Traduci integralmente in italiano il materiale allegato, mantenendo la struttura originale (titoli, elenchi, tabelle, formule). Usa la terminologia scientifica italiana corretta: non tradurre alla lettera i termini tecnici, usa quelli in uso nella letteratura italiana. Lascia invariati nomi propri, sigle riconosciute (DNA, NMR, ATP) e le formule chimiche. Dove un termine inglese non ha un equivalente consolidato, riportalo fra parentesi dopo la traduzione.' },
  { ic:'🇬🇧', nm:'In inglese', p:'Translate the attached material into English in full, keeping the original structure (headings, lists, tables, formulas). Use correct scientific English terminology as used in the international literature, not a literal translation. Leave proper nouns, established acronyms and chemical formulas unchanged. Where an Italian term has no standard English equivalent, give the closest term and add the original in brackets.' },
  { ic:'🔗', nm:'Collega all\'app', p:'Analizza il materiale allegato e collegalo a BioSpecInfo. Nello specifico: (1) indica quali sezioni dell\'app trattano questi argomenti, chiamando stato_app se serve per orientarti, e per ognuna spiega in una riga cosa ci trovera\'; (2) cerca nei database interni con cerca_nel_database le reazioni, gli amminoacidi, i farmaci o le vie metaboliche citati nel materiale, e riporta i dati trovati; (3) cerca con cerca_letteratura 3-4 articoli scientifici reali e pertinenti, citando PMID, rivista e anno. Chiudi con un percorso di studio ordinato che unisca le tre cose.' }
];

function buildAttachUI(inputRow){
  var inp = el('input', { type:'file', multiple:'multiple', style:'display:none',
                          accept:'image/*,application/pdf,text/*,.md,.csv,.json,.mol,.sdf,.smi' });
  var btn = el('button', { class:'bsi-hub-btn ghost', id:'bsi-hub-attach', title:'Allega foto, PDF o appunti' }, '📎');
  btn.onclick = function(e){ e.preventDefault(); inp.click(); };
  inp.onchange = function(){ aggiungiAllegati(inp.files); inp.value = ''; };
  inputRow.appendChild(btn);
  inputRow.appendChild(inp);

  // Trascinamento sull'intera area della chat: e' il gesto piu' naturale su desktop
  var zona = document.getElementById('bsi-hub-msgs');
  if(zona){
    ['dragenter','dragover'].forEach(function(ev){
      zona.addEventListener(ev, function(e){ e.preventDefault(); zona.classList.add('drop'); });
    });
    ['dragleave','drop'].forEach(function(ev){
      zona.addEventListener(ev, function(e){ e.preventDefault(); zona.classList.remove('drop'); });
    });
    zona.addEventListener('drop', function(e){
      if(e.dataTransfer && e.dataTransfer.files) aggiungiAllegati(e.dataTransfer.files);
    });
  }
  // Incolla direttamente uno screenshot dagli appunti
  var ta = document.getElementById('bsi-hub-input');
  if(ta) ta.addEventListener('paste', function(e){
    var it = (e.clipboardData && e.clipboardData.items) || [];
    var imgs = [];
    for(var i = 0; i < it.length; i++) if(it[i].type && it[i].type.indexOf('image/') === 0){
      var f = it[i].getAsFile(); if(f) imgs.push(f);
    }
    if(imgs.length){ e.preventDefault(); aggiungiAllegati(imgs); }
  });
  renderAzioni();
}

// la console di Spectra allega l'immagine dello schermo con la stessa strada dei file
window._bsiAllegaFile = function(f){ aggiungiAllegati(f); };
function aggiungiAllegati(fileList){
  var arr = Array.prototype.slice.call(fileList || []);
  arr.forEach(function(f){
    leggiAllegato(f).then(function(a){
      _allegati.push(a);
      renderAllegati(); renderAzioni();
    }).catch(function(err){
      var row = document.getElementById('bsi-hub-attrow');
      if(row){
        var e2 = el('div', { class:'bsi-att err' }, '⚠️ ' + escapeHtml(err.message));
        row.appendChild(e2);
        setTimeout(function(){ if(e2.parentNode) e2.parentNode.removeChild(e2); }, 6000);
      }
    });
  });
}

function renderAllegati(){
  var row = document.getElementById('bsi-hub-attrow');
  if(!row) return;
  row.innerHTML = '';
  _allegati.forEach(function(a, i){
    var chip = el('div', { class:'bsi-att' });
    var icona = a.kind === 'image' ? '' : (a.kind === 'pdf' ? '📄' : '📃');
    chip.innerHTML =
      (a.anteprima ? '<img src="' + a.anteprima + '" alt="">' : '<span class="bsi-att-ic">' + icona + '</span>') +
      '<span class="bsi-att-n">' + escapeHtml(a.name.length > 22 ? a.name.slice(0, 20) + '…' : a.name) + '</span>' +
      '<button class="bsi-att-x" title="Rimuovi">✕</button>';
    chip.querySelector('.bsi-att-x').onclick = function(){
      _allegati.splice(i, 1); renderAllegati(); renderAzioni();
    };
    row.appendChild(chip);
  });
}

function renderAzioni(){
  var box = document.getElementById('bsi-hub-actions');
  if(!box) return;
  // le azioni compaiono solo quando c'e' qualcosa da elaborare
  if(!_allegati.length){ box.innerHTML = ''; box.style.display = 'none'; return; }
  box.style.display = 'flex';
  box.innerHTML = '<span class="bsi-act-lbl">Cosa ne faccio?</span>';
  AZIONI_STUDIO.forEach(function(a){
    var c = el('button', { class:'bsi-act' }, a.ic + ' ' + a.nm);
    c.onclick = function(){
      var t = document.getElementById('bsi-hub-input');
      t.value = a.p;
      var s = document.getElementById('bsi-hub-send');
      if(s) s.click();
    };
    box.appendChild(c);
  });
}

function buildChatPane(){
  var pane = document.getElementById('bsi-pane-chat');
  pane.innerHTML =
    '<div id="bsi-hub-topbar2">' +
      '<select id="bsi-hub-threadsel"></select>' +
      '<button class="bsi-hub-btn ghost compatto" id="bsi-hub-newchat">＋ Nuova</button>' +
      '<select id="bsi-hub-provsel">' + providerSelectHtml(getSavedProvider()) + '</select>' +
      '<div class="bsi-copilot-toggle on" id="bsi-copilot-toggle" title="Spectra puo\' sempre aprire sezioni, strumenti e cercare molecole per te — nessuna attivazione necessaria"><span class="dot"></span><span>🧭 Copilota attivo</span></div>' +
      '<div id="bsi-nucleo-sw" role="button" tabindex="0" title="Piu\' passaggi, ragionamento al massimo e il modello piu\' capace fra quelli per cui hai una chiave. Costa piu\' quota."><span class="pt"></span><span>⚛ Modalità Nucleo</span></div>' +
      '<button class="bsi-hub-btn ghost compatto" id="bsi-hub-prova" title="Prova quali fornitori il tuo browser riesce davvero a contattare — bastano pochi secondi e non serve una chiave">🔌 Prova</button>' +
      '<button class="bsi-hub-btn ghost compatto" id="bsi-hub-reset" title="Cancella chat, cronologia e chiavi API salvate">🗑</button>' +
      (voceSupportata() ? '<label class="bsi-hub-btn ghost compatto" id="spectra-auto-speak-lbl" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;user-select:none"><input type="checkbox" id="spectra-auto-speak-toggle" style="accent-color:#00c9b7;width:16px;height:16px;margin:0"><span>🔊 Leggi automaticamente</span></label><button type="button" class="bsi-hub-btn ghost compatto" id="spectra-prova-voce" title="Suona un bip e dice una frase: per capire se la voce arriva">🔔 Prova voce</button>' : '') + '<button type="button" class="bsi-hub-btn ghost compatto" id="spectra-voce-el" title="Inserisci qui la CHIAVE della voce realistica (ElevenLabs), il Voice ID e lo stile">🎙️ Voce (chiave)</button>' + (voceSupportata() ? '<label class="bsi-hub-btn ghost compatto" id="spectra-voce-tel-lbl" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;user-select:none" title="Di norma Spectra usa la propria voce (sempre udibile). Spunta qui se preferisci la voce del telefono — utile solo se il tuo telefono ne ha una che funziona."><input type="checkbox" id="spectra-voce-telefono" style="accent-color:#00c9b7;width:16px;height:16px;margin:0"><span>📱 Voce del telefono</span></label>' : '') +
    '</div>' +
    '<div id="bsi-hub-resetbox" style="display:none"></div>' +
    '<div id="bsi-hub-provabox" style="display:none"></div>' +
    '<div id="bsi-hub-keybox" style="display:none">' +
      '<div style="color:#00d4aa;font-weight:700;font-size:.85rem">🔑 Configura ' + '<span id="bsi-hub-provname"></span></div>' +
      '<div class="bsi-hub-note" id="bsi-hub-keylink"></div>' +
      '<input type="password" id="bsi-hub-keyinput" placeholder="Incolla qui la tua API key…"/>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="bsi-hub-btn primary" id="bsi-hub-savekey">Salva</button>' +
        '<button class="bsi-hub-btn ghost" id="bsi-hub-clearkey">Rimuovi chiave salvata</button>' +
      '</div>' +
      '<div class="bsi-hub-note">La chiave resta solo in questo browser (localStorage): non viene mai inviata a server di BioSpecInfo, solo al provider scelto.</div>' +
    '</div>' +
    // Fino a ieri l'indirizzo del proxy si poteva mettere solo a mano in
    // localStorage o ricompilando il file: la strada "senza chiavi" esisteva
    // ma da un telefono era irraggiungibile. Sta FUORI dal riquadro della
    // chiave di proposito: quello sparisce appena una chiave c'e', e il
    // proxy sarebbe rimasto nascosto proprio a chi puo' usarlo.
    '<div id="bsi-hub-proxybox">' +
      '<div id="bsi-hub-proxyhead" role="button" tabindex="0">🔓 <span id="bsi-hub-proxysum">Senza chiavi: collega un proxy</span><span class="frec">▾</span></div>' +
      '<div id="bsi-hub-proxybody" style="display:none">' +
        '<div class="bsi-hub-note">Se hai pubblicato il proxy (cartella <code>proxy/</code>, tre comandi) ' +
        'incolla qui il suo indirizzo: da lì in poi le chiavi stanno sul server e non devi più inserirne.</div>' +
        '<input type="text" id="bsi-hub-proxyinput" placeholder="https://spectra-proxy.tuonome.workers.dev"/>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="bsi-hub-btn ghost" id="bsi-hub-saveproxy">Collega</button>' +
          '<button class="bsi-hub-btn ghost" id="bsi-hub-clearproxy">Scollega</button>' +
        '</div>' +
        '<div class="bsi-hub-note" id="bsi-hub-proxyesito"></div>' +
        /* LA GUIDA STA DOVE STA IL PROBLEMA.
           Finora per attivare il proxy — l'unica soluzione DEFINITIVA ai
           blocchi CORS e ai limiti al minuto — bisognava aprire un README
           su GitHub. Su un telefono, mentre Spectra non risponde, e'
           come non averlo scritto. Qui ci sono gli stessi quattro passi,
           con i comandi gia' pronti da copiare. */
        '<div style="margin-top:12px;border-top:1px solid #16304a;padding-top:10px">' +
          '<button class="bsi-hub-btn ghost" id="bsi-hub-comefare" ' +
            'style="width:100%;text-align:left">🛠 Non ce l\'hai? Come si attiva, in 4 passi</button>' +
          '<div id="bsi-hub-guidaproxy" style="display:none;margin-top:10px"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div id="bsi-hub-proxybadge" style="display:none"></div>' +
    '<div id="bsi-hub-kobadge" style="display:none"></div>' +
    '<div id="bsi-hub-msgs"></div>' +
    '<div id="bsi-hub-attrow"></div>' +
    '<div id="bsi-hub-actions"></div>' +
    '<div id="bsi-hub-inputrow">' +
      '<textarea id="bsi-hub-input" rows="1" placeholder="Chiedi qualsiasi cosa, o allega un file…"></textarea>' +
      '<div id="bsi-hub-cmdrow"></div>' +
    '</div>';

  var provSel = document.getElementById('bsi-hub-provsel');
  var keyBox = document.getElementById('bsi-hub-keybox');
  var inputRow = document.getElementById('bsi-hub-inputrow');
  // I comandi stanno SOTTO il testo, non accanto: dividendo la riga il campo
  // restava largo 156px, il segnaposto andava a capo e veniva tagliato.
  var cmdRow = document.getElementById('bsi-hub-cmdrow');
  cmdRow.appendChild(makeMicButton(function(text){
    var inp = document.getElementById('bsi-hub-input');
    inp.value = (inp.value ? inp.value + ' ' : '') + text;
  }));
  buildAttachUI(cmdRow);
  // "Hey Spectra ..." — il comando riconosciuto viene mostrato e inviato da solo
  cmdRow.appendChild(makeWakeButton(function(comando){
    var inp = document.getElementById('bsi-hub-input');
    if(!inp || !comando) return;
    inp.value = comando;
    var box = document.getElementById('bsi-hub-msgs');
    if(box){
      var n = el('div', { class:'bsi-msg system-note' }, '👂 « ' + escapeHtml(comando) + ' »');
      box.appendChild(n); box.scrollTop = box.scrollHeight;
    }
    var s = document.getElementById('bsi-hub-send');
    if(s) s.click();
  }));
  cmdRow.appendChild(el('div', { class: 'spazio' }));
  var sendBtn = el('button', { class: 'bsi-hub-btn primary', id: 'bsi-hub-send' }, 'Invia →');
  cmdRow.appendChild(sendBtn);
  var stopBtn = el('button', { class: 'bsi-hub-btn ghost', id: 'bsi-hub-stop', style: 'display:none' }, '■ Stop');
  cmdRow.appendChild(stopBtn);

  // Ogni provider ricorda la propria chiave per sempre (bsi_api_keys):
  // una volta salvata non viene più richiesta, anche cambiando provider.
  function refreshKeyBox(){
    var prov = provSel.value;
    // Col proxy la chiave sta sul server: non va chiesta, e dirlo evita che
    // l'utente pensi di doverne inserire una comunque.
    var viaServer = proxyCopre(prov);
    keyBox.style.display = (viaServer || getSavedKey(prov)) ? 'none' : 'block';
    var badge = document.getElementById('bsi-hub-proxybadge');
    if(badge){
      badge.style.display = viaServer ? 'block' : 'none';
      badge.textContent = '🔓 ' + PROVIDERS[prov].name + ' — nessuna chiave necessaria: la mette il server.';
    }
    document.getElementById('bsi-hub-provname').textContent = PROVIDERS[prov].name;
    document.getElementById('bsi-hub-keylink').textContent = 'Ottieni una chiave gratuita su ' + PROVIDERS[prov].keyLink + (PROVIDERS[prov].note ? ' — ' + PROVIDERS[prov].note : '');
    document.getElementById('bsi-hub-keyinput').placeholder = PROVIDERS[prov].placeholder;
    aggiornaSegnaliKo();
  }

  /* Riporta a video quello che l'app ha imparato sul campo. Le etichette del
     menu' si riscrivono una per una invece di ricostruire il select: sostituire
     l'innerHTML azzererebbe la scelta corrente. */
  function aggiornaSegnaliKo(){
    try{
      /* Si ricostruisce l'elenco invece di riscrivere le etichette: un
         fornitore che ha appena smesso di rispondere deve SPOSTARSI nel
         gruppo in fondo, e per farlo non basta cambiargli il nome. */
      var scelto = provSel.value;
      provSel.innerHTML = providerSelectHtml(scelto);
      if(provSel.value !== scelto) provSel.value = scelto;
      var ko = document.getElementById('bsi-hub-kobadge');
      if(!ko) return;
      var prov = provSel.value, volte = volteIrraggiungibile(prov);
      if(!volte){ ko.style.display = 'none'; return; }
      // L'alternativa suggerita e' calcolata, non scritta: e' il fornitore
      // piu' capace fra quelli che da QUESTO browser hanno gia' risposto.
      var alt = null, altR = -Infinity;
      Object.keys(PROVIDERS).forEach(function(id){
        if(id === prov || !chiaveDaUsare(id) || irraggiungibileDaPoco(id)) return;
        var r = PROVIDERS[id].rango || 0;
        if(r > altR){ altR = r; alt = id; }
      });
      ko.style.display = 'block';
      ko.innerHTML = '⚠ <b>' + escapeHtml(PROVIDERS[prov].name) + '</b> non ha risposto ' +
        (volte === 1 ? 'poco fa' : volte + ' volte nelle ultime 24 ore') +
        '. Può essere la rete, oppure il servizio non accetta chiamate diritte dal browser. ' +
        // Il consiglio deve essere una cosa che si può fare DA QUESTA
        // schermata: rimandare a un file del repository, su un telefono,
        // equivale a non dire niente.
        (alt ? 'Alternativa già funzionante: <b>' + escapeHtml(PROVIDERS[alt].name) + '</b>, scegliala qui sopra.'
             : 'Tocca <b>🔌 Prova</b> qui sopra: in pochi secondi scopri quali fornitori il tuo ' +
               'telefono riesce davvero a contattare, e non serve creare nessuna chiave per saperlo.') +
        ' Riprovo comunque da solo fra 24 ore.';
    }catch(e){}
  }
  window.bsiAggiornaSegnaliKo = aggiornaSegnaliKo;

  provSel.value = getSavedProvider();
  refreshKeyBox();
  // Il proxy risponde in un attimo, ma non subito: quando si sa quali
  // fornitori copre, il riquadro si aggiorna da solo.
  proxyStato().then(function(){ try{ refreshKeyBox(); }catch(e){} });
  provSel.onchange = function(){ setSavedProvider(provSel.value); refreshKeyBox(); };

  document.getElementById('bsi-hub-savekey').onclick = function(){
    var v = document.getElementById('bsi-hub-keyinput').value.trim();
    if(!v) return;
    var savedOk = setSavedKey(v, provSel.value); setSavedProvider(provSel.value);
    document.getElementById('bsi-hub-keyinput').value = '';
    refreshKeyBox();
    if(!savedOk){
      // Non nascondo un fallimento: senza questo avviso l'utente crede di
      // aver salvato la chiave e si ritrova a doverla reinserire ogni volta.
      var note = document.getElementById('bsi-hub-keybox');
      if(note){
        var warn = document.createElement('div');
        warn.className = 'bsi-hub-note';
        warn.style.color = '#ff9d9d';
        warn.textContent = '⚠ Impossibile salvare la chiave: la memoria del browser è piena. Prova a liberare spazio (Impostazioni → Esporta/Cancella dati) o usa una scheda di navigazione normale (non in incognito).';
        note.appendChild(warn);
      }
    }
  };
  document.getElementById('bsi-hub-clearkey').onclick = function(){ clearSavedKey(provSel.value); refreshKeyBox(); };

  /* Collegare il proxy: si SALVA solo se risponde davvero. Accettare un
     indirizzo qualsiasi vorrebbe dire spegnere la richiesta della chiave e
     lasciare Spectra muta, con l'utente convinto di aver fatto la cosa
     giusta — un guasto peggiore di quello che si voleva risolvere. */
  var proxyEsito = document.getElementById('bsi-hub-proxyesito');
  var proxyHead = document.getElementById('bsi-hub-proxyhead');
  var proxyBody = document.getElementById('bsi-hub-proxybody');
  function diciProxy(testo, buono){
    proxyEsito.innerHTML = testo;
    proxyEsito.style.color = buono ? '#5eead4' : '#ff9d9d';
  }
  // La riga chiusa dice gia' lo stato: aprirla per scoprirlo sarebbe un clic
  // sprecato, e chi non ha un proxy non deve nemmeno accorgersene.
  function riassuntoProxy(){
    var base = proxyUrl();
    var copre = (typeof _proxyFornitori !== 'undefined' && _proxyFornitori) || [];
    var sum = document.getElementById('bsi-hub-proxysum');
    if(base && copre.length){
      proxyHead.className = 'attivo' + (proxyBody.style.display === 'block' ? ' aperto' : '');
      sum.textContent = 'Proxy collegato — copre ' + copre.join(', ') + ': niente chiavi';
    }else if(base){
      proxyHead.className = (proxyBody.style.display === 'block' ? 'aperto' : '');
      sum.textContent = 'Proxy impostato ma senza chiavi sul server';
    }else{
      proxyHead.className = (proxyBody.style.display === 'block' ? 'aperto' : '');
      sum.textContent = 'Senza chiavi: collega un proxy';
    }
  }
  function apriChiudiProxy(){
    var aperto = proxyBody.style.display === 'block';
    proxyBody.style.display = aperto ? 'none' : 'block';
    riassuntoProxy();
  }
  /* I QUATTRO PASSI, DENTRO L'APP.
     Il proxy e' l'unica risposta definitiva a due problemi che tornano di
     continuo: i fornitori che dal browser non rispondono (CORS) e i limiti
     al minuto del piano gratuito. Non era difficile da attivare — era
     difficile da TROVARE: le istruzioni stavano in un README del
     repository, cioe' fuori dal telefono su cui il problema si presenta.
     Ogni comando ha il suo pulsante "copia": scriverli a mano su un
     telefono e' il punto in cui si rinuncia. */
  var PASSI_PROXY = [
    { t: 'Crea un account Cloudflare',
      d: 'Gratuito, due minuti, senza carta di credito.',
      link: 'https://dash.cloudflare.com/sign-up', linkT: 'dash.cloudflare.com' },
    { t: 'Prendi una chiave gratuita',
      d: 'Basta una. Groq è la più semplice e la più veloce; Gemini serve se vuoi allegare PDF lunghi.',
      link: 'https://console.groq.com/keys', linkT: 'console.groq.com' },
    { t: 'Pubblica il proxy',
      d: 'Dal computer, nella cartella <code>proxy/</code> del progetto. Al terzo comando Cloudflare stampa l\'indirizzo del tuo proxy: <b>copialo</b>.',
      cmd: ['cd proxy', 'npx wrangler login', 'npx wrangler deploy'] },
    { t: 'Metti la chiave sul server e collega',
      d: 'Il segreto accetta anche più chiavi separate da virgola: quando una esaurisce la quota il proxy passa alla successiva da solo. Poi incolla l\'indirizzo qui sopra e premi <b>Collega</b>.',
      cmd: ['npx wrangler secret put GROQ_KEYS'] }
  ];

  function disegnaGuidaProxy(){
    var box = document.getElementById('bsi-hub-guidaproxy');
    if(!box || box.dataset.pronto) return;
    box.dataset.pronto = '1';
    var h = '<div class="bsi-hub-note" style="margin-bottom:10px">Con il proxy le chiavi stanno ' +
            '<b>sul server</b>: su questo dispositivo non ne inserisci più nessuna, i fornitori ' +
            'che dal browser non rispondono cominciano a rispondere, e i limiti al minuto si ' +
            'sommano fra tutte le chiavi che ci metti.</div>';
    PASSI_PROXY.forEach(function(p, i){
      h += '<div style="display:flex;gap:9px;padding:9px 0;border-top:1px solid #16304a">' +
           '<span style="flex:0 0 22px;height:22px;border-radius:50%;background:#134e4a;color:#5eead4;' +
           'font-size:.72rem;font-weight:800;display:flex;align-items:center;justify-content:center">' + (i+1) + '</span>' +
           '<div style="flex:1;min-width:0">' +
           '<div style="color:#e8f4ff;font-weight:700;font-size:.82rem">' + p.t + '</div>' +
           '<div style="color:#9fb3c8;font-size:.76rem;line-height:1.5;margin-top:2px">' + p.d + '</div>';
      if(p.link){
        h += '<a href="' + p.link + '" target="_blank" rel="noopener" ' +
             'style="display:inline-block;margin-top:6px;color:#5eead4;font-size:.76rem">↗ ' + p.linkT + '</a>';
      }
      (p.cmd || []).forEach(function(c, j){
        var id = 'bsi-cmd-' + i + '-' + j;
        h += '<div style="display:flex;gap:6px;align-items:center;margin-top:6px">' +
             '<code id="' + id + '" style="flex:1;min-width:0;overflow-x:auto;white-space:nowrap;' +
             'background:#071221;border:1px solid #1a3550;border-radius:7px;padding:6px 9px;' +
             'color:#a5f3e4;font-size:.75rem">' + escapeHtml(c) + '</code>' +
             '<button class="bsi-hub-btn ghost bsi-copia" data-cmd="' + escapeHtml(c) + '" ' +
             'style="flex:0 0 auto;padding:5px 9px;font-size:.72rem">copia</button></div>';
      });
      h += '</div></div>';
    });
    h += '<div class="bsi-hub-note" style="margin-top:10px;border-top:1px solid #16304a;padding-top:9px">' +
         'Il proxy resta <b>tuo</b> e gratuito: gira sul piano free di Cloudflare, ' +
         'e l\'indirizzo non è un segreto — il segreto è la chiave, che non esce mai dal server.</div>';
    box.innerHTML = h;
    box.querySelectorAll('.bsi-copia').forEach(function(b){
      b.onclick = function(){
        var testo = b.getAttribute('data-cmd');
        var fine = function(ok){
          b.textContent = ok ? '✓ copiato' : 'copia a mano';
          setTimeout(function(){ b.textContent = 'copia'; }, 2000);
        };
        // navigator.clipboard non c'e' su http:// e in qualche browser vecchio:
        // senza ripiego il pulsante non farebbe niente, in silenzio.
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(testo).then(function(){ fine(true); }, function(){ fine(false); });
        } else {
          try{
            var ta = document.createElement('textarea');
            ta.value = testo; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(ta);
            fine(ok);
          }catch(e){ fine(false); }
        }
      };
    });
  }

  var btnCome = document.getElementById('bsi-hub-comefare');
  if(btnCome) btnCome.onclick = function(){
    var g = document.getElementById('bsi-hub-guidaproxy');
    if(!g) return;
    disegnaGuidaProxy();
    var apri = g.style.display !== 'block';
    g.style.display = apri ? 'block' : 'none';
    btnCome.textContent = apri ? '🛠 Nascondi i passi' : '🛠 Non ce l\'hai? Come si attiva, in 4 passi';
  };

  proxyHead.onclick = apriChiudiProxy;
  proxyHead.onkeydown = function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); apriChiudiProxy(); } };
  try{ document.getElementById('bsi-hub-proxyinput').value = proxyUrl(); }catch(e){}
  riassuntoProxy();
  proxyStato().then(function(){ try{ riassuntoProxy(); }catch(e){} });
  document.getElementById('bsi-hub-saveproxy').onclick = async function(){
    var v = document.getElementById('bsi-hub-proxyinput').value.trim().replace(/\/+$/, '');
    if(!v) return;
    if(!/^https:\/\/[^\s/]+\./.test(v)){
      diciProxy('Dev\'essere un indirizzo https completo, come <code>https://spectra-proxy.tuonome.workers.dev</code>.', false);
      return;
    }
    diciProxy('Sto provando a contattarlo…', true);
    var vecchio = proxyUrl();
    try{
      /* La sonda si fa QUI e non con proxyStato(): quella, di proposito,
         non distingue "non risponde" da "risponde senza chiavi" — a
         runtime deve essere indulgente e ripiegare sulle chiavi locali.
         Qui invece la differenza e' tutta: salvare un indirizzo morto
         spegnerebbe la richiesta della chiave e lascerebbe Spectra muta,
         con l'utente convinto di aver fatto la cosa giusta. */
      var ctrlP = (typeof AbortController === 'function') ? new AbortController() : null;
      var tP = ctrlP ? setTimeout(function(){ try{ ctrlP.abort(); }catch(e){} }, 10000) : null;
      var risp;
      try{
        risp = await fetch(v + '/stato', ctrlP ? { method:'GET', signal: ctrlP.signal } : { method:'GET' });
      } finally { if(tP) clearTimeout(tP); }
      if(!risp || !risp.ok) throw new Error('stato HTTP ' + (risp && risp.status));
      var corpo = await risp.json();
      var fornitori = (corpo && corpo.fornitori) || [];
      localStorage.setItem('bsi_proxy_url', v);
      await proxyRicarica();
      if(fornitori.length){
        diciProxy('✅ Collegato. Copre: <b>' + fornitori.map(escapeHtml).join(', ') +
                  '</b> — per questi non serve più nessuna chiave.', true);
      }else{
        // Risponde ma senza chiavi configurate: il Worker c'e', mancano i
        // segreti. Dirlo con precisione evita mezz'ora di tentativi ciechi.
        diciProxy('⚠ Il proxy risponde ma non ha ancora nessuna chiave. Sul server: ' +
                  '<code>npx wrangler secret put GROQ_KEYS</code> (o GEMINI_KEYS, ZAI_KEYS).', false);
      }
    }catch(err){
      try{ if(vecchio) localStorage.setItem('bsi_proxy_url', vecchio);
           else localStorage.removeItem('bsi_proxy_url'); }catch(e2){}
      await proxyRicarica();
      diciProxy('⛔ Non risponde. Controlla l\'indirizzo, e che <code>npx wrangler deploy</code> sia andato a buon fine.', false);
    }
    riassuntoProxy();
    refreshKeyBox();
  };
  document.getElementById('bsi-hub-clearproxy').onclick = async function(){
    try{ localStorage.removeItem('bsi_proxy_url'); }catch(e){}
    document.getElementById('bsi-hub-proxyinput').value = '';
    await proxyRicarica();
    diciProxy('Proxy scollegato: si torna alle chiavi salvate in questo browser.', true);
    riassuntoProxy();
    refreshKeyBox();
  };

  // thread select
  function refreshThreadSel(){
    var d = loadThreads();
    var sel = document.getElementById('bsi-hub-threadsel');
    sel.innerHTML = d.threads.map(function(t){
      var label = t.title || 'Chat';
      return '<option value="' + t.id + '"' + (t.id === d.activeId ? ' selected' : '') + '>' + escapeHtml(label) + '</option>';
    }).join('');
  }
  refreshThreadSel();
  document.getElementById('bsi-hub-threadsel').onchange = function(e){
    var d = loadThreads(); d.activeId = e.target.value; saveThreads(d); renderMessages();
  };
  document.getElementById('bsi-hub-newchat').onclick = function(){
    var d = loadThreads();
    var t = { id: 't' + Date.now(), title: 'Nuova chat', messages: [], createdAt: Date.now() };
    d.threads.unshift(t); d.activeId = t.id; saveThreads(d);
    refreshThreadSel(); renderMessages();
  };

  /* --- Cancella tutto ------------------------------------------------
     E' irreversibile e non c'e' copia da nessuna parte, quindi: si mostra
     PRIMA cosa verra' tolto (e cosa no), le voci vuote sono disattivate, e
     serve un secondo clic esplicito. Le prime tre voci sono quelle chieste
     — chat, cronologia, chiavi — e sono spuntate di partenza; le altre due
     restano da spuntare a mano perche' cancellano lavoro che non c'entra
     con il "ricominciare da capo" della chat. */
  /* --- Modalità Nucleo ------------------------------------------------
     Accendendola si passa alla configurazione piu' capace fra quelle per cui
     c'e' una chiave, e lo si DICE: cambiare modello di nascosto a qualcuno
     che paga a consumo sarebbe spendere i suoi soldi senza dirglielo. */
  var swNucleo = document.getElementById('bsi-nucleo-sw');
  function pingNucleo(){
    if(swNucleo) swNucleo.classList.toggle('on', nucleoAttivo());
  }
  pingNucleo();
  function commutaNucleo(){
    var ora = !nucleoAttivo();
    setNucleo(ora);
    pingNucleo();
    var box = document.getElementById('bsi-hub-msgs');
    if(!ora){
      if(box) box.appendChild(el('div', { class: 'bsi-msg system-note' },
        '⚛ Modalità Nucleo spenta: si torna ai passaggi normali.'));
      return;
    }
    var migliore = migliorProvider();
    var testo = '⚛ <b>Modalità Nucleo accesa.</b> Ragionamento al massimo, ' +
                GIRI_NUCLEO + ' passaggi di strumenti invece di ' + GIRI_NORMALE + '.' +
                ' Sui modelli Claude passo dalla ricerca web al <b>sandbox Python</b>' +
                ' (sympy, numpy, scipy, matplotlib): meglio per i problemi di calcolo,' +
                ' peggio per quelli che richiedono fonti aggiornate.';
    if(migliore && migliore !== provSel.value){
      provSel.value = migliore; setSavedProvider(migliore); refreshKeyBox();
      testo += ' Passo a <b>' + escapeHtml(PROVIDERS[migliore].name) + '</b>, il più capace fra quelli per cui hai una chiave' +
               (PROVIDERS[migliore].free ? '.' : ' — <b>a pagamento</b>, quindi consuma credito.');
    }
    if(box){
      box.appendChild(el('div', { class: 'bsi-msg system-note' }, testo));
      box.scrollTop = box.scrollHeight;
    }
  }
  if(swNucleo){
    swNucleo.onclick = commutaNucleo;
    swNucleo.onkeydown = function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); commutaNucleo(); }
    };
  }

  var resetBox = document.getElementById('bsi-hub-resetbox');
  var PREDEFINITI = ['chat', 'chiavi'];
  function disegnaReset(){
    var righe = Object.keys(DATI_CANCELLABILI).map(function(nome){
      var g = DATI_CANCELLABILI[nome];
      var n = contaGruppo(nome);
      var vuoto = n === 0;
      return '<label class="' + (vuoto ? 'vuoto' : '') + '">' +
        '<input type="checkbox" data-g="' + nome + '"' +
          (vuoto ? ' disabled' : (PREDEFINITI.indexOf(nome) >= 0 ? ' checked' : '')) + '>' +
        '<span><b>' + escapeHtml(g.etichetta) + '</b>' +
          (vuoto ? ' <span style="color:#6b8299">(già vuoto)</span>' : '') +
          '<span class="det">' + escapeHtml(g.dettaglio) + '</span></span></label>';
    }).join('');
    resetBox.innerHTML =
      '<div class="tit">🗑 Cancellare e ricominciare da capo?</div>' +
      '<div class="bsi-hub-note" style="margin-bottom:8px">Scegli cosa togliere. ' +
        'L\'operazione è <b>definitiva</b>: questi dati stanno solo in questo browser e non esiste una copia.</div>' +
      righe +
      '<div class="bsi-hub-note" style="margin-top:9px">Non vengono toccati: la licenza PRO, ' +
        'il periodo di prova e l\'identità del dispositivo.</div>' +
      '<div style="display:flex;gap:8px;margin-top:11px">' +
        '<button class="bsi-hub-btn btn-danger" id="bsi-reset-vai">Sì, cancella</button>' +
        '<button class="bsi-hub-btn ghost" id="bsi-reset-annulla">Annulla</button>' +
      '</div>';

    var vai = document.getElementById('bsi-reset-vai');
    function aggiornaVai(){
      vai.disabled = !resetBox.querySelector('input[type=checkbox]:checked');
    }
    Array.prototype.forEach.call(resetBox.querySelectorAll('input[type=checkbox]'),
      function(c){ c.onchange = aggiornaVai; });
    aggiornaVai();

    document.getElementById('bsi-reset-annulla').onclick = function(){
      resetBox.style.display = 'none';
    };
    vai.onclick = function(){
      var scelti = Array.prototype.map.call(
        resetBox.querySelectorAll('input[type=checkbox]:checked'),
        function(c){ return c.getAttribute('data-g'); });
      var tolte = cancellaDati(scelti);
      resetBox.style.display = 'none';
      // Lo stato a video va ricostruito subito: senza, resterebbero a
      // schermo chat che non esistono piu' in memoria.
      refreshThreadSel(); renderMessages(); refreshKeyBox();
      provSel.value = getSavedProvider();
      proxyStato().then(function(){ try{ refreshKeyBox(); }catch(e){} });
      var box = document.getElementById('bsi-hub-msgs');
      if(box){
        box.appendChild(el('div', { class: 'bsi-msg system-note' },
          '🗑 Fatto: ' + tolte + (tolte === 1 ? ' voce rimossa' : ' voci rimosse') +
          '. Spectra riparte da capo.'));
        box.scrollTop = box.scrollHeight;
      }
    };
  }
  /* ── La prova dei fornitori ────────────────────────────────────────────
     Risponde alla domanda che finora si poteva scoprire solo sbagliando:
     «quali di questi il MIO telefono riesce a contattare?». Le righe si
     riempiono man mano, cosi' si vede che sta lavorando. */
  var provaBox = document.getElementById('bsi-hub-provabox');
  var provaInCorso = false;
  var ICONA = { ok: '✅', chiave: '🔑', bloccato: '⛔', lento: '🐌' };
  function descrizioneEsito(r){
    // Senza chiave la riga direbbe "(chiave non ancora inserita)" otto volte
    // su undici: rumore che nasconde l'unica differenza che conta, ✅ o ⛔.
    if(r.esito === 'ok') return r.conChiave ? 'risponde, chiave a posto' : 'risponde';
    if(r.esito === 'chiave') return 'risponde, ma la chiave non è valida';
    if(r.esito === 'lento') return 'nessuna risposta in ' + (PROVA_TIMEOUT_MS/1000) + 's';
    return 'il tuo browser non riesce a contattarlo';
  }
  async function eseguiProva(){
    if(provaInCorso) return;
    provaInCorso = true;
    var ids = Object.keys(PROVIDERS);
    provaBox.innerHTML = '<div class="tit">🔌 Prova dei fornitori</div>' +
      '<div class="sub">Chiamo tutti e ' + ids.length + ' da questo browser. ' +
      'Non serve una chiave: basta sapere se la chiamata parte.</div>' +
      '<div id="bsi-prova-righe"></div><div id="bsi-prova-esito"></div>';
    provaBox.style.display = 'block';
    if(provaBox.scrollIntoView) provaBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    var righe = document.getElementById('bsi-prova-righe');
    ids.forEach(function(id){
      var r = el('div', { class: 'riga', id: 'bsi-prova-' + id });
      r.innerHTML = '<span>⏳</span><span class="n">' + escapeHtml(PROVIDERS[id].name) + '</span>';
      righe.appendChild(r);
    });
    var esiti = await provaTuttiIFornitori(function(r){
      var n = document.getElementById('bsi-prova-' + r.id);
      if(!n) return;
      n.className = 'riga' + (r.esito === 'ok' || r.esito === 'chiave' ? '' : ' ko');
      n.innerHTML = '<span>' + ICONA[r.esito] + '</span><span class="n">' +
        escapeHtml(r.nome.split(' — ')[0]) + ' · ' + descrizioneEsito(r) +
        '</span><span class="ms">' + (r.ms ? r.ms + ' ms' : '') + '</span>';
    });
    // La conclusione conta piu' dell'elenco: dice cosa fare adesso.
    var buoni = esiti.filter(function(r){ return r.esito === 'ok' || r.esito === 'chiave'; });
    var pronti = esiti.filter(function(r){ return r.esito === 'ok' && r.conChiave; });
    var box = document.getElementById('bsi-prova-esito');
    if(pronti.length){
      /* Gratis e a pagamento vanno DETTI separati. Prima l'elenco li
         mescolava, e "puoi usare subito Gemini 3 Pro" mandava l'utente su
         una configurazione a consumo che, senza fatturazione attiva, sbatte
         sul limite al minuto alla prima domanda. */
      var gratis = pronti.filter(function(r){ return PROVIDERS[r.id] && PROVIDERS[r.id].free; });
      var paga   = pronti.filter(function(r){ return !(PROVIDERS[r.id] && PROVIDERS[r.id].free); });
      var nomi = function(l){ return l.map(function(r){ return escapeHtml(r.nome.split(' — ')[0]); }).join(', '); };
      box.className = 'esito buono';
      box.innerHTML = gratis.length
        ? '✅ Puoi usare subito, <b>gratis</b>: <b>' + nomi(gratis) + '</b>. Scegline uno dal menù qui sopra.' +
          (paga.length ? '<br><span style="opacity:.85">Rispondono anche ' + nomi(paga) +
            ', ma sono <b>a pagamento</b>: consumano credito, e senza fatturazione attiva ' +
            'incontrerai subito il limite al minuto.</span>' : '')
        : '💳 Rispondono: <b>' + nomi(paga) + '</b> — ma sono tutti <b>a pagamento</b>. ' +
          'Per un gratuito aggiungi una chiave Groq (30 secondi, nessuna carta).';
    }else if(buoni.length){
      // Il caso di Samuele: il browser passa, manca solo la chiave.
      var liberi = buoni.filter(function(r){ return PROVIDERS[r.id].free; });
      var cons = (liberi.length ? liberi : buoni).slice(0, 3);
      box.className = 'esito buono';
      box.innerHTML = '🔑 Il tuo browser <b>arriva</b> a questi: <b>' +
        cons.map(function(r){ return escapeHtml(r.nome.split(' — ')[0]); }).join(', ') +
        '</b>. Manca solo la chiave: selezionane uno qui sopra e comparirà il riquadro 🔑 con il link giusto.';
    }else{
      box.className = 'esito brutto';
      box.innerHTML = '⛔ Da questo browser non parte nessuna chiamata. Se sei sotto una rete ' +
        'aziendale o scolastica, o hai un blocco pubblicità molto aggressivo, prova con un\'altra ' +
        'connessione. Se succede ovunque, la soluzione definitiva è il proxy: la chiamata parte ' +
        'da un server e nessun fornitore può rifiutarla.';
    }
    var chiudi = el('button', { class: 'bsi-hub-btn ghost', style: 'margin-top:10px' }, 'Chiudi');
    chiudi.onclick = function(){ provaBox.style.display = 'none'; };
    provaBox.appendChild(chiudi);
    provaInCorso = false;
    // La prova ha appena aggiornato cio' che si sa: il menu' lo deve mostrare.
    try{ aggiornaSegnaliKo(); }catch(e){}
  }
  document.getElementById('bsi-hub-prova').onclick = function(){
    if(provaBox.style.display === 'block' && !provaInCorso){ provaBox.style.display = 'none'; return; }
    eseguiProva();
  };

  /* (v246) l'interruttore della lettura automatica, ricordato fra una visita e l'altra */
  var tgV = document.getElementById('spectra-auto-speak-toggle');
  /* (v261) «è sparito il pulsante per il ding della voce»: un bip e una frase di prova, sempre qui accanto alla lettura automatica */
  var pvE = document.getElementById('spectra-voce-el');
  if(pvE){ pvE.onclick = function(){ if(window.BSISpectraElevenLabs) window.BSISpectraElevenLabs.apriImpostazioni(); }; }
  var pv = document.getElementById('spectra-prova-voce');
  /* (v276) «sento il bip ma non la voce»: il bip lo genera l'app (Web Audio),
     ma per PARLARE serve una voce TTS del sistema operativo o una voce cloud.
     Se il browser non ne ha nessuna, la prova restava muta senza spiegazione.
     Ora: se c'è una voce cloud la prova la usa; se non c'è NESSUNA voce, invece
     del silenzio compare un avviso con i passi per attivarla. */
  function mostraAvvisoVoce(r){
    var box = document.getElementById('spectra-voce-avviso');
    var q = window.BSISpectraVoce ? window.BSISpectraVoce.qualita() : 'sistema';
    var vociSistema = r && typeof r.voci === 'number' ? r.voci : -1;
    /* (v277) con la voce integrata offline non manca nulla: niente avviso */
    var serve = (q !== 'audio') && (q !== 'integrata') && vociSistema === 0;
    if(!box){
      if(!serve) return;
      box = document.createElement('div'); box.id = 'spectra-voce-avviso';
      box.style.cssText = 'margin:8px 0;padding:10px 12px;border:1px solid #b45309;background:#2a1c08;color:#f0d08a;border-radius:10px;font-size:12.5px;line-height:1.55';
      if(pv && pv.parentNode) pv.parentNode.insertBefore(box, pv.nextSibling);
    }
    if(!serve){ box.style.display='none'; return; }
    box.style.display='block';
    box.innerHTML = '<b>Hai sentito il bip: l\'audio funziona.</b> Ma questo browser non ha nessuna voce installata per leggere ad alta voce, perciò la voce resta muta.<br>' +
      '• <b>Android</b>: Impostazioni → Sistema → Lingue e immissione → <b>Uscita sintesi vocale</b> → motore «Google», poi scarica la voce <b>italiana</b>. Riapri l\'app.<br>' +
      '• <b>Desktop</b>: su Windows le voci ci sono già; su Linux installa un motore TTS (es. speech-dispatcher).<br>' +
      '• <b>Senza installare nulla</b>: tocca <b>🎙️ Voce</b> e configura una voce cloud (ElevenLabs/OpenAI): si sente come il bip, non richiede voci di sistema.';
  }
  if(pv){ pv.onclick = function(){
    var L = window.BSISpectraLive, r = (L && L.provaAudio) ? L.provaAudio() : null;
    var VQ = window.BSISpectraVoce, q = VQ ? VQ.qualita() : 'sistema';
    var ver = window.BSI_APP_VERSION || '?';
    var frase = 'Ciao, sono Spectra. Se mi senti, la voce funziona.';
    /* (v279) DIAGNOSTICA A SCHERMO: versione, voce scelta ed esito della riproduzione, così si
       capisce subito se l'app è aggiornata e se la voce suona davvero — niente più «ancora niente»
       senza sapere perché. */
    function diag(stato){
      var box = document.getElementById('spectra-voce-diag');
      if(!box){ box = document.createElement('div'); box.id = 'spectra-voce-diag'; box.style.cssText = 'margin:8px 0;padding:8px 10px;border:1px solid #2b6cb0;background:#0d2436;color:#cfe3f5;border-radius:10px;font-size:12px;line-height:1.5'; if(pv && pv.parentNode) pv.parentNode.insertBefore(box, pv.nextSibling); }
      box.innerHTML = '🔎 <b>Diagnostica voce</b> — versione <b>' + ver + '</b> · voce: <b>' + q + '</b> · ' + stato;
    }
    /* (v277) voce cloud o voce integrata offline: parla da BSISpectraVoce (la integrata suona via Web Audio,
       come il bip). Altrimenti, se non c'è stato nemmeno il bip, si prova la sintesi di sistema. */
    if((q === 'audio' || q === 'integrata') && VQ){
      diag('riproduzione in corso…');
      try{ VQ.parla(frase).then(function(res){
        diag(res && res.ok ? '✅ riprodotta (' + (res.motore || '') + (res.durata ? ', ' + res.durata.toFixed(1) + 's' : '') + ')' : '⚠️ non riprodotta' + (res && res.errore ? (': ' + res.errore) : ''));
      }, function(e){ diag('⚠️ errore: ' + (e && e.message || e)); }); }
      catch(e){ diag('⚠️ errore: ' + e.message); }
    }
    else if(!r){ speakRobotic(frase); diag('uso la voce del telefono'); }
    else diag('solo bip (nessuna voce attiva)');
    mostraAvvisoVoce(r);
  }; }
  if(tgV){ tgV.checked = autoSpeakEnabled; tgV.title = autoSpeakEnabled ? 'Auto-lettura attiva' : 'Auto-lettura disattivata'; tgV.onchange = function(){ toggleAutoSpeak(tgV.checked); }; }
  /* (v278) preferenza voce app/telefono: di default la voce dell'app (sempre udibile). */
  var tgTel = document.getElementById('spectra-voce-telefono');
  if(tgTel && window.BSISpectraVoce && window.BSISpectraVoce.vuoleVoceTelefono){
    tgTel.checked = !!window.BSISpectraVoce.vuoleVoceTelefono();
    tgTel.onchange = function(){
      try{ window.BSISpectraVoce.impostaVoceTelefono(tgTel.checked); }catch(e){}
      try{ stopSpeaking(); }catch(e){}
      try{ mostraAvvisoVoce(null); }catch(e){}
      /* un assaggio immediato con la voce appena scelta */
      try{ if(window.BSISpectraVoce) window.BSISpectraVoce.parla(tgTel.checked ? 'Ora uso la voce del telefono.' : 'Ora uso la voce dell\'app.'); }catch(e){}
    };
  }
  /* (v277) se la voce attiva è quella integrata offline E l'auto-lettura è accesa, si pre-carica
     il motore (una volta sola, ~5 MB poi in cache) così la prima lettura non ha ritardo. Si evita
     di scaricarlo quando l'auto-lettura è spenta: non servirebbe e appesantirebbe l'apertura. */
  try{
    if(autoSpeakEnabled && window.BSISpectraVoce && window.BSISpectraVoce.qualita() === 'integrata' && window.BSISpectraTTSIntegrata){
      var lgPre = (window.BSILingue && window.BSILingue.corrente) ? window.BSILingue.corrente() : 'it';
      window.BSISpectraTTSIntegrata.prepara(lgPre);
    }
  }catch(e){}
  document.getElementById('bsi-hub-reset').onclick = function(){
    if(resetBox.style.display === 'block'){ resetBox.style.display = 'none'; return; }
    disegnaReset();                 // ridisegnato ogni volta: i conteggi cambiano
    resetBox.style.display = 'block';
    if(resetBox.scrollIntoView) resetBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  /* Saluto e suggerimenti dipendono dalla materia in cui si trova l'utente:
     li fornisce bsi-materie-app.js. Senza quel modulo resta la chimica. */
  function materiaSpectra(){
    try{ if(window.BSIMaterieApp) return window.BSIMaterieApp.spectra(); }catch(e){}
    return { prompt: '', intro: 'Ciao, sono <b style="color:#5eead4">Spectra</b> — il copilota AI di BioSpecInfo. Posso navigare l\'app per te, non solo parlartene. Prova:',
      suggerimenti: [ { icon: '💬', text: 'Spiega la glicolisi passo per passo' }, { icon: '🧭', text: 'Aprimi la tavola periodica' },
                      { icon: '🔍', text: 'Cercami la caffeina' }, { icon: '🎓', text: 'Interrogami su biochimica' } ] };
  }
  window._bsiMateriaSpectra = materiaSpectra;
  document.addEventListener('bsi-spectra-materia', function(){
    try{ if(document.getElementById('bsi-hub-msgs')) renderMessages(); }catch(e){}
  });
  function renderMessages(){
    var d = loadThreads();
    var t = getActiveThread(d);
    var box = document.getElementById('bsi-hub-msgs');
    box.innerHTML = '';
    if(!t.messages.length){
      var ms = materiaSpectra();
      var intro = el('div', { class: 'bsi-msg system-note' }, ms.intro);
      box.appendChild(intro);
      var chipsWrap = el('div', { class: 'bsi-suggest-wrap' });
      ms.suggerimenti.forEach(function(sp){
        var chip = el('div', { class: 'bsi-suggest-chip' }, sp.icon + ' ' + escapeHtml(sp.text));
        chip.onclick = function(){
          var inp = document.getElementById('bsi-hub-input');
          inp.value = sp.text;
          inp.focus();
        };
        chipsWrap.appendChild(chip);
      });
      box.appendChild(chipsWrap);
    }
    t.messages.forEach(function(m, idx){ box.appendChild(renderMsgNode(m, idx, t)); });
    box.scrollTop = box.scrollHeight;
  }

  // Ricostruisce il pannello del ragionamento a partire dal testo salvato.
  // Serve perche' a fine turno renderMessages() ricostruisce tutta la chat dai
  // messaggi memorizzati: senza questo, il ragionamento mostrato in diretta
  // sparirebbe appena finita la risposta.
  function thinkNodeFor(text){
    var n = el('div', { class: 'bsi-think done' });
    n.innerHTML = '<div class="bsi-think-h"><span class="bsi-think-dot"></span>' +
      '<span class="bsi-think-t">Ragionamento</span>' +
      '<button class="bsi-think-x" type="button">mostra</button></div>' +
      '<div class="bsi-think-b"></div>';
    n.querySelector('.bsi-think-b').textContent = text;
    var tog = n.querySelector('.bsi-think-x');
    tog.onclick = function(){
      var open = n.classList.toggle('open');
      tog.textContent = open ? 'nascondi' : 'mostra';
    };
    return n;
  }

  // Disegna i blocchi ```mermaid come diagrammi, con il renderer interno.
  // Nessun CDN: funziona anche senza rete, coerentemente con l'app offline-first.
  // Se il diagramma usa una sintassi non coperta, il blocco resta come codice
  // leggibile invece di sparire.
  function renderMermaid(root){
    if(!root) return;
    [].slice.call(root.querySelectorAll('pre code'))
      .filter(function(c){ return /^\s*(graph|flowchart)\s+(TD|TB|LR|RL|BT)\b/i.test(c.textContent); })
      .forEach(function(code){
        var pre = code.parentNode;
        if(!pre || pre.dataset.reso) return;
        var svg;
        try{ svg = grafoToSvg(code.textContent); }catch(e){ svg = null; }
        if(!svg) return;
        pre.dataset.reso = '1';
        var box = document.createElement('div');
        box.className = 'bsi-mermaid';
        box.innerHTML = svg;
        // il codice resta consultabile, ripiegato sotto al disegno
        var det = document.createElement('details');
        det.innerHTML = '<summary>codice della mappa</summary>';
        det.appendChild(pre.cloneNode(true));
        box.appendChild(det);
        pre.parentNode.replaceChild(box, pre);
      });
  }

  // Esporta una risposta in PDF aprendo una finestra impaginata e chiamando la
  // stampa del browser: da li' si sceglie "Salva come PDF". E' lo stesso
  // meccanismo gia' usato altrove nell'app, funziona su desktop e su mobile e
  // non richiede alcuna libreria.
  function esportaPdf(testo, domanda, nodoReso){
    var corpo = nodoReso ? nodoReso.cloneNode(true) : null;
    if(corpo){
      // tolgo i pulsanti e apro le mappe ripiegate: in stampa devono vedersi
      var az = corpo.querySelector('.bsi-msg-actions');
      if(az) az.remove();
      [].slice.call(corpo.querySelectorAll('details')).forEach(function(d){ d.remove(); });
    }
    var html = corpo ? corpo.innerHTML : escapeHtml(testo).replace(/\n/g, '<br>');
    var data = new Date().toLocaleDateString('it-IT', { day:'2-digit', month:'long', year:'numeric' });
    var w = window.open('', '_blank');
    if(!w){ alert('Il browser ha bloccato la finestra. Consenti i popup per esportare in PDF.'); return; }
    w.document.write(
      '<!doctype html><html lang="it"><head><meta charset="utf-8">' +
      '<title>' + escapeHtml((domanda || 'Spectra').slice(0, 60)) + '</title><style>' +
      '@page{size:A4;margin:18mm 16mm}' +
      'body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:11pt;line-height:1.6;color:#16232e;margin:0}' +
      '.tit{font-size:16pt;font-weight:800;color:#0b5f57;border-bottom:2px solid #00c9b7;padding-bottom:6px;margin-bottom:4px}' +
      '.meta{font-size:8.5pt;color:#7b93a4;margin-bottom:16px}' +
      'h1,h2,h3{color:#0b5f57;margin:14px 0 6px} h1{font-size:15pt} h2{font-size:13pt} h3{font-size:11.5pt}' +
      'table{border-collapse:collapse;width:100%;margin:10px 0;font-size:10pt;page-break-inside:avoid}' +
      'th{background:#e8f6f4;color:#0b5f57;text-align:left;padding:5px 7px;border:1px solid #bfe0dc}' +
      'td{padding:5px 7px;border:1px solid #d8e4e2;vertical-align:top}' +
      'code{background:#f0f4f6;padding:1px 4px;border-radius:3px;font-size:9.5pt}' +
      'pre{background:#f4f7f8;border:1px solid #dde7ea;padding:9px;border-radius:6px;font-size:9pt;white-space:pre-wrap}' +
      'ul,ol{margin:6px 0 6px 20px} li{margin:3px 0}' +
      'svg{max-width:100%;height:auto;page-break-inside:avoid}' +
      '.bsi-mermaid{border:1px solid #cfe3e0;border-radius:8px;padding:8px;margin:10px 0;background:#f7fbfa}' +
      '.foot{margin-top:22px;padding-top:8px;border-top:1px solid #dde7ea;font-size:8pt;color:#8aa3b2}' +
      '</style></head><body>' +
      (domanda ? '<div class="tit">' + escapeHtml(domanda.slice(0, 120)) + '</div>' : '<div class="tit">Spectra</div>') +
      '<div class="meta">BioSpecInfo · Spectra — ' + data + '</div>' +
      html +
      '<div class="foot">Generato da Spectra, il copilota AI di BioSpecInfo. ' +
      'Verifica sempre i contenuti prima di usarli per uno studio formale.</div>' +
      '</body></html>');
    w.document.close();
    // il ritardo lascia impaginare il contenuto (e disegnare gli SVG) prima della stampa
    setTimeout(function(){ try{ w.focus(); w.print(); }catch(e){} }, 350);
  }

  function renderMsgNode(m, idx, thread){
    if(m.role === 'assistant' && (m.thinking || (m.tools && m.tools.length))){
      // avvolgo ragionamento + strumenti usati + risposta, cosi' restano associati
      var wrap = el('div', { class: 'bsi-turn' });
      if(m.thinking) wrap.appendChild(thinkNodeFor(m.thinking));
      (m.tools || []).forEach(function(lbl){
        wrap.appendChild(el('div', { class: 'bsi-msg tool-note' }, escapeHtml(lbl)));
      });
      wrap.appendChild(renderMsgNode({ role: m.role, content: m.content }, idx, thread));
      return wrap;
    }
    var node = el('div', { class: 'bsi-msg ' + m.role });
    if(m.role === 'assistant'){
      node.appendChild(el('div', { class: 'bsi-msg-ava' }, spectraIcon(16)));
      var body = el('div', { class: 'bsi-msg-body' }, mdToHtml(m.content));
      if(m.content){
        var actions = el('div', { class: 'bsi-msg-actions' });
        var copyBtn = el('button', {}, '📋 Copia');
        copyBtn.onclick = function(){ try{ navigator.clipboard.writeText(m.content); }catch(e){} };
        var speakBtn = createSpeakButton(m.content);   /* null senza sintesi vocale: niente pulsante */
        var pinBtn = el('button', {}, '📌 Ripassa');
        pinBtn.onclick = function(){
          var q = (thread.messages[idx-1] && thread.messages[idx-1].role === 'user') ? thread.messages[idx-1].content : 'Domanda';
          srsUpsertCard('chat_' + thread.id + '_' + idx, q, m.content, 'chat');
          pinBtn.textContent = '✓ Aggiunta';
        };
        var pdfBtn = el('button', {}, '📄 PDF');
        pdfBtn.title = 'Apri una versione stampabile: dal dialogo scegli "Salva come PDF"';
        pdfBtn.onclick = function(){
          var domanda = (thread.messages[idx - 1] && thread.messages[idx - 1].role === 'user')
            ? thread.messages[idx - 1].content : '';
          esportaPdf(m.content, domanda, body);
        };
        // traduce la risposta gia' ricevuta, senza doverla riscrivere a mano
        var trBtn = el('button', {}, '🌍 Traduci');
        trBtn.title = 'Traduci questa risposta in italiano o in inglese';
        trBtn.onclick = function(){
          var verso = (rilevaLingua(m.content) === 'it') ? 'inglese' : 'italiano';
          var inp = document.getElementById('bsi-hub-input');
          if(!inp) return;
          inp.value = (verso === 'inglese'
            ? 'Translate your previous answer into English in full, keeping the structure, tables and formulas. Use correct scientific terminology.'
            : 'Traduci integralmente in italiano la tua risposta precedente, mantenendo struttura, tabelle e formule. Usa la terminologia scientifica italiana corretta.');
          var s = document.getElementById('bsi-hub-send');
          if(s) s.click();
        };
        actions.appendChild(copyBtn); if(speakBtn) actions.appendChild(speakBtn); actions.appendChild(pinBtn);
        actions.appendChild(trBtn); actions.appendChild(pdfBtn);
        body.appendChild(actions);
      }
      node.appendChild(body);
      renderMermaid(body);
    } else {
      // miniature degli allegati sopra il testo del messaggio inviato
      if(m.allegati && m.allegati.length){
        var att = el('div', { class:'bsi-msg-att' });
        m.allegati.forEach(function(a){
          if(a.anteprima) att.appendChild(el('img', { src:a.anteprima, alt:escapeHtml(a.name) }));
          else att.appendChild(el('div', { class:'f' }, (a.kind === 'pdf' ? '📄 ' : '📃 ') + escapeHtml(a.name)));
        });
        node.appendChild(att);
        node.appendChild(el('div', {}, escapeHtml(m.content)));
        return node;
      }
      node.textContent = m.content;
    }
    return node;
  }

  // Copilota: SEMPRE attivo, nessuna attivazione manuale — Spectra puo'
  // sempre navigare l'app (naviga_sezione/apri_strumento/cerca_molecola)
  // invece di limitarsi a descriverla a parole. Il badge in alto è solo
  // uno stato informativo, non un interruttore.

  var abortFlag = { stop: false };
  /* Un turno alla volta.
     sendBtn.disabled ferma il pulsante, ma NON il tasto Invio: il gestore di
     keydown chiama send() direttamente, quindi chi batte Invio due volte di
     fila faceva partire due turni sovrapposti sulla stessa chat. Il risultato
     misurato era una cronologia 'user,user,assistant,assistant' — proprio la
     forma che Claude rifiuta al turno successivo, costringendo ad aprire una
     chat nuova. Il testo NON viene consumato: resta nella casella, cosi'
     basta ripremere Invio quando la risposta e' arrivata. */
  var _turnoInCorso = false, _rispostaAnnunciata = false;
  // per la console di Spectra: c'e' un fornitore utilizzabile (chiave o proxy)?
  window._bsiSpectraPronta = function(){ try{ return !!chiaveDaUsare(provSel.value); }catch(e){ return false; } };
  async function send(){
    var input = document.getElementById('bsi-hub-input');
    var text = input.value.trim();
    if(!text) return;
    if(_turnoInCorso){
      var msgsBoxOcc = document.getElementById('bsi-hub-msgs');
      if(msgsBoxOcc && !document.getElementById('bsi-hub-occupato')){
        var nota = el('div', { class: 'bsi-msg system-note', id: 'bsi-hub-occupato' },
          '⏳ Sto ancora rispondendo. Aspetta la fine, oppure premi <b>Stop</b> per interrompere.');
        msgsBoxOcc.appendChild(nota);
        msgsBoxOcc.scrollTop = msgsBoxOcc.scrollHeight;
        setTimeout(function(){ if(nota.parentNode) nota.parentNode.removeChild(nota); }, 4000);
      }
      return;
    }
    /* (v243) Schermata dell'autore: «sono il tuo creatore» scritto qui finiva al modello (e con Gemini sovraccarico,
       a un errore). Le frasi che riguardano Spectra stesso — il creatore, l'impronta, la voce — non sono domande per il
       modello: le gestisce la console Spectra Live, che ha il campo nascosto per la frase segreta e il sensore. */
    var Lv = window.BSISpectraLive;
    var qN = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
      .replace(/^(ehi |hey |ok )?(spectra|spettra) ?/, '');
    if(Lv && Lv.apri && Lv.elabora && /^(sono (io )?il tuo creatore|sono io che ti ho creato|ti ho creato io|sono samuele|i am your creator|attiva (l )?impronta|usa (l )?impronta|riconoscimi|impronta$|sono io$|prova (la )?voce|non (ti )?sento|dimentica che sono il tuo creatore|non sono il tuo creatore|chi ti ha creato|chi e il tuo creatore)/.test(qN)){
      input.value = '';
      var boxC = document.getElementById('bsi-hub-msgs');
      if(boxC){ boxC.appendChild(el('div', { class: 'bsi-msg system-note' }, '🎙️ Ti rispondo nella console di Spectra: lì c\'è il campo nascosto per la frase segreta e il sensore dell\'impronta.')); boxC.scrollTop = boxC.scrollHeight; }
      /* la console sta sotto la finestra dell'AI: si chiude la finestra, poi si apre la console */
      var chC = document.getElementById('bsi-hub-close'); if(chC) chC.click();
      setTimeout(function(){ try{ Lv.apri({ briefing: false }); }catch(e){} setTimeout(function(){ try{ Lv.elabora(text); }catch(e){} }, 450); }, 250);
      return;
    }
    /* (v251) L'agenda: «ricordami domani alle 18 di…», «cosa ho da fare», «esporta la memoria». La capisce
       bsi-spectra-agenda.js da sola, senza modello: funziona anche senza chiave e senza rete. */
    var Ag = window.BSISpectraAgenda, rAg = null;
    if(Ag && Ag.comando){ try{ rAg = Ag.comando(text); }catch(eAg){ rAg = { testo: eAg && eAg.message || 'Non sono riuscito a segnarlo.' }; } }
    if(rAg && rAg.testo){
      input.value = '';
      var dA = loadThreads(), tA = getActiveThread(dA);
      if(tA.title === 'Nuova chat') tA.title = text.slice(0, 40);
      var msgA = { role: 'assistant', content: rAg.testo };
      tA.messages.push({ role: 'user', content: text }); tA.messages.push(msgA);
      saveThreads(dA); renderMessages();
      if(window.BSISpectraMente){ try{ window.BSISpectraMente.ricorda(text, 'locale'); }catch(eM){} }
      /* (v251) il meteo e il punto della situazione arrivano dopo: l'annuncio si sostituisce con la risposta */
      if(rAg.promessa && rAg.promessa.then){
        var finale = await rAg.promessa.catch(function(){ return 'Non ci sono riuscito.'; });
        var dB = loadThreads(), tB = getActiveThread(dB), ultimo = tB.messages[tB.messages.length - 1];
        if(ultimo && ultimo.role === 'assistant' && ultimo.content === rAg.testo) ultimo.content = finale; else tB.messages.push({ role: 'assistant', content: finale });
        saveThreads(dB); renderMessages();
        try{ if(autoSpeakEnabled) speakRobotic(finale); }catch(eV2){}
        return;
      }
      try{ if(autoSpeakEnabled && !rAg.muto) speakRobotic(rAg.testo); }catch(eV){}
      return;
    }
    var provId = provSel.value;
    var apiKey = chiaveDaUsare(provId);
    if(!apiKey){
      // Prima: usciva senza dire nulla — sembrava che Spectra "non
      // rispondesse", mentre in realtà mancava solo la chiave API (magari
      // il riquadro era scomparso dalla vista sullo schermo). Ora lo
      // segnaliamo chiaramente, sia riaprendo il riquadro sia con un
      // messaggio in chat.
      refreshKeyBox();
      var keyBoxEl = document.getElementById('bsi-hub-keybox');
      if(keyBoxEl && keyBoxEl.scrollIntoView) keyBoxEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var msgsBox0 = document.getElementById('bsi-hub-msgs');
      if(msgsBox0){
        var warnNode = el('div', { class: 'bsi-msg system-note' },
          '⚠ Inserisci prima la tua API key di <b>' + escapeHtml(PROVIDERS[provId].name) + '</b> qui sopra: senza chiave Spectra non può rispondere.');
        msgsBox0.appendChild(warnNode);
        msgsBox0.scrollTop = msgsBox0.scrollHeight;
      }
      return;
    }
    input.value = '';
    var d = loadThreads();
    var t = getActiveThread(d);
    if(t.title === 'Nuova chat') t.title = text.slice(0, 40);
    // gli allegati in attesa partono con questo messaggio e poi la barra si svuota
    var allegatiInvio = _allegati.slice();
    // Il tetto di pagine dipende dal modello: se e' stato cambiato DOPO aver
    // allegato, un PDF prima valido puo' non esserlo piu'. Meglio dirlo qui che
    // lasciar fallire la richiesta con un errore dell'API.
    var tettoOra = limitePagine(provId);
    var troppoLungo = allegatiInvio.filter(function(a){ return a.kind === 'pdf' && a.pagine && a.pagine > tettoOra; });
    if(troppoLungo.length){
      var alt2 = provinciaAdatta(troppoLungo[0].pagine);
      var box0 = document.getElementById('bsi-hub-msgs');
      if(box0){
        box0.appendChild(el('div', { class:'bsi-msg system-note' },
          '⚠ "' + escapeHtml(troppoLungo[0].name) + '" ha ' + troppoLungo[0].pagine + ' pagine: ' +
          escapeHtml(PROVIDERS[provId].name) + ' ne regge ' + tettoOra + '.' +
          (alt2 ? ' Passa a <b>' + escapeHtml(alt2) + '</b> per inviarlo.' : '')));
        box0.scrollTop = box0.scrollHeight;
      }
      input.value = text;   // non perdo quello che aveva scritto
      return;
    }
    var msgUtente = { role: 'user', content: text };
    if(allegatiInvio.length){
      // nella cronologia salvo solo i metadati: le immagini in base64
      // riempirebbero localStorage in pochi messaggi
      msgUtente.allegati = allegatiInvio.map(function(a){
        // nella cronologia va la MINIATURA, non l'immagine inviata al modello
        return { name:a.name, kind:a.kind, anteprima:a.kind === 'image' ? (a.miniatura || a.anteprima) : null };
      });
    }
    t.messages.push(msgUtente);
    saveThreads(d);
    _allegati = []; renderAllegati(); renderAzioni();
    renderMessages();

    var box = document.getElementById('bsi-hub-msgs');
    var liveNode = el('div', { class: 'bsi-msg assistant' });
    liveNode.appendChild(el('div', { class: 'bsi-msg-ava pulse' }, spectraIcon(16)));
    var liveBody = el('div', { class: 'bsi-msg-body' }, '<span class="bsi-typing">…</span>');
    liveNode.appendChild(liveBody);
    box.appendChild(liveNode); box.scrollTop = box.scrollHeight;

    sendBtn.disabled = true; sendBtn.style.display = 'none'; stopBtn.style.display = 'inline-block';
    _turnoInCorso = true; window._bsiTurnoInCorso = true; _rispostaAnnunciata = false;
    statoNucleo('pensa');
    abortFlag.stop = false;
    var abortCtrl = (typeof AbortController === 'function') ? new AbortController() : null;

    // Due parti: la prima e' identica ad ogni richiesta e va in cache, la
    // seconda cambia (memoria, contesto della domanda) e resta fuori.
    // La materia attiva (chimica, fisica, matematica) sta nella parte che
    // cambia: cambiare materia non deve invalidare la cache della prima.
    /* (v275) la lingua attiva del selettore entra nel blocco VOLATILE, così il
       blocco stabile (sys[0]) resta in cache quando l'utente cambia lingua */
    function linguaAttivaPrompt() {
      try {
        var L = (window.BSILingue && BSILingue.corrente) ? BSILingue.corrente() : 'it';
        if (L === 'it') return 'LINGUA ATTIVA: l\'utente ha scelto l\'italiano. Rispondi in italiano.\n\n';
        var nomi = { en: 'inglese (English)', es: 'spagnolo (español)', fr: 'francese (français)', de: 'tedesco (Deutsch)', pt: 'portoghese (português)', nl: 'olandese (Nederlands)', pl: 'polacco (polski)', ro: 'rumeno (română)', el: 'greco (ελληνικά)', ru: 'russo (русский)', zh: 'cinese (中文)', ja: 'giapponese (日本語)', ar: 'arabo (العربية)' };
        var nome = nomi[L] || L;
        return 'LINGUA ATTIVA: l\'utente ha scelto ' + nome + ' nel selettore dell\'app. Rispondi SEMPRE in ' + nome + ', comprese le brevi conferme vocali, con la terminologia scientifica corretta di quella lingua; lascia invariate le sigle riconosciute (DNA, NMR, ATP) e le formule chimiche.\n\n';
      } catch (e) { return ''; }
    }
    var sys = [BASE_SYSTEM + (nucleoAttivo() ? PROMPT_NUCLEO : ''),
               linguaAttivaPrompt() +
               (window._bsiMateriaSpectra ? window._bsiMateriaSpectra().prompt : '') +
               (window._bsiContestoSchermo ? window._bsiContestoSchermo() : '') + (window._bsiMente ? window._bsiMente(text) : '') + memoryPrompt() + buildGrounding(text)];
    // 12 messaggi erano pochi: in una conversazione tecnica il contesto si perdeva
    // a meta' discorso. Opus 5 ha 1M di finestra, 40 turni non sono un problema.
    var history = t.messages.slice(-40).map(function(m){ return { role: m.role, content: m.content }; });
    // I file completi vengono allegati solo all'ultimo messaggio: rimandare le
    // immagini ad ogni turno moltiplicherebbe i costi senza aggiungere nulla.
    if(allegatiInvio.length && history.length) history[history.length - 1].files = allegatiInvio;

    stopBtn.onclick = function(){ abortFlag.stop = true; if(abortCtrl) abortCtrl.abort(); };

    try{
      var acc = '';
      var thinkNode = null, thinkAcc = '', toolLog = [], _budgetDetto = false;
      await runAgentTurn(provId, apiKey, history, sys, {
        onToken: function(tok, full){
          if(abortFlag.stop) return;
          if(!acc) statoNucleo('scrive');
          acc = full;
          liveBody.innerHTML = mdToHtml(acc);
          box.scrollTop = box.scrollHeight;
        },
        onThinking: function(chunk){
          statoNucleo('pensa');
          if(abortFlag.stop || !chunk) return;
          // Pannello del ragionamento: compare al primo token di pensiero e si
          // riempie in diretta. Senza, con un modello che ragiona l'utente vede
          // solo una lunga pausa e sembra che Spectra sia bloccato.
          if(!thinkNode){
            thinkNode = el('div', { class: 'bsi-think' });
            thinkNode.innerHTML =
              '<div class="bsi-think-h"><span class="bsi-think-dot"></span>' +
              '<span class="bsi-think-t">Sto ragionando…</span>' +
              '<button class="bsi-think-x" type="button">mostra</button></div>' +
              '<div class="bsi-think-b"></div>';
            var body = thinkNode.querySelector('.bsi-think-b');
            var tog = thinkNode.querySelector('.bsi-think-x');
            tog.onclick = function(){
              var open = thinkNode.classList.toggle('open');
              tog.textContent = open ? 'nascondi' : 'mostra';
              if(open) body.scrollTop = body.scrollHeight;
            };
            box.insertBefore(thinkNode, liveNode);
          }
          thinkAcc += chunk;
          var b = thinkNode.querySelector('.bsi-think-b');
          b.textContent = thinkAcc;
          b.scrollTop = b.scrollHeight;
          box.scrollTop = box.scrollHeight;
        },
        onToolUse: function(label){
          if(abortFlag.stop) return;
          statoNucleo('strumenti', label.replace(/^[^\w\sàèéìòù]+\s*/, '').slice(0, 46));
          toolLog.push(label);
          var note = el('div', { class: 'bsi-msg tool-note' }, escapeHtml(label));
          box.insertBefore(note, liveNode);
          box.scrollTop = box.scrollHeight;
        },
        // Le tre note qui sotto raccontano cosa sta facendo Spectra quando
        // non sta scrivendo: senza, l'utente vede solo una pausa e pensa
        // che si sia bloccato.
        onAttesa: function(ms, nome, stato){
          if(abortFlag.stop) return;
          // Il motivo cambia la diagnosi: dire "limite al minuto" davanti a
          // un 503 manderebbe l'utente a cercare un problema che non ha.
          var perche = (stato && stato !== 429)
            ? ' è sovraccarico (' + stato + '): aspetto '
            : ' ha raggiunto il limite al minuto: aspetto ';
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '⏳ ' + escapeHtml(nome) + perche +
            (ms / 1000).toFixed(1).replace('.0', '') + 's e riprovo'), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        // Il modello scelto non era utilizzabile e ne e' stato preso un altro.
        // Va detto: l'utente ha diritto di sapere con cosa gli si sta
        // rispondendo, e se il fornitore ha suggerito lui il sostituto la
        // cosa e' ancora piu' interessante di un errore.
        // Il turno e' ripartito senza strumenti perche' il fornitore aveva
        // rifiutato il formato: e' un cambio di comportamento, va detto.
        // Il fornitore ha detto qual e' il suo tetto: da ora Spectra ci sta
        // dentro da sola. Vale la pena dirlo, perche' spiega perche' da
        // adesso usera' meno strumenti per volta.
        onTetto: function(nome, tetto){
          if(abortFlag.stop) return;
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '📏 ' + escapeHtml(nome) + ' accetta ' + tetto + ' token per richiesta: ' +
            'me ne ricordo e da ora mando solo gli strumenti utili alla domanda. Riprovo.'), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        // Con il ragionamento al massimo il modello resta muto per minuti
        // prima di scrivere: senza questa nota sembra bloccato, e l'utente
        // ricarica la pagina proprio mentre la risposta sta per arrivare.
        onPensieroLungo: function(nome, secondi){
          if(abortFlag.stop) return;
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '🧠 ' + escapeHtml(nome) + ' sta ragionando sulla risposta: mentre pensa non ' +
            'manda niente, quindi lo schermo resta fermo. Aspetto fino a ' +
            Math.round(secondi / 60) + ' minuti prima di rinunciare.'), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        onSenzaStrumenti: function(nome){
          if(abortFlag.stop) return;
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '🔧 ' + escapeHtml(nome) + ' ha rifiutato il formato del turno: rifaccio la domanda ' +
            '<b>senza strumenti</b>, così almeno una risposta arriva. Calcoli e ricerche di questo ' +
            'giro non saranno verificati con i risolutori.'), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        onModello: function(vecchio, nuovo, nome, suggerito, motivo){
          if(abortFlag.stop) return;
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '🔁 ' + escapeHtml(nome) + ': <b>' + escapeHtml(String(vecchio || '?')) +
            (motivo === 'sovraccarico' ? '</b> è sovraccarico in questo momento' : '</b> non è più utilizzabile') +
            (suggerito ? ', e il fornitore indica <b>' : ', passo a <b>') +
            escapeHtml(nuovo) + '</b>. Riprovo.'), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        onRiserva: function(da, a, motivo){
          if(abortFlag.stop) return;
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '🔄 ' + escapeHtml(da) + (motivo === 'irraggiungibile'
              ? ' non risponde: continuo su '
              : motivo === 'sovraccarico'
                ? ' è sovraccarico: continuo su '
                : /^attesa:/.test(motivo || '')
                  ? ' chiedeva ' + motivo.slice(7) + 's di attesa: continuo subito su '
                  : ' ha esaurito la quota: continuo su ') +
            escapeHtml(a)), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        onBudget: function(ad){
          if(abortFlag.stop || _budgetDetto) return;
          _budgetDetto = true;    // una volta per turno, non ad ogni giro
          box.insertBefore(el('div', { class: 'bsi-msg tool-note' },
            '📐 Questo modello accetta richieste piccole: uso i ' + ad.tools.length +
            ' strumenti più adatti alla domanda invece di tutti e ' + TOOLS.length), liveNode);
          box.scrollTop = box.scrollHeight;
        },
        onDone: function(full){}
      }, abortCtrl ? abortCtrl.signal : undefined);
      var d2 = loadThreads(); var t2 = getActiveThread(d2);
      var msg2 = { role: 'assistant', content: acc || '(nessuna risposta)' };
      // conservo il ragionamento accanto alla risposta: resta consultabile dopo
      if(thinkAcc) msg2.thinking = thinkAcc.slice(0, 4000);
      if(toolLog.length) msg2.tools = toolLog.slice(0, 20);
      t2.messages.push(msg2);
      saveThreads(d2);
      renderMessages();
      // la console di Spectra legge a voce la risposta finale
      try{ _rispostaAnnunciata = true; document.dispatchEvent(new CustomEvent('bsi-spectra-risposta', { detail: { testo: acc || '' } })); }catch(e){}
      /* (v246) «🔊 Leggi automaticamente»: la risposta appena arrivata si legge con la voce robotica, col suo pulsante acceso.
         Non se la console Spectra Live e' aperta: lei ha gia' la sua voce */
      if(autoSpeakEnabled && acc && !abortFlag.stop){
        var jvA = document.getElementById('bsiJV');
        if(!(jvA && jvA.classList.contains('aperto'))) setTimeout(function(){
          var bts = document.querySelectorAll('#bsi-hub-msgs .spectra-speak-btn');
          speakRobotic(acc, { pulsante: bts.length ? bts[bts.length - 1] : null });
        }, 300);
      }
      refreshThreadSel();
    }catch(err){
      var wasStopped = abortFlag.stop || (err && err.name === 'AbortError');
      liveNode.className = wasStopped ? 'bsi-msg assistant' : 'bsi-msg system-note';
      if(!wasStopped){
        liveNode.innerHTML = '';
        liveNode.textContent = '⚠ ' + (err && err.message ? err.message : 'Errore di rete');
      } else if(!acc){
        /* Interrotto PRIMA che arrivasse una sola parola: la bolla restava
           con i puntini di attesa per sempre, e l'utente vedeva Spectra
           "che sta ancora pensando" dopo aver premuto Stop. Se qualcosa era
           gia' arrivato (acc) lo si tiene: e' testo suo, non va buttato. */
        liveBody.innerHTML = '';
        liveBody.textContent = '(interrotto)';
        liveBody.style.opacity = '0.6';
      }
      // Registriamo comunque un turno "assistant" nella cronologia salvata
      // (anche se l'utente ha premuto Stop): senza, il prossimo invio si
      // troverebbe due 'user' consecutivi, il che alcuni provider (Claude)
      // rifiutano con un errore ad ogni turno successivo finché non si
      // apre una chat nuova.
      try{
        var d3 = loadThreads(); var t3 = getActiveThread(d3);
        var savedContent = wasStopped ? (acc || '(interrotto)') : ('⚠ (errore, riprova) ' + (err && err.message ? err.message : 'Errore di rete'));
        t3.messages.push({ role: 'assistant', content: savedContent });
        saveThreads(d3);
        refreshThreadSel();
      }catch(e2){}
    } finally {
      _turnoInCorso = false; window._bsiTurnoInCorso = false;
      // un turno finito male deve comunque sbloccare chi aspettava la risposta
      if(!_rispostaAnnunciata){ try{ document.dispatchEvent(new CustomEvent('bsi-spectra-risposta', { detail: { testo: '', errore: true } })); }catch(e){} }
      sendBtn.disabled = false; sendBtn.style.display = 'inline-block'; stopBtn.style.display = 'none';
      statoNucleo('riposo');
      // Il turno puo' aver cambiato cio' che si sa sui fornitori — sia in
      // male (un fetch fallito) sia in bene (uno che ha ripreso a
      // rispondere): il menu' e l'avviso si riallineano ad ogni turno.
      try{ aggiornaSegnaliKo(); }catch(e3){}
    }
  }
  sendBtn.onclick = send;
  document.getElementById('bsi-hub-input').addEventListener('keydown', function(e){
    if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); send(); }
  });

  renderMessages();
  window._bsiHubChatInternal = { renderMessages: renderMessages, refreshThreadSel: refreshThreadSel, send: send, refreshKeyBox: refreshKeyBox };
}

/* ========================= TAB: ESAME ORALE ========================= */
var EXAM_SUBJECTS = ['Chimica organica', 'Biochimica', 'Chimica fisica', 'Spettroscopia', 'Farmacologia', 'Chimica generale/inorganica'];

function buildExamPane(){
  var pane = document.getElementById('bsi-pane-exam');
  pane.innerHTML =
    '<div id="bsi-hub-topbar2">' +
      '<select id="bsi-exam-subj">' + EXAM_SUBJECTS.map(function(s){ return '<option>' + s + '</option>'; }).join('') + '</select>' +
      '<input id="bsi-exam-topics" placeholder="Argomenti specifici (opzionale): es. glicolisi, ciclo di Krebs…" style="flex:1;min-width:0;padding:7px 10px;background:#0d1b2e;border:1px solid #1a3550;border-radius:8px;color:#e8f4ff;font-size:.82rem">' +
      '<button class="bsi-hub-btn primary" id="bsi-exam-start">Inizia esame</button>' +
    '</div>' +
    '<div id="bsi-exam-msgs" style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px"></div>' +
    '<div id="bsi-exam-inputrow" style="display:none" class="bsi-hub-note"></div>';

  var msgsBox = document.getElementById('bsi-exam-msgs');
  var examState = { active: false, history: [] };

  function examSystem(subject, topics){
    return "Sei un professore universitario italiano d'esame orale di " + subject + ". " +
      (topics ? ('Concentrati su questi argomenti: ' + topics + '. ') : '') +
      "Fai UNA domanda alla volta, di livello universitario, precisa e specifica (mai generica tipo 'parlami di...'). " +
      "Aspetta la risposta dello studente. Poi valuta con onestà se è corretta, parzialmente corretta o sbagliata, " +
      "correggi con precisione scientifica gli eventuali errori, e SOLO DOPO fai una domanda di approfondimento " +
      "collegata oppure passa a un nuovo argomento. Sii esigente ma corretto, come un vero esaminatore. " +
      "Rispondi sempre in italiano. Non spezzare mai la domanda in più messaggi.";
  }

  function addExamMsg(role, text){
    var node = el('div', { class: 'bsi-msg ' + role });
    if(role === 'assistant'){
      node.appendChild(el('div', { class: 'bsi-msg-ava' }, spectraIcon(16)));
      var body = el('div', { class: 'bsi-msg-body' }, mdToHtml(text));
      node.appendChild(body);
      node._body = body;
    } else {
      node.textContent = text;
    }
    msgsBox.appendChild(node); msgsBox.scrollTop = msgsBox.scrollHeight;
    return node;
  }

  document.getElementById('bsi-exam-start').onclick = async function(){
    var examProvId = document.getElementById('bsi-hub-provsel') ? document.getElementById('bsi-hub-provsel').value : getSavedProvider();
    var apiKey = chiaveDaUsare(examProvId);
    if(!apiKey){ selectTab('chat'); return; }
    var subject = document.getElementById('bsi-exam-subj').value;
    var topics = document.getElementById('bsi-exam-topics').value.trim();
    msgsBox.innerHTML = '';
    examState = { active: true, history: [], system: examSystem(subject, topics) };
    var inputRow = document.getElementById('bsi-exam-inputrow');
    inputRow.style.display = 'none';
    buildExamInputRow();
    addExamMsg('system-note', '📋 Esame iniziato — ' + subject + (topics ? (' · ' + topics) : ''));
    await examTurn('Inizia l\'esame con la prima domanda.');
  };

  function buildExamInputRow(){
    var wrap = document.getElementById('bsi-exam-inputrow');
    wrap.className = '';
    wrap.style.cssText = 'display:flex;gap:8px;padding:10px 12px;border-top:1px solid #14283c;background:#071120;';
    wrap.innerHTML = '<textarea id="bsi-exam-answer" rows="1" placeholder="Scrivi (o detta) la tua risposta…" style="flex:1;resize:none;padding:10px;background:#0d1b2e;border:1px solid #1a3550;border-radius:10px;color:#e8f4ff;font-size:.9rem"></textarea>';
    wrap.appendChild(makeMicButton(function(text){
      var a = document.getElementById('bsi-exam-answer'); a.value = (a.value ? a.value + ' ' : '') + text;
    }, 'bsi-exam-answer'));
    var send = el('button', { class: 'bsi-hub-btn primary' }, 'Rispondi →');
    send.onclick = function(){
      var a = document.getElementById('bsi-exam-answer');
      var v = a.value.trim(); if(!v) return;
      a.value = '';
      examTurn(v);
    };
    wrap.appendChild(send);
  }

  async function examTurn(userText){
    var provId = document.getElementById('bsi-hub-provsel') ? document.getElementById('bsi-hub-provsel').value : getSavedProvider();
    var apiKey = chiaveDaUsare(provId);
    if(userText !== "Inizia l'esame con la prima domanda.") { addExamMsg('user', userText); }
    examState.history.push({ role: 'user', content: userText });
    var live = addExamMsg('assistant', '…');
    try{
      var acc = '';
      await streamChat(provId, apiKey, examState.history.slice(-16), examState.system, {
        onToken: function(tok, full){ acc = full; live._body.innerHTML = mdToHtml(acc); msgsBox.scrollTop = msgsBox.scrollHeight; },
        onDone: function(){}
      });
      examState.history.push({ role: 'assistant', content: acc });
    }catch(err){
      live.className = 'bsi-msg system-note';
      live.textContent = '⚠ ' + (err && err.message ? err.message : 'Errore di rete');
      // Manteniamo l'alternanza user/assistant nella history anche in caso di
      // errore, altrimenti il prossimo turno avrebbe due 'user' consecutivi
      // e Claude rifiuterebbe la richiesta ad ogni tentativo successivo.
      examState.history.push({ role: 'assistant', content: '⚠ (errore, riprova) ' + (err && err.message ? err.message : 'Errore di rete') });
    }
  }
}

/* ========================= TAB: RIPASSA OGGI ========================= */
function buildSrsPane(){
  var pane = document.getElementById('bsi-pane-srs');
  pane.innerHTML = '<div class="bsi-srs-wrap" id="bsi-srs-wrap"></div>';
}

function refreshSrsPane(){
  var wrap = document.getElementById('bsi-srs-wrap');
  var seeded = srsSeedFromQuiz();
  var due = srsDueCards();
  STATE.srsQueue = due; STATE.srsIdx = 0;
  renderSrsCard(wrap);
}

function renderSrsCard(wrap){
  var due = STATE.srsQueue;
  if(!due.length){
    wrap.innerHTML =
      '<div class="bsi-srs-count">0</div>' +
      '<div style="color:#9fb8d0;margin-top:6px">Nessuna carta da ripassare oggi 🎉</div>' +
      '<div class="bsi-hub-note" style="margin-top:10px">Le carte si creano da sole quando sbagli una domanda nell\'Accademia, o premendo "📌 Ripassa" su una risposta della Chat. Ogni carta torna quando serve davvero (algoritmo SM-2), non a caso.</div>';
    return;
  }
  if(STATE.srsIdx >= due.length){
    wrap.innerHTML = '<div class="bsi-srs-count">✓</div><div style="color:#9fb8d0;margin-top:6px">Ripasso di oggi completato — ' + due.length + ' carte riviste.</div>';
    return;
  }
  var card = due[STATE.srsIdx];
  wrap.innerHTML =
    '<div style="color:#5a7a94;font-size:.8rem">Carta ' + (STATE.srsIdx + 1) + ' di ' + due.length + ' · ' + escapeHtml(card.tag || '') + '</div>' +
    '<div class="bsi-srs-card">' +
      '<div style="color:#e8f4ff;font-weight:700;margin-bottom:10px">' + escapeHtml(card.front) + '</div>' +
      '<div id="bsi-srs-answer" style="display:none;color:#9fb8d0;border-top:1px solid #1a3550;padding-top:10px;margin-top:10px">' + mdToHtml(card.back || '(nessuna risposta salvata — prova a ricordarla e poi verifica altrove)') + '</div>' +
      '<button class="bsi-hub-btn ghost" id="bsi-srs-reveal" style="margin-top:12px;width:100%">Mostra risposta</button>' +
    '</div>' +
    '<div class="bsi-srs-grades" id="bsi-srs-grades" style="display:none">' +
      '<button style="background:#3a1e1e;color:#ff9d9d" data-q="0">Di nuovo</button>' +
      '<button style="background:#3a2e1e;color:#ffd28a" data-q="3">Difficile</button>' +
      '<button style="background:#163a2a;color:#5eead4" data-q="4">Buono</button>' +
      '<button style="background:#0f2a3a;color:#7fd4ff" data-q="5">Facile</button>' +
    '</div>';
  document.getElementById('bsi-srs-reveal').onclick = function(){
    document.getElementById('bsi-srs-answer').style.display = 'block';
    document.getElementById('bsi-srs-grades').style.display = 'flex';
    this.style.display = 'none';
  };
  wrap.querySelectorAll('#bsi-srs-grades button').forEach(function(b){
    b.onclick = function(){
      var s = srsLoad();
      var c = s.cards[card.id];
      if(c){ sm2Grade(c, +b.getAttribute('data-q')); srsSave(s); }
      STATE.srsIdx++;
      renderSrsCard(wrap);
    };
  });
}

/* ========================= TAB: GENERA GUIDA ========================= */
var GUIDE_TOPICS = [
  'Glicolisi', 'Ciclo di Krebs', 'Fosforilazione ossidativa', 'β-ossidazione degli acidi grassi',
  'Gluconeogenesi', 'Meccanismi SN1/SN2', 'Sostituzione elettrofila aromatica', 'Reazioni pericicliche',
  'Retrosintesi — gruppi funzionali', 'Spettroscopia NMR — regole base', 'Spettrometria di massa — frammentazione',
  'Termodinamica chimica', 'Cinetica chimica', 'Orbitali molecolari', 'Farmacocinetica di base'
];

function buildGuidePane(){
  var pane = document.getElementById('bsi-pane-guide');
  pane.innerHTML =
    '<div class="bsi-guide-wrap">' +
      '<div style="color:#e8f4ff;font-weight:700;margin-bottom:6px">Scegli gli argomenti (o scrivi i tuoi)</div>' +
      '<div id="bsi-guide-chips">' + GUIDE_TOPICS.map(function(t){ return '<span class="bsi-topic-chip" data-t="' + escapeHtml(t) + '">' + escapeHtml(t) + '</span>'; }).join('') + '</div>' +
      '<input id="bsi-guide-custom" placeholder="Aggiungi un argomento personalizzato e premi Invio" style="width:100%;box-sizing:border-box;margin-top:10px;padding:9px 10px;background:#0d1b2e;border:1px solid #1a3550;border-radius:8px;color:#e8f4ff;font-size:.85rem">' +
      '<div style="display:flex;gap:8px;margin-top:14px;align-items:center">' +
        '<button class="bsi-hub-btn primary" id="bsi-guide-gen">📘 Genera guida</button>' +
        '<span class="bsi-hub-note" id="bsi-guide-status" style="margin:0"></span>' +
      '</div>' +
      '<div class="bsi-guide-log" id="bsi-guide-log" style="display:none"></div>' +
    '</div>';

  var selected = [];
  pane.querySelectorAll('.bsi-topic-chip').forEach(function(chip){
    chip.onclick = function(){
      var t = chip.getAttribute('data-t');
      var i = selected.indexOf(t);
      if(i > -1){ selected.splice(i,1); chip.classList.remove('on'); }
      else { selected.push(t); chip.classList.add('on'); }
    };
  });
  document.getElementById('bsi-guide-custom').addEventListener('keydown', function(e){
    if(e.key === 'Enter' && this.value.trim()){
      var t = this.value.trim();
      selected.push(t);
      var chip = el('span', { class: 'bsi-topic-chip on', 'data-t': t }, escapeHtml(t));
      document.getElementById('bsi-guide-chips').appendChild(chip);
      this.value = '';
    }
  });

  document.getElementById('bsi-guide-gen').onclick = async function(){
    var provId = document.getElementById('bsi-hub-provsel') ? document.getElementById('bsi-hub-provsel').value : getSavedProvider();
    var apiKey = chiaveDaUsare(provId);
    if(!apiKey){ selectTab('chat'); return; }
    if(!selected.length){ document.getElementById('bsi-guide-status').textContent = 'Scegli almeno un argomento.'; return; }
    var log = document.getElementById('bsi-guide-log'); log.style.display = 'block'; log.textContent = '';
    var statusEl = document.getElementById('bsi-guide-status');
    var btn = this; btn.disabled = true;
    var sections = [];
    for(var i = 0; i < selected.length; i++){
      var topic = selected[i];
      statusEl.textContent = 'Genero: ' + topic + ' (' + (i+1) + '/' + selected.length + ')…';
      log.textContent += '→ ' + topic + '\n';
      var sys = BASE_SYSTEM + ' Scrivi una scheda di studio sintetica (180-250 parole) sull\'argomento richiesto, ' +
        'in stile guida universitaria per esame orale: definizione, punti chiave, un esempio concreto se pertinente. ' +
        'Usa markdown semplice (titoletti con **, elenchi puntati con -).';
      try{
        var text = '';
        await streamChat(provId, apiKey, [{ role: 'user', content: 'Argomento: ' + topic }], sys, {
          onToken: function(tok, full){ text = full; },
          onDone: function(){}
        });
        sections.push({ title: topic, html: mdToHtml(text) });
      }catch(err){
        sections.push({ title: topic, html: '<p class="bsi-md-p">⚠ Non generato: ' + escapeHtml(err.message || 'errore') + '</p>' });
        log.textContent += '  ⚠ errore su questo argomento\n';
      }
    }
    statusEl.textContent = 'Pronta.';
    btn.disabled = false;
    downloadGuide(sections);
  };
}

function downloadGuide(sections){
  var body = sections.map(function(s){
    return '<div class="sec"><h2>' + escapeHtml(s.title) + '</h2>' + s.html + '</div>';
  }).join('\n');
  var html = '<!doctype html><html lang="it"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Guida BioSpecInfo — ' + new Date().toLocaleDateString('it-IT') + '</title>' +
    '<style>*{box-sizing:border-box}body{margin:0;background:#0a1b2e;color:#e9eef6;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;padding:24px;max-width:760px;margin:0 auto}' +
    'h1{color:#00c9b7}h2{color:#5eead4;border-bottom:1px solid #1a3050;padding-bottom:6px;margin-top:34px}' +
    '.sec{margin-bottom:10px}b{color:#e8f4ff}ul{padding-left:20px}code{background:#0d1b2e;border:1px solid #1a3050;border-radius:4px;padding:1px 5px}' +
    '@media print{body{background:#fff;color:#111}h2{color:#0a5a4a}}</style></head><body>' +
    '<h1>📘 Guida di studio — BioSpecInfo</h1>' +
    '<div style="color:#5a7a94;font-size:.85rem">Generata il ' + new Date().toLocaleDateString('it-IT') + ' · contenuti creati con AI, da verificare sulle fonti primarie prima dell\'esame.</div>' +
    body + '</body></html>';
  var blob = new Blob([html], { type: 'text/html' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'guida_biospecinfo_' + Date.now() + '.html';
  document.body.appendChild(a); a.click(); a.remove();
  window.open(url, '_blank');
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
}

/* ---------------------------------------------------------------------
   8. Compatibilità: la vecchia sezione "sai" (AI Chat semplice) e le
      vecchie funzioni globali diventano un lancio del nuovo hub, così
      non restano due implementazioni diverse in giro.
--------------------------------------------------------------------- */
window.saveAIKey = function(){
  var inp = document.getElementById('aiKeyInput');
  if(inp && inp.value.trim()) setSavedKey(inp.value.trim());
  window.bsiOpenAIHub('chat');
};
window.clearAIKey = function(){ clearSavedKey(); };
window.setAIProvider = function(p){ setSavedProvider(p); };
window.aiSuggest = function(node){ window.bsiOpenAIHub('chat'); };
window.sendAI = function(){ window.bsiOpenAIHub('chat'); };

console.log('BioSpecInfo — Spectra v2 caricato (copilota agentico, chat multi-provider, esame orale, ripasso SM-2, generatore guide) ✔');
})();
