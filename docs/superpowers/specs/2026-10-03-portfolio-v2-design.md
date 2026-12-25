# Portfolio v2 — Design spec

- **Data:** 2026-10-03
- **Autore:** Emanuele Del Monte (con Claude Code)
- **Stato:** in revisione
- **Branch:** `v2` (repo `xdelmo/Portfolio-minimal`)

## 1. Obiettivo

Sostituire il sito attuale (Gatsby + `gatsby-theme-portfolio-minimal`) con un portfolio nuovo, curato e interattivo, il cui scopo è **trovare il prossimo lavoro**: il contratto con IPS S.p.A. scade a marzo 2027 e la ricerca parte a gennaio 2027.

**Pubblico:** recruiter e tech lead, in Italia e per ruoli full remote anche all'estero.

**Criterio di successo:** chi arriva (da LinkedIn, Google o un agente AI) capisce in meno di 30 secondi chi è Emanuele, il suo livello (Frontend Engineer, Angular/Signals, contesto enterprise), vede ApexFlow come progetto di punta e sa come contattarlo.

**Scadenza:** online nella **prima metà di dicembre 2026**, con margine prima di gennaio.

## 2. Vincoli e decisioni

| Tema | Decisione |
|---|---|
| Framework | Ultima versione stabile di Angular (da verificare allo scaffolding), standalone, zoneless, Signals, `@angular/ssr` in modalità di output statica (prerender) |
| Stili | **SCSS** (non CSS) per stili globali e di componente; i token restano variabili CSS custom (servono a runtime per il tema), SCSS si usa per partial, mixin e breakpoint |
| Qualità del codice | **ESLint in strict mode** su tutto il progetto: `angular-eslint` + `typescript-eslint` con le configurazioni `strictTypeChecked` e `stylisticTypeChecked`, regole template e accessibilità di Angular; `npm run lint` senza errori né warning è un criterio di accettazione e gira in CI |
| Hosting | Netlify, dominio `www.emanueledelmonte.it` |
| Repo | Stesso repo, branch `v2`; il sito Gatsby resta online fino al merge su `master` |
| Lingue | IT + EN, rilevamento dalla lingua del browser + selettore manuale |
| Tema | Light + dark, rilevamento dal sistema operativo + toggle manuale |
| Direzione visiva | "Pixel field": base pulita, campo di pixel pastello interattivo nell'hero |
| Riferimenti | matteovincenti.com (etichette monospace, oggetto 3D trascinabile, numeri grandi), marimba.design (fondo morbido, colonne di griglia, pastelli), craft.wild.as (campo di pixel, titolo maiuscolo stretto); dal 2026-11-07 anche sebg.ch, macmillan.studio e andreas.vision (nuvola di pixel con la radura attorno al titolo, che deriva col vento; spec `2026-11-07-hero-cloud-design.md`) |
| 3D | Moai voxel (mascotte, richiamo al 🗿 del sito attuale) in Three.js, **nella v1** |
| Località | "Latina, IT / Remote" |
| CV | **Non pubblicato** (contiene dati sensibili). Nessuna menzione nel sito (tolta su richiesta il 2026-10-04) |

## 3. Struttura e contenuti

URL: `/it/…` e `/en/…`. Home a scorrimento + una pagina per ogni case study.

| # | Sezione | Contenuto | Effetto |
|---|---|---|---|
| 01 | Hero | "Frontend, engineered." · ruolo, stack, Latina/Remote · badge "Disponibile da marzo 2027" · CTA "Work" e contatti | Pixel field |
| 02 | About | Come ragiona (tono alla Matteo Vincenti), numeri grandi, blocco "At a glance" | Moai voxel |
| 03 | Selected work | Card grandi dei progetti principali | Reveal, pixelate on hover, View Transition verso il case study |
| 04 | Side quests | Griglia piccola dei progetti personali "nerd" | Reveal |
| 05 | Experience | Timeline: IPS S.p.A. (tirocinio → Frontend Specialist), Flexie (lavoro professionale), Laurea in Ingegneria Informatica 2026 (Università Mercatorum), certificazioni (Flutter, Agile) | Linea che si disegna allo scroll |
| 06 | Stack | Angular, Signals, RxJS, TypeScript, PrimeNG, Tailwind, Spring Boot… | Icone in pixel art |
| 07 | Contact | Email, LinkedIn, GitHub | — |

### 3.1 Progetti principali (card + case study)

| Progetto | Repo | Note |
|---|---|---|
| **ApexFlow** (in evidenza) | `dashboard-tesi`, `backend-tesi` | Angular 19 + Signals + RxJS + PrimeNG; Spring Boot 3 / Java 21 + PostgreSQL. Demo su Vercel |
| **Ice Friends Breaker** | `ice-friends-breaker` | Next.js 16, Supabase, PWA + Capacitor. Demo su Vercel |
| **MCP Server** | `mcp-server` | Server e client Model Context Protocol in Python |
| **Telegram bots** (una card) | `auto-scadenze-bot`, `hoenn-binder`, `presenz-lazy-bot` | Automazioni personali |

Le repo private verranno rese pubbliche dall'utente **dopo** una scansione dei segreti (vedi Fase 0).

Struttura di un case study: problema → architettura → scelte tecniche (es. Signals vs RxJS, `TablePaginationState`, perché Spring Boot) → risultato → link a demo e repo. I post LinkedIn esistenti sono la bozza dei testi.

### 3.2 Side quests

PokèVerba (`pokeverba-site`, WordPress + React), oggetti CAD parametrici stampati in 3D (`volkswagen-up-door-storage-box`), la mod `risacca-mod` per The Binding of Isaac.

### 3.3 Esclusi

- `web-crawler-fansales` (aggira protezioni anti-bot: messaggio sbagliato per un recruiter).
- Esercizi di Scrimba, FreeCodeCamp e Frontend Mentor, vecchi progetti React.

## 4. Identità visiva

### 4.1 Palette

Base: la palette del sito attuale (`theme.css`) + pochi accenti pastello usati **solo** in pixel e illustrazioni, mai in testo o bottoni.

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#e5e5e5` | `#121212` |
| `--surface` | `#f2f2f2` | `#1c1c1c` |
| `--surface-2` | — | `#252525` |
| `--fg` | `#1d1d1c` | `rgba(255,255,255,.87)` |
| `--fg-muted` | `#555555` | `#aaaaaa` |
| `--accent` (bottoni, pixel) | `#0066d4` | `#0066d4` |
| `--link` (testo d'accento) | `#005fc5` | `#4d9bf0` |
| Pixel | `#0066d4`, `#7fb2ec`, `#b9d5f5`, `#c9b8f5`, `#dccff8`, `#ffc9a8` | `#0066d4`, `#2f86ea`, `#6aa9f2`, `#9d8cf0`, `#c2b4f5`, `#f0a982` |

Contrasti verificati (WCAG AA ≥ 4.5:1): `--link` light 4.8:1, dark 6.5:1; testo bianco su `--accent` 5.4:1; `--fg-muted` light 5.9:1, dark 8.1:1.

**Niente verde:** il verde non fa parte della palette (pixel, fasce, moai, immagini OG). I colori nuovi si scelgono tra grigi, la famiglia del blu `--accent`, lavanda e pesca.

**Fasce di sezione** (piano 7): About e Contatti hanno uno sfondo a tutta larghezza che ridefinisce i token di testo al loro interno.

| Token | Light | Dark |
|---|---|---|
| `--band-pastel-bg` / `-fg` / `-muted` / `-link` (About) | `#b9d5f5` / `#1d1d1c` / `#2f4560` / `#0b4f96` | `#14243b` / `#e8f0fa` / `#a9bdd6` / `#9ccaff` |
| `--band-ink-bg` / `-fg` / `-muted` / `-link` (Contatti) | `#1d1d1c` / `#f2f2f2` / `#b8b8b2` / `#9ccaff` | `#0b1f3d` / `#eef4fc` / `#a9bdd6` / `#9ccaff` |
| `--intro-bg` / `--intro-fg` (pannello d'apertura, opaco) | `#1d1d1c` / `#e5e5e5` | `#e0e0e0` / `#121212` |

Contrasto minimo nelle fasce 5.4:1 (link su azzurro).

### 4.2 Tipografia e stile

- Sans pulito per i testi, monospace per etichette e metadati (stile "FIG. 01", "MV / 01"), titoli in maiuscolo stretto ("FRONTEND, ENGINEERED.").
- Font self-hosted in WOFF2 con preload. La scelta precisa dei font va fatta in Fase 1 con la skill `frontend-design`.
- Griglia leggera di sfondo, layout fluido con `clamp()`.

### 4.3 Moai voxel

- Colorazione "pietra neutra + accenti pastello": corpo nei grigi del tema, pukao (cappello) pesca, occhi `--accent`, qualche pixel di muschio in grigio pietra chiaro (niente verde).
- Modello rifinito (più dettaglio del prototipo del brainstorming), definito come griglia di voxel in un file TypeScript (`voxel/moai.model.ts`): niente strumenti né formati esterni da caricare.

## 5. Architettura

```
src/app/
  core/theme/     tema light/dark (signal), persistenza, data-theme su <html>
  core/i18n/      lingua corrente, percorso equivalente nell'altra lingua
  core/seo/       title/meta/canonical/hreflang/JSON-LD per pagina
  content/        dati tipizzati per lingua: projects.it.ts / projects.en.ts, experience, about…
  motion/         direttiva [appMotion] (MotionHost) che carica GSAP in differita ed esegue gli effetti di motion/effects/ in gsap.matchMedia
  pixel-field/    componente WebGL (Canvas 2D dove manca)
  voxel/          componente Three.js caricato con @defer (on viewport)
  sections/       hero, about, work, side-quests, experience, stack, contact
  pages/          home, case-study
```

Regole:

- Ogni blocco ha una responsabilità sola e non conosce gli altri; le sezioni li compongono.
- I contenuti sono file TypeScript tipizzati: un'interfaccia comune obbliga IT ed EN ad avere gli stessi campi (errore di compilazione se ne manca uno).
- Three.js usato direttamente (non angular-three), per non dipendere dalla compatibilità di una libreria della community con l'ultima versione di Angular.

## 6. Lingua

- `@angular/localize`, traduzione a build time → due build statiche `/it/` e `/en/`. Testi brevi di UI con attributi `i18n` nei template; contenuti lunghi dai file `content/*.{it,en}.ts` scelti tramite `LOCALE_ID`.
- **Rilevamento:** regola Netlify **solo su `/`** con condizione `Language`: `it` → `/it/`, altro → `/en/` (302).
- **Scelta manuale:** il selettore porta al percorso equivalente nell'altra lingua e imposta il cookie `nf_lang`, che Netlify usa con precedenza sulla lingua del browser.
- `<html lang>` corretto per ogni build.

## 7. Tema

- Script inline nell'`<head>`, eseguito prima del primo rendering: legge `localStorage`, altrimenti `prefers-color-scheme`, e imposta `data-theme` su `<html>` (niente flash).
- Toggle ☀/☾: salva la scelta. Finché l'utente non sceglie, il sito segue i cambi del tema di sistema.
- Tutti i colori sono variabili CSS (§4.1). Pixel field e voxel leggono le stesse variabili e si aggiornano al cambio di tema.
- Toggle tema e selettore lingua sono `<button>`/link veri, usabili da tastiera, con `aria-label` localizzato.

## 8. SEO

- HTML completo prerenderizzato per ogni pagina e lingua.
- Per pagina: `title`, `description`, `canonical`, `hreflang` IT/EN + `x-default` → `/en/`. Il `title` dice la competenza, non solo il nome: home "Emanuele Del Monte — Angular Frontend Engineer" (`content.seo`), case study "Progetto: prime tre tecnologie — Emanuele Del Monte" (`caseStudyTitle`).
- `sitemap.xml` (con alternate per lingua) e `robots.txt` generati a build time.
- Dominio canonico unico `www.emanueledelmonte.it`: 301 dalla versione senza `www` e da `*.netlify.app`.
- JSON-LD:
  - `Person`: nome, `jobTitle`, `worksFor` IPS S.p.A., `alumniOf` Università Mercatorum, `address` Latina, `sameAs` LinkedIn e GitHub, `knowsAbout`, `knowsLanguage`, `description` (una frase citabile, `person.summary`, che apre anche `llms.txt`);
  - `ProfilePage` e `WebSite` sulla home;
  - `BreadcrumbList` e `SoftwareSourceCode` sui case study.
- Immagini Open Graph e Twitter in stile pixel, una per pagina e per lingua.
- HTML semantico: un solo `h1` per pagina, landmark, `alt` ovunque, link descrittivi.
- Fuori dal sito: Google Search Console + Bing Webmaster con invio della sitemap; link al sito da LinkedIn, dal README del profilo GitHub e dai README delle repo rese pubbliche.

## 9. Ottimizzazione per agenti e motori AI (GEO)

- Tutto il contenuto significativo è testo nell'HTML statico (pixel field e voxel sono decorativi, `aria-hidden`).
- `robots.txt` ammette esplicitamente GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended.
- Identità coerente tra sito, JSON-LD, LinkedIn e GitHub (stessi nome, ruolo, città, link). Il piano include l'allineamento del titolo LinkedIn e del README del profilo GitHub.
- In ogni pagina, all'inizio, frasi fattuali e autonome + blocco "At a glance" (ruolo, stack, esperienza, lingue, disponibilità).
- `/llms.txt`, `/llms-full.txt` e versione Markdown di ogni pagina (`/en/work/apexflow.md`), generati dagli stessi file di contenuto.
- Verifica (indicatore, non criterio di accettazione): qualche settimana dopo il lancio, interrogare ChatGPT, Perplexity e Claude con ricerca web attiva.

## 10. Movimento e 3D

### 10.1 Strumenti

- GSAP 3.15 + ScrollTrigger + SplitText, in un pacchetto caricato in differita (~47 KB gzip) tramite il token `MOTION_LOADER`. Lenis non è stato adottato: lo scroll resta quello nativo.
- View Transitions API tramite `withViewTransitions()` del router Angular (card → case study).
- La direttiva `[appMotion]` (`src/app/motion/motion-host.ts`) parte in `afterNextRender()` (mai sul server), esegue ogni effetto di `src/app/motion/effects/` in `gsap.matchMedia` dentro un `try/catch`, raccoglie le funzioni di pulizia che gli effetti restituiscono e fa `mm.revert()` alla distruzione. Condizioni: `motion` = `prefers-reduced-motion: no-preference`; `desktop` = `min-width: 1024px` e `hover: hover`.
- Per le animazioni legate allo scroll si usa `gsap.set(stato iniziale)` + `.to()`: in Firefox un `.from()` con `scrub` non viene ridisegnato dopo il refresh di ScrollTrigger.

### 10.2 Per sezione

Stato attuale (piani 3, 4 e 7; riferimenti: matteovincenti.com e marimba.design):

| Sezione | Desktop (≥ 1024 px con hover) | Mobile |
|---|---|---|
| Intro | una volta per sessione: pannello opaco, lettere del nome e una fila di pixel pastello, poi il pannello sale; riserva CSS a 3 s; mai con riduzione del movimento | assente (ritardava il primo paint: Lighthouse prestazioni 0.92) |
| Hero | pixel field "edm." con vignettatura ai bordi e pixel che scintillano a caso; dopo l'intro il titolo sale riga per riga; allo scroll il titolo si allarga e sale, il pixel field scende | pixel field e spostamento allo scroll |
| Titoli di sezione | salgono riga per riga con maschera (SplitText), poi tornano testo semplice | idem |
| Work | immagine che si inclina verso il cursore (max 7°), titolo che scorre di 12 px; View Transition | View Transition |
| Experience | sezione bloccata (pin): le voci si impilano come un mazzo di carte, la linea cresce con l'avanzamento | elenco semplice con comparsa dal basso |
| Stack | quattro sfere pastello (una per gruppo) che dal disordine si dispongono su un anello | idem |
| About | fascia azzurra a tutta larghezza; moai voxel che ruota, trascinabile | fascia; moai che ruota da solo |
| Contatti | fascia scura che da scheda arrotondata si allarga a tutta larghezza (mai oltre il bordo del testo); titolo gigante che sale riga per riga | idem |
| Pagina | barra di avanzamento della lettura in alto (3 px, `--accent`) | idem |

Non realizzati rispetto alla prima versione: pin e esplosione del moai, effetto "scramble", icone pixel art dello stack, Lenis.

### 10.3 Voxel tecnico

- Three.js `InstancedMesh` (una sola chiamata di disegno), luce emisferica + direzionale, nessuna ombra in tempo reale.
- Caricato con `@defer (on viewport)`; colori presi dalle variabili CSS.
- DPR limitato a 2 su desktop e a 1.5 su mobile.

### 10.4 Pixel field tecnico

- Canvas 2D, `requestAnimationFrame`, funzioni di calcolo pure (testabili).
- Fermo quando è fuori schermo (`IntersectionObserver`) o la scheda è nascosta (`visibilitychange`).
- Dimensioni riservate fin dall'inizio (CLS = 0).

## 11. Robustezza e accessibilità

- **Miglioramento progressivo:** il contenuto non dipende dagli effetti e funziona anche con JavaScript disattivato.
- **Isolamento degli errori:** ogni effetto parte in `try/catch`. Eccezioni, `webglcontextlost` o un pacchetto Three.js non scaricato portano all'immagine statica di riserva. Un `ErrorHandler` globale registra senza bloccare.
- **Lo scroll non viene mai bloccato.** Pin solo su desktop (`gsap.matchMedia()`); sul moai, su mobile, `touch-action: pan-y`.
- **iOS:** `svh`/`dvh` al posto di `100vh`, `ScrollTrigger.config({ ignoreMobileResize: true })`, `ScrollTrigger.refresh()` al cambio di orientamento.
- **`prefers-reduced-motion`:** GSAP non viene nemmeno caricato (`data-motion="off"`), niente intro, pin o spostamenti. Pixel field come immagine statica, moai come immagine statica pre-renderizzata. Stesso contenuto.
- **Layout fluido** 320–2560 px, nessuno scroll orizzontale.
- **Browser supportati:** ultime 2 versioni di Chrome, Edge, Firefox e Safari; iOS Safari 16+.
- **Accessibilità — conformità WCAG 2.2 livello AA su tutto il sito** (ogni pagina, entrambe le lingue, entrambi i temi, desktop e mobile). Requisito vincolante: nessuna funzionalità può essere rilasciata se viola un criterio A o AA. In particolare:
  - **1.4.3 / 1.4.11** contrasto testo ≥ 4.5:1 (≥ 3:1 per testo grande) e componenti/indicatori di focus ≥ 3:1, verificati in light e dark (§4.1);
  - **1.4.10 Reflow** a 320 px senza scroll orizzontale; **1.4.12 Text spacing** senza perdita di contenuto; **1.4.4** zoom al 200%;
  - **2.1.1 / 2.1.2** tutto usabile da tastiera, nessuna trappola (anche il moai: rotazione da tastiera o alternativa statica); **2.4.1** link "Vai al contenuto"; **2.4.3** ordine del focus logico;
  - **2.4.7 / 2.4.11 / 2.4.13** focus sempre visibile e mai coperto da header fissi o animazioni;
  - **2.2.2 Pausa, stop, nascondi**: le animazioni automatiche che durano più di 5 secondi (pixel field, moai) hanno un controllo per fermarle, oltre al rispetto di `prefers-reduced-motion`; **2.3.1** niente lampeggi;
  - **2.5.7 Dragging**: ogni azione di trascinamento ha un'alternativa senza trascinamento; **2.5.8 Target size** ≥ 24×24 px (obiettivo interno 48×48 per i controlli principali);
  - **1.1.1** testo alternativo per immagini significative, elementi decorativi `aria-hidden`; **1.3.1** landmark e titoli strutturati; **3.1.1 / 3.1.2** `lang` della pagina e delle parti in altra lingua; **4.1.2** nome, ruolo e valore di ogni controllo;
  - **3.2.3 / 3.2.4** navigazione e nomi coerenti tra le pagine e tra le lingue.

## 12. Obiettivi misurabili (criteri di accettazione)

- **Lighthouse mobile, ogni pagina, entrambe le lingue:** SEO 100 · Accessibilità 100 · Best Practices 100 · Performance ≥ 95.
- **JavaScript iniziale** < 150 KB gzip (Three.js e GSAP in pacchetti differiti).
- **Core Web Vitals:** CLS = 0, LCP sul titolo dell'hero.
- **axe:** 0 violazioni con i tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, in light e in dark.
- **Verifica manuale WCAG 2.2 AA** prima del lancio: navigazione completa da tastiera, VoiceOver (macOS e iOS), zoom 200%, text spacing, `prefers-reduced-motion`; checklist nel piano di lancio.
- **Nessun errore in console** su tutti i browser della matrice di test.
- **`npm run lint`** (ESLint strict) senza errori né warning.

## 13. Test

- **Unit test** (runner generato dalla CLI di Angular) sulla logica: servizio tema (scelta salvata contro sistema), corrispondenza dei percorsi tra lingue, funzioni di calcolo del pixel field.
- **Playwright**, progetti: Chromium desktop, Firefox, WebKit desktop, iPhone emulato (WebKit), Android emulato (Chromium). In ognuno:
  - home e case study in IT ed EN si caricano senza errori in console;
  - scroll fino al fondo con tutte le sezioni visibili;
  - nessuno scroll orizzontale a 320, 375, 768, 1024, 1440 e 1920 px;
  - il toggle del tema salva la scelta; il selettore della lingua porta al percorso equivalente;
  - con `prefers-reduced-motion` compaiono le immagini statiche;
  - **test di guasto:** WebGL disattivato → immagine del moai, pagina scorrevole; richiesta del pacchetto Three.js bloccata → idem; JavaScript disattivato → contenuto presente;
  - axe senza violazioni.
- **Lighthouse CI** sulle anteprime Netlify con le soglie di §12: la PR fallisce se una pagina scende sotto soglia.
- **Prova manuale prima del lancio** su un iPhone e un Android veri, con checklist (scroll, rotazione, tema, lingua, moai, link).

## 14. Deploy

- Anteprime Netlify per il branch `v2`: `https://v2--emanueledelmonte.netlify.app`. Redirect di lingua e di dominio in `netlify.toml`.
- Il sito Netlify aveva il plugin `@netlify/plugin-gatsby` installato dalla UI (per il vecchio sito su `master`): con Angular fa fallire ogni deploy e va rimosso.
- I case study rispondono al loro URL canonico senza slash finale grazie al file `_redirects` che `scripts/postbuild.mjs` genera (rewrite 200 per ogni pagina prerenderizzata); uno slug sbagliato finisce comunque nel 404 della lingua.
- Su `/` gli header `Netlify-Vary: language,cookie=nf_lang` e `Cache-Control: no-store` impediscono alla cache edge di servire a chi ha il cookie `nf_lang` il redirect salvato per chi non ce l'ha.
- Lancio: merge di `v2` su `master`.

## 15. Fasi

| Fase | Periodo | Contenuto | Skill di riferimento |
|---|---|---|---|
| 0 · Preparazione | ott, sett. 1 | scansione dei segreti nelle repo da rendere pubbliche; scaffolding Angular; anteprima Netlify attiva | `angular-developer` |
| 1 · Fondamenta | ott, sett. 1–2 | variabili di colore, tipografia, tema, i18n, layout, SEO di base (meta, JSON-LD, sitemap, robots) | `angular-developer`, `frontend-design`, `web-design-guidelines` |
| 2 · Contenuti | ott, sett. 3 → nov, sett. 1 | tutte le sezioni con testi reali IT/EN, case study di ApexFlow (poi gli altri) | `frontend-design` |
| 3 · Pixel field | nov, sett. 1–2 | canvas hero, interazione, immagine di riserva | `gsap-*`, `review-animations` |
| 4 · Moai voxel | nov, sett. 2–4 | modello rifinito, rotazione allo scroll, trascinamento, esplosione, immagine di riserva. **Fase isolata:** se slitta, si lancia con l'immagine statica | `threejs-*`, `gsap-scrolltrigger`, `review-animations` |
| 5 · Rifiniture | fine nov | animazioni allo scroll, immagini OG, `llms.txt` e Markdown, controllo di prestazioni e accessibilità, test sui dispositivi | `gsap-performance`, `review-animations`, `web-design-guidelines` |
| 6 · Lancio | inizio dic | merge, Search Console e Bing, link da LinkedIn e GitHub, allineamento dei profili | — |

## 16. Backlog v2 (escluso dalla v1)

Tracciato anche nelle issue GitHub con etichetta `v2`:

- **Blog** dai post LinkedIn — [#1](https://github.com/xdelmo/Portfolio-minimal/issues/1)
- ~~**Easter egg in stile videogioco** (codice Konami, livello, XP, achievement) — [#2](https://github.com/xdelmo/Portfolio-minimal/issues/2)~~ fatto nel piano 10
- ~~**Pagine Privacy e Imprint** — [#3](https://github.com/xdelmo/Portfolio-minimal/issues/3)~~ Privacy fatta il 2026-10-06 (`/privacy`, dal footer); l'imprint non serve per un sito personale non commerciale in Italia. Statistiche rimandate: quando si aggiungono (senza cookie, dati in UE), la pagina Privacy va aggiornata.

Per i prossimi sviluppi: le domande aperte (titolo ufficiale, livello delle lingue, repo da rendere pubbliche) e la pulizia che richiede l'utente (issue #2 da chiudere, branch remoti mergiati) stanno in `docs/launch/launch-kit.md` §7 e §8. Il blog parte solo dai post originali dell'utente.

## 17. Modifiche rispetto alla spec originale

Tabella chiusa il 25 dicembre 2026: le modifiche successive sono in [`docs/superpowers/changes/`](../changes/README.md), un file ciascuna (issue #931).

| Data | Modifica | Perché |
|---|---|---|
| 2026-10-04 | Motion con GSAP lazy (piano 7) al posto delle rivelazioni solo CSS | richiesta esplicita: effetto "wow" come matteovincenti.com e marimba.design |
| 2026-10-04 | Intro di apertura, solo desktop e una volta per sessione | su mobile peggiorava FCP/LCP e il contrasto misurato da Lighthouse |
| 2026-10-04 | Experience come mazzo di carte bloccato invece della linea che si disegna | più vicino ai riferimenti; pin solo ≥ 1024 px |
| 2026-10-04 | Stack come sfere pastello su un anello invece delle icone pixel art | stesso motivo; una sfera per gruppo |
| 2026-10-04 | Fasce colorate per About e Contatti | ritmo tra le sezioni come nei riferimenti |
| 2026-10-04 | Verde tolto dalla palette (`--px-5` ora lavanda, muschio del moai grigio) | il verde non fa parte della palette |
| 2026-10-04 | Pixel field con vignettatura e scintillio casuale (PR #4) al posto dell'onda diagonale | si fonde con la pagina invece di stare in un rettangolo |
| 2026-10-04 | `_redirects` generato in build per i case study | Netlify rispondeva 301 verso l'URL con slash finale |
| 2026-10-04 | `Netlify-Vary` sulla radice | la cache edge mescolava i redirect di lingua con e senza cookie |
| 2026-10-04 | Navbar sempre visibile (sticky, 64 px su mobile, 96 px da md) con `scroll-padding-top` per ancore e focus; il pin dell'Experience parte sotto la navbar | richiesta esplicita |
| 2026-10-04 | Tolta la voce Flutter Bootcamp dall'Experience | richiesta esplicita |
| 2026-10-04 | Tolte le frecce di rotazione sotto il moai (resta pausa/riproduci su mobile per WCAG 2.2.2) | richiesta esplicita |
| 2026-10-04 | Cambio tema con un cerchio che si allarga dal pulsante su tutta la viewport (View Transitions; niente con riduzione del movimento) e icona animata all'hover | richiesta esplicita |
| 2026-10-04 | Selettore lingua come menu a tendina (`<details>`, funziona senza JS; Esc e clic fuori lo chiudono) | il link "Italiano"/"English" da solo non diceva cosa faceva |
| 2026-10-04 | Tolto il lampo pixelato sulle immagini dei progetti all'hover (e le copie `-40.jpg`) | richiesta esplicita |
| 2026-10-04 | Titolo dell'hero in italiano accorciato ("Interfacce Angular veloci anche con molti dati."); disponibilità ridotta a "ruoli da remoto" (tolti "in sede" e "da marzo 2027") | richiesta esplicita |
| 2026-10-04 | Piano 8 "sito con vita propria" (spec `2026-10-04-portfolio-v2-living-site-design.md`): "edm." diventa il volto di Emanuele, sfere pastello dietro tutto il sito, cursore-pixel ed elementi magnetici, stack che galleggia, moai che respira e guarda il cursore, scramble del menu | richiesta esplicita: più animazioni, un sito con vita propria, la foto di Emanuele |
| 2026-10-04 | Un solo pulsante "Metti in pausa le animazioni" nell'header al posto di quelli del pixel field e del moai | WCAG 2.2.2 con un controllo unico |
| 2026-10-04 | Foto (`public/images/emanuele.jpg`) nel JSON-LD `Person.image` | identità per motori e agenti AI |
| 2026-10-04 | Dev server con `baseHref` per lingua e proxy tra 4200 e 4201 | il cambio lingua non funzionava in sviluppo |
| 2026-10-04 | Cambio lingua con una tenda `--accent` a tutto schermo, a gradini pixel, con il nome della lingua: copre la pagina in uscita e si alza su quella nuova; niente tenda con riduzione del movimento | richiesta esplicita |
| 2026-10-04 | Favicon "e." pixel (SVG, ICO 16/32/48, apple-touch-icon 180) al posto di quella di default di Angular | mancava la favicon |
| 2026-10-04 | Foto di Emanuele nei Contatti; tolta la riga "CV disponibile su richiesta"; il footer prosegue la fascia scura dei Contatti (niente striscia di sfondo in mezzo) | richiesta esplicita |
| 2026-10-04 | Dropdown della lingua: testo delle voci allineato all'etichetta del pulsante, quadratino della lingua attiva nella colonna dell'icona | spazi non coerenti |
| 2026-10-04 | Il campo di pixel dell'hero mostra solo il volto: niente più "edm.", niente ciclo né morph; i pixel del ritratto si compongono in volo, poi scintillio, spinta del cursore e onde al tocco | richiesta esplicita |
| 2026-10-04 | Occhi del moai che seguono il cursore (desktop): ogni occhio 2×2 diventa bianco con una pupilla accento nel quadrante del puntatore, oltre alla rotazione della testa | richiesta esplicita |
| 2026-10-05 | Foto dei Contatti ritagliata in un cerchio a gradini sulla griglia pixel (16 celle, `mask` SVG) | richiesta esplicita: una mask sferica |
| 2026-10-05 | Le sfere dello Stack entrano dai bordi dello schermo senza essere tagliate dalla colonna centrale: il clip orizzontale sta su `html` | le sfere apparivano tagliate |
| 2026-10-05 | I progetti portano al codice su GitHub: link alle repo nella lista Progetti, repo come pulsanti principali nei case study (la demo viene dopo), link alla repo per ogni side quest; anche alle repo ancora private, che Emanuele renderà pubbliche | richiesta esplicita: non tutti i progetti sono online |
| 2026-10-05 | Piano 9 "un filo di pixel" (spec `2026-10-05-portfolio-v2-pixel-thread-design.md`): filo con nodi lungo la home, cuciture di pixel su About, Contatti e fondo dell'hero, volto sopra il titolo su telefono, immagini dei progetti che si liberano da un velo di pixel, About con una frase grande che si accende parola per parola e "In breve" senza scheda, esperienza a schede impilate su telefono, tocco sulle sfere dello stack, swipe sul moai | richiesta esplicita: mobile senza interazioni e sezioni scollegate; About da migliorare; riferimenti matteovincenti, marimba, craft.wild.as |
| 2026-10-05 | Tenda del cambio lingua fluida: un pannello che scorre con `transform` (animato dal compositor) con bordi a pixel, al posto del `clip-path` a 9 gradini; il router non fa più la View Transition alla prima navigazione (`skipInitialTransition`), che sfumava ogni pagina appena caricata sopra la tenda | "l'animazione di cambio lingua non è assolutamente fluida" |
| 2026-10-05 | Il filo di pixel finisce dove comincia la fascia dei Contatti (5 nodi, l'ultimo agli Strumenti): il finale è l'arrivo del percorso, non un'altra tappa | richiesta esplicita |
| 2026-10-05 | Hero: tolto il volto in pixel (e lo script `npm run portrait`); resta solo il campo astratto di puntini pastello, a tutta larghezza dietro il testo su desktop (attenuato sotto la colonna del testo) e in una fascia sopra il titolo su telefono | "non mi piace la mia faccia pixelata nella hero"; scelta "Solo campo astratto" |
| 2026-10-05 | Sezioni sotto la hero: ordine Progetti, About (fascia azzurra), Esperienza, Side quest (nuova fascia lavanda), Strumenti, Contatti (fascia scura), così pagina e fasce si alternano; spazio tra sezioni da 192 a 128 px e tra progetti da 96 a 64 px, testo dei progetti centrato sull'immagine; side quest come inventario di un videogioco, ognuna con uno sprite 16 × 16 che si compone allo scroll e salta al passaggio o al tocco | "troppo vuote/monotone", "side quest anonime"; proposta A |
| 2026-10-05 | Tipografia: il testo piccolo (`--step--1`) torna a 14,4 px (era 12,8: `rem` conta dai 16 px della radice); h2 e h3 fluidi, 32→44 px e 22,5→28 px, così su telefono restano ben sotto il titolo dell'hero. Animazioni su telefono: la scheda dell'esperienza coperta arretra sotto la successiva, i progetti arrivano inclinati e si raddrizzano con lo scroll con il titolo che scivola dentro, pulsanti e link alle repo si premono di 2 px al tocco | "aggiungi animazioni sulla versione mobile"; "rivedi gli spazi e la tipografia della versione desktop e mobile" |
| 2026-10-05 | Easter egg "Press start" (issue #2, piano 10): codice Konami o cinque tocchi sul logo aprono una scheda giocatore (classe, livello, punti esperienza verso il ruolo successivo, tre obiettivi in pixel art); le sfere degli Strumenti passano sotto la fascia lavanda, il filo resta sopra; etichette delle sfere centrate su telefono | goal "crea piani in modo indipendente"; "i testi non mi sembrano centrati nei pallini" |
| 2026-10-05 | Tolti il velo di pixel sulle immagini dei progetti e la barra di avanzamento sotto la navbar; lista delle lingue senza padding; su telefono il campo di pixel sta dietro i testi dell'hero; paragrafo About tutto in prima persona | richieste esplicite |
| 2026-10-05 | Il moai fa una bolla di gomma da masticare rosa (`--gum`) al doppio clic o doppio tocco | "al doppio click il moai deve fare una bolla con la gomma da masticare rosa" |
| 2026-10-05 | Tolta l'esplosione in cubi del moai a fine sezione; la bolla di gomma esce dalle labbra (prima nasceva sul naso); i divisori di pixel si sgretolano anche in uscita, mentre salgono verso la navbar (anche quello in fondo all'hero) | "elimina l'animazione di uscita del moai"; "la bolla esce dal naso e non dalla bocca"; "i pixel a fine sezione devono avere animazione anche in uscita" |
| 2026-10-05 | Contatti e footer (piano 11, confronto con matteovincenti.com, marimba.design, craft.wild.as): una frase su cosa scrivermi con la disponibilità; il titolo gigante è il link email, con una freccia a pixel; LinkedIn e GitHub come tag con marchio a pixel; niente indirizzo stampato; footer con © anno, "Back to top", Email, LinkedIn, GitHub e un tasto "Press start" che apre la player card. La foto resta | "come possiamo migliorare la sezione contatti e footer?", "la foto deve comunque rimanere", "l'email con il bottone non mi piace", "manca l'icona linkedin pixelata come github" |
| 2026-10-06 | Strumenti per livelli (piano 12) al posto delle quattro sfere: anelli concentrici con gli strumenti come tag (ogni giorno al centro, in produzione intorno, progetti personali fuori), righe a gradini con un indicatore a pixel su telefono; via galleggiamento, repulsione e tocco delle sfere. Divisione nei livelli ricavata dai contenuti | "come migliorare la sezione dei tools? vedi i 3 siti riferimento" (scelta A) |
| 2026-10-05 | GSAP caricato dopo il primo paint (`afterPaint`), niente `priority` né `modulepreload` nell'head, immagini dei progetti ricompresse (PR #12) | Lighthouse Performance 0.94 sulla home: tutto ciò che parte prima del primo paint entra nel percorso dell'LCP |
| 2026-10-06 | Titoli e descrizioni per i motori di ricerca e gli agenti AI: il titolo della home nomina la competenza (Angular), quelli dei case study le prime tre tecnologie; `Person` con una frase citabile e le lingue (PR #19) | "controlla tutti i testi in modo che trasmettano qualcosa e che siano seo e geo friendly"; gli altri testi erano già specifici |
| 2026-10-06 | Pulizia: via il token `--orb-ink` e `@angular/forms`, mai usati dopo il piano 12; worktree e branch locali mergiati rimossi (PR #20) | "fai un controllo generale su tutta la repo" |
| 2026-10-06 | Esperienza a capitoli (piano 13, spec `2026-10-06-portfolio-v2-experience-chapters-design.md`): solo i lavori nel mazzo, in ordine cronologico (finisce sul ruolo attuale), ognuno con punti, tag e link al case study; laurea e certificato in "Studi e certificati"; sopra il mazzo una traccia a capitoli a pixel che si riempie e porta alla carta con un clic | "la sezione esperienza è scarna sia di contenuto che di interazione"; date solo per anni |
| 2026-10-06 | About con l'uso quotidiano di Claude Code e il server MCP come prova; Claude Code tra gli strumenti di ogni giorno, MCP nei progetti personali (PR #24) | "sarebbe da aggiungere qualche riferimento allo studio e utilizzo della AI?" |
| 2026-10-06 | Pagina Privacy bilingue (`/en/privacy`, `/it/privacy`), linkata dal footer, `noindex`: dice esattamente cosa tiene il sito nel browser (cookie `nf_lang`, `theme`, tre voci di sessione), l'hosting Netlify, l'email, i diritti GDPR e il Garante. Nessuna statistica per ora | "Analytics + privacy" → scelta "Solo privacy, analytics dopo"; issue #3 |
| 2026-10-06 | Studi e certificati come obiettivi sbloccati: due tessere affiancate (una sotto l'altra su telefono), ognuna con lo sprite 16×16 della scheda giocatore (tocco per la laurea, trofeo per il quiz Agile) che si compone allo scroll, ente e anno su una riga; via la colonna con l'anno ripetuto | "c'è da migliorare la parte di Studi e certificati" |
| 2026-10-06 | Un solo ritmo verticale nella home: 64 px sopra i titoli e sotto i contenuti, più i 48 px della cucitura quando segue una fascia; il mazzo dell'Esperienza tiene la sua altezza naturale invece di riempire lo schermo | "quello spazio in alto e niente sotto non mi piace" |
| 2026-10-06 | Testi allineati al profilo LinkedIn: agenzia 2022 – 2024 con Angular, Next.js e WordPress; tirocinio IPS con ApexFlow costruita nel team; ruolo attuale nel gestionale per la cybersecurity (Signals, facade su NgRx, query builder su Kendo Grid, player video); NgRx al posto di PrimeNG tra gli strumenti di ogni giorno; Agile Masterclass Joinrs 2025; nuova tessera per i corsi Anthropic Academy (sprite terminale, tre tessere affiancate da 1024 px); lingue nel blocco "At a glance" | "fai fact check sui testi, dati certificati ecc con mio profilo linkedin" |
| 2026-10-06 | Moai su desktop: sticky sotto l'header (prima finiva 32 px sotto di esso), alto fino a 26rem invece di 22rem senza perdere il pin accanto al testo; allo scroll si gira verso chi legge a metà sezione invece di mostrare il profilo | "il moai ha dimensioni e comportamento corretti secondo te?" |
| 2026-10-06 | Moai: il canvas è più largo della figura del 30% per lato (`MOAI_BLEED`), con l'inquadratura allargata nella stessa misura, così il moai resta identico all'immagine fissa e la bolla di gomma non viene più tagliata quando il moai è girato; un collo di cubetti rosa unisce la bolla alla bocca (prima, di lato, sembrava staccata) | "la bolla del moai viene tagliata che fa overflow nel container" |
| 2026-10-06 | Cursore a freccia: vicino a un titolo di sezione (`main h2`, entro 160 px dalle parole) il pixel del cursore diventa una freccia a pixel che punta al centro del titolo, in otto direzioni, disegnata a linee su celle da 8 px; sopra le parole torna il pixel, sopra i link resta la cornice. Solo desktop con mouse, mai con movimento ridotto | "voglio anche io l'animazione del cursore che diventa una freccia vicino gli h2 e punta il centro dell'elemento come succede su craft.wild.as" |
| 2026-10-06 | Header firmato: dopo il marchio `edm.` una riga verticale e il nome per intero su due righe in maiuscolo spaziato (eccezione voluta dall'utente al "niente maiuscolo"); sui telefoni il menu lingua mostra il codice (EN/IT) e sotto i 360 px resta solo il marchio. Footer: "Torna su" al centro, con una freccia a pixel verso l'alto | "inserisci nella navbar nome e cognome così", "metti freccie e sposta in centro al footer così" |
| 2026-10-06 | Scheda giocatore senza doppioni: giocatore "Delmo" (non il nome già nell'header), quattro obiettivi che il resto del sito non dice (batteria da oltre dieci anni, raider di World of Warcraft, team pizza, telefoni brickati; fonti: vecchio About, profilo GitHub, post LinkedIn) con tre sprite nuovi; via laurea, Agile e Flutter, già in Studi e Strumenti | "il menu press start contiene molti duplicati" |
| 2026-10-07 | Progetti: ogni progetto ha la stessa cornice 3:2 (screenshot desktop a riempimento, quello verticale contenuto; senza screenshot lo sprite a pixel del progetto: spina per MCP Server, robot per i bot Telegram), così la lista ha un solo ritmo e nessuna colonna resta vuota; il primo invito di ogni progetto è un pulsante primario "Leggi il case study", prima dei link al codice | "la sezione progetti e la sezione che mi convince di meno" |
| 2026-10-07 | Intro: GSAP la riprende solo se la sua timeline (circa 2,1 s) finisce entro la riserva CSS, 3,6 s dall'inizio reale della sua animazione (il primo render, più tardi su una macchina lenta; `introFits`); se lo script di motion arriva tardi (telefono lento, CI WebKit) il CSS completa il sollevamento, invece di tenere la pagina coperta fino a 4,5 s e oltre | CI rossa di #39 su WebKit (`intro.spec`), già vista nel run 37507215877 |
| 2026-10-07 | Responsive (controllo di tutte le pagine a 320/360/390/768/1024/1440, nessun overflow orizzontale): nelle tre colonne degli studi lo sprite sta sopra il testo (a 1024 px le parole andavano a capo ogni due o tre), e sotto i 1024 px il moai è centrato sotto il testo dell'About invece di restare a sinistra di una fascia vuota | "controlla che sia tutto responsivo" |
| 2026-10-07 | Case study senza screenshot (MCP Server, bot Telegram): sotto l'intro lo sprite a pixel del progetto in una cornice 3:2 da 480 px, lo stesso della lista Progetti, così nessuna pagina di progetto resta senza immagine | audit autonomo (goal "capire cosa migliorare e procedi indipendentemente") |
| 2026-10-07 | Cursore a freccia: la freccia compare solo entro 64 px (otto celle) dalle parole del titolo, non più 160, e mai sul titolo dei Contatti, che è già un link e il testo più grande della pagina | "il cursore diventa freccia da troppo lontano rispetto all'h2 e sul quello grande dei contatti non deve apparire" |
| 2026-10-07 | Hero, cerchi al tocco: ogni onda continua a propagarsi finché non svanisce da sola (1,6 s), anche con tocchi rapidi; prima ne restavano al massimo 4 e la quinta cancellava la più vecchia a metà corsa. Resta un tetto di 16 solo contro gli autoclicker (`addRipple`) | "cliccando velocemente sullanimazione della hero section dei pixel, i cerchi concentrici si resettano dopo un certo numero e non continuano a propagarsi" |
| 2026-10-07 | Codice Konami, "level up": quando si apre la scheda giocatore (codice, Press start o cinque tocchi sul logo) e il volto della hero è sullo schermo, quattro onde partono dal suo centro a tempo, ogni 150 ms, come le bacchette che contano l'attacco di un brano (un cenno alla batteria, non dichiarato), e la scheda si apre dopo 0,6 s; fuori vista, con movimento ridotto o in pausa si apre subito. Il trigger annuncia `game:start` sul document, il pixel field risponde con `preventDefault()` (issue #2) | "c'è una issue riguardo il konami code. cosa mi consigli di integrarlo" → "entrambe" |
| 2026-10-07 | Pagina 404 come incontro con un Pokémon selvatico in stile Game Boy: "A wild 404 appeared!" nel box di dialogo che si scrive a scatti, la creatura 404 come sprite a pixel 16 × 16 (`wild404`) con nome, livello e barra PS, e un menu di battaglia (home, lavori, contatti) che si muove anche con le frecce. Solo omaggio allo stile: niente sprite, font o suoni originali | issue #45 |
| 2026-10-07 | 404: la creatura saltella a due fotogrammi (ferma con il pulsante di pausa e con riduci movimento); il menu di battaglia diventa il box 2×2 del gioco nella cornice del sito (doppio bordo, nodi a pixel agli angoli, anche sul box del dialogo): Lavori, Contatti, Zaino (apre la scheda giocatore), Fuggi; le frecce si muovono sulla griglia | "il mostrino in 404 deve muoversi"; "il menù deve essere più simile a questo [box Pokémon] ma coerente con lo stile del sito" |
| 2026-10-07 | Il tasto "Press start" nel footer diventa il tasto START della PS1 disegnato a pixel: grigio, a punta verso destra, con la riga in alto illuminata e solo "Start" sotto, come sul controller (il nome per gli screen reader resta "Press start", come la scheda che apre); premuto scende di 2px a scatti. Solo la forma: niente loghi né simboli dei tasti frontali (e niente verde) | "il bottone press start vorrei fosse come quello della ps1" |
| 2026-10-07 | Codice Konami e tasto Start aprono due schede diverse: Start la scheda giocatore normale; il Konami (e i suoi cinque tocchi sul logo) la versione "truccata", "Cheat activated / Trucco attivato", livello 99, esperienza piena e un achievement in più, "Codice Konami" | "la dialog dello start e del konami code devono essere diverse" (scelta: Konami = trucco sbloccato) |
| 2026-10-07 | Il tasto Start nel footer diventa piccolo e in linea con i link: contorno a pixel 32×16 nel colore dei link con "Start" accanto, si riempie solo al passaggio o alla pressione | "il bottone start è un pugno in un occhio lì" |
| 2026-10-08 | Il vecchio URL `/privacy` del sito Gatsby porta a `/it/privacy/` invece che alla home italiana; `verify:deploy` controlla il redirect e la pagina | "fixa Redirect di /privacy" |
| 2026-10-08 | I link alle repo GitHub compaiono solo se la repo è pubblica: la build lo chiede a GitHub (`scripts/public-repos.mjs`), un cron giornaliero rilancia il deploy quando cambia; un progetto senza codice pubblico mostra la demo come pulsante principale, senza demo né codice nessuna riga di pulsanti | Issue #80 e #81: "fa vedere i link a Github solo se le repo sono pubbliche, senza che si debba sempre inserire staticamente" |
| 2026-10-09 | Ritocchi dal controllo UI/UX: tolta la voce Disponibilità da In breve (griglia di due righe piene, "da remoto" resta in hero e contatti), lede della privacy alla misura del testo, bottoni del progetto in riga da md, Chi sono in due paragrafi | Issue #92–#95, scelte dall'utente nel controllo UI/UX |
| 2026-10-09 | Ogni case study finisce con "Progetto successivo: <titolo>" (l'ultimo porta al primo) accanto a "Tutti i progetti" | controllo UI/UX, issue #91 |
| 2026-10-09 | Case study da 1024px: indice delle quattro sezioni a sinistra, fisso sotto l'header, con la sezione che si sta leggendo segnata da una cella accesa come i nodi del filo; testo a destra | confronto con i tre siti di riferimento, issue #96 |
| 2026-10-09 | Tolto il bottone "Copia l'indirizzo email" sotto Contatti (aggiunto in #99): il titolo resta l'unico modo per scrivere, senza indirizzo stampato | "Elimina il bottone copia indirizzo mail", issue #103 |
| 2026-10-09 | La hero occupa il primo schermo sotto l'header anche su telefoni e tablet (`100svh`, contenuto centrato), così la cucitura di pixel sta sul bordo inferiore come su desktop | segnalazione da iPhone, issue #104 |
| 2026-10-09 | Moai sui telefoni: niente più rotazione continua su sé stesso; si volta con lo scroll come su desktop e si guarda intorno piano, con pause (ferma con il bottone pausa) | "il moai non deve roteare su se stesso ma dargli una animazione più naturale", issue #110 |
| 2026-10-09 | La scheda del giocatore aperta con Start si intitola "Pause" ("Pausa"), come la schermata di pausa dei giochi di ruolo retro; la versione del codice Konami resta "Cheat activated" | issue #111 |
| 2026-10-09 | SEO: `og:site_name` su ogni pagina; la sitemap ripete anche l'hreflang `x-default` delle pagine; le 404 si intitolano "Pagina non trovata — Emanuele Del Monte" e non hanno più `description`/`og:description` vuoti | audit, issue #114 |
| 2026-10-09 | Cambio tema da chiaro a scuro: il chiaro si richiude a cerchio verso il pulsante invece di far crescere lo scuro; da scuro a chiaro resta il chiaro che cresce dal pulsante | "l'animazione tra light e dark deve essere inversa… solo quando si passa da chiaro a scuro", issue #116 |
| 2026-10-10 | Codice Konami: una fila di 10 celle in un angolo si accende tasto per tasto dal terzo (sparisce su un errore o una pausa); la scheda del trucco sale di livello fino a 99 a scatti, la barra XP si riempie, il traguardo entra in 4 scatti e saltano fuori dei pixel pastello (niente con "riduci movimento") | proposte A + C scelte dall'utente, issue #124 |
| 2026-10-10 | Su desktop il titolo dell'hero passa da `wdth` 75 a 85 mentre l'hero scorre via (insieme alla deriva e alla crescita che già aveva) e torna stretto risalendo; telefoni e "riduci movimento" lo tengono a 75 | tendenze web design 2026 (tipografia variabile), scelta dell'utente, issue #131 |
| 2026-10-10 | Traguardo "Esploratore" nella scheda del giocatore: si sblocca leggendo tutti i case study (contati nel local storage, voce `explored`, citata nella privacy), con la mappa in pixel; finché manca qualcosa mostra "2 case study letti su 5" e la mappa sbiadita; al caso che completa la serie un avviso in basso entra a scatti per 4 s | tendenze web design 2026 (gamification), scelta dell'utente, issue #133 |
| 2026-10-11 | Il JS di Angular parte dopo il primo frame: `postbuild` sostituisce gli script module e i `modulepreload` con un loader inline (ammesso dalla CSP per hash); la pagina prerenderizzata si vede subito e l'event replay tiene i clic fatti prima dell'idratazione (issue #151) |
| 2026-10-11 | I file con hash della build (`main`, `polyfills`, `chunk-*`, `styles`, i font in `media/`) hanno `Cache-Control: public, max-age=31536000, immutable` in `_headers`, scritto da `postbuild` con i loro percorsi esatti; `verify:deploy` lo controlla su `main` (issue #153) |
| 2026-10-11 | Il menu a due colonne della 404 ha colonne che possono restringersi: con la spaziatura del testo di WCAG 1.4.12 a 320 px la pagina non scorre più in orizzontale; l'e2e della spaziatura gira a 320 px anche su privacy e 404 (issue #155) |
| 2026-10-11 | Le foto (screenshot dei progetti, immagini dei case study, foto del contatto) si caricano depixelandosi come su locomotive.ca: entrate al 15% dello schermo, un canvas le ridisegna a 8, 16, 32, 48, 96 e 128 blocchi, uno ogni 100 ms, poi resta la foto; niente con "riduci movimento" né per una foto già visibile all'apertura (direttiva `appDepixelate`, issue #157) |
| 2026-10-11 | Scroll morbido con GSAP ScrollSmoother su desktop con mouse (non su touch né con "riduci movimento"): header fisso fuori dal contenuto, moai e indice dei case study fissati con pin invece di sticky, ancore e cambi pagina passano dallo smoother (issue #159) |
| 2026-10-11 | Lo screenshot di un progetto passa dalla lista al case study (e ritorno) con una View Transition a scatti (`steps(6)`, 0,48 s): stesso nome `shot-<slug>` e classe `shot`; con "riduci movimento" niente animazione (issue #161) |
| 2026-10-11 | Parallasse a strati con lo scroll morbido su desktop: screenshot dei progetti a `speed` 0,9, slot delle side quest con `lag` scalato, foto del contatto con `lag` 0,2; il testo non si muove (`effects/parallax.ts`, issue #160) |
| 2026-10-11 | Sotto lo scroll morbido il moai (e l'indice dei case study) resta al suo `top` sticky e si ferma alla fine della sezione: il pin azzera anche il `top` CSS, che sommato al pin lo spingeva 160 px più in basso e oltre l'About (issue #169) |
| 2026-10-11 | Sul telefono (sotto `md`) le side quest diventano una barra d'inventario che scorre in orizzontale con scroll-snap al centro: l'oggetto al centro (IntersectionObserver) ha la cornice in `--accent` e lo sprite salta; la lista è focalizzabile, così le frecce la scorrono; da `md` in su resta la griglia a tre colonne (issue #162). |
| 2026-10-11 | Il nodo del filo resta sul titolo di Esperienza anche mentre lo scroll morbido scorre il mazzo fissato: lo scorrimento del pin si legge dallo scroll di ScrollTrigger nello stesso tick (issue #172). |
| 2026-10-11 | La banda dei contatti si allarga da un blocco rientrato con bordi duri, senza angoli arrotondati (`--band-round` tolto; issue #173). |
| 2026-10-11 | Vicino al titolo di una sezione il quadrato del cursore cresce nella freccia ad anelli di celle (1, 3, 9, 11 celle in 0,16 s) e al ritorno si ritira nel quadrato (issue #171). |
| 2026-10-11 | Tolto l'avatar voxel 3D che camminava lungo il filo (#175, #185): all'utente non piace; l'hero torna com'era (issue #186). |
| 2026-10-11 | L'avatar 3D si ridisegna al massimo 12 volte al secondo, come uno sprite: a ogni frame saturava il thread principale dove WebGL non ha GPU (un Tab costava 400 ms); il percorso sulla pagina resta fluido perché lo muove il CSS. Negli e2e resta l'immagine ferma (`sessionStorage` `avatar`=`still`, come lo scroll morbido), solo i test dell'avatar accendono il 3D (issue #184). |
| 2026-10-11 | Blog (issue #1): articoli in Markdown bilingue in `src/app/content/blog/<slug>/{en,it}.md`, convertiti al build da `scripts/blog.mjs` (`marked`, solo dipendenza di sviluppo); pagine `/blog` e `/blog/:slug`, voce "Blog" nel menu, link dal case study collegato, JSON-LD `Blog`/`BlogPosting`, card Open Graph, Markdown e `llms.txt`. Design in `2026-10-11-blog-design.md`. |
| 2026-10-11 | Con lo scroll morbido il filo acceso resta sulla linea del 60%: il suo trigger si misura dopo i pin (`refreshPriority: -1`), perché ScrollSmoother ordina i trigger per inizio e la fine del filo perdeva lo spazio del pin del mazzo (1.000 px di deriva a fondo pagina; issue #189). |
| 2026-10-11 | La build non pubblica più `index.csr.html`, la shell client-side di Angular senza titolo né canonical; `verify:deploy` controlla che sia un 404 (issue #180). |
| 2026-10-11 | Dopo ogni navigazione del router verso un'altra pagina il focus va su `#main` (senza scroll né anello attorno alla pagina), così il Tab riparte dal contenuto e lo screen reader annuncia la pagina; i link a un frammento della stessa pagina non lo spostano (issue #181). |
| 2026-10-11 | Il menu del telefono si apre e si chiude con GSAP, a scatti (pannello che si srotola e si riavvolge, righe che ruotano nella croce e ritorno); prima che GSAP arrivi o con movimento ridotto appare e sparisce subito; ripremuto mentre si chiude resta aperto (issue #183, su richiesta). |
| 2026-10-11 | Nel player card l'obiettivo Esploratore separa il nome dal conteggio ("Esploratore 1 case study letti su 4"): Angular toglieva lo spazio prima del blocco `@if` (issue #192). |
| 2026-10-11 | Le sfere dell'ambient e il loro livello hanno `will-change: transform`: si muovono a ogni frame e, senza layer propri, i gradienti grandi come lo schermo si ridipingevano a ogni frame dello scroll (60% del tempo di raster su desktop; issue #194). |
| 2026-10-11 | Ogni blocco di codice del blog ha un bottone "Copia il codice" sul bordo superiore del riquadro: copia negli appunti, diventa "Copiato" con la spunta che arriva in tre scatti (niente con movimento ridotto) e lo annuncia agli screen reader; lo script del blog divide l'articolo in parti (HTML e codice) disegnate da `CodeBlock` (issue #191, su richiesta). |
| 2026-10-11 | Su telefono il bottone "torna su" entra salendo e rivelandosi in 4 scatti ed esce scendendo in 3, con `animate.enter`/`animate.leave` di Angular (resta nel DOM finché l'uscita finisce); niente con movimento ridotto (issue #197, su richiesta). |
| 2026-10-11 | Su telefono la barra tiene solo la firma (nome intero anche a 320 px) e il bottone del menu; lingua (le due lingue per esteso, quella attuale segnata), pausa e tema stanno in una riga sotto le voci del pannello; voci in ordine Lavori, Chi sono, Esperienza, Blog, Contatti anche su desktop (issue #193, proposta approvata). |
| 2026-10-11 | Su telefono la barra tiene solo il marchio `edm.` (su richiesta; anche su tablet, dove nome, cinque voci e controlli sforavano di 96 px a 768 px: il nome intero dal 1024 px in su) e il bottone del menu; lingua (le due lingue per esteso, quella attuale segnata), pausa e tema stanno in una riga sotto le voci del pannello; voci in ordine Lavori, Chi sono, Esperienza, Blog, Contatti anche su desktop (issue #193, proposta approvata). |
| 2026-10-12 | Il focus su un controllo dell'header (bottone del menu, menu della lingua) non fa più scorrere la pagina: lo `scroll-padding-top` della radice la spostava di mezzo schermo su telefono; i discendenti dell'header hanno uno `scroll-margin-top` negativo uguale. Il moai riporta la testa a riposo sul tempo reale trascorso, non sul passo limitato a 100 ms che sotto carico rallentava il ritorno oltre 10 s (issue #203). |
| 2026-10-12 | Il campo di pixel della hero disegna in WebGL, tutti i puntini in una chiamata (issue #207): in Canvas 2D erano circa 9000 `fillRect` a frame, che durante lo scroll su desktop facevano saltare 22-25 frame su 100 (5-9 ora, come senza campo). Stesso aspetto; Canvas 2D resta dove il WebGL manca. Le foto si depixelano da una bitmap decodificata fuori dal main thread (#208). |
| 2026-10-19 | Dalla critica di impeccable delle pagine diverse dalla home (issue #229): i case study diventano ApexFlow, PokèVerba (promosso dalle side quest, fatti dalla repo `pokeverba-site`, demo su sbustiamobro.it) e Ice Friends Breaker; MCP Server e i bot Telegram passano tra le side quest (quattro, una riga da 1024 px). Ogni case study dice in apertura di chi è il progetto e in che contesto (`Project.role`), case study e articoli finiscono con un invito al contatto (`app-contact-prompt`), la misura del testo passa da 68ch a 58ch (circa 75 caratteri per riga), "enterprise" e "in production" tolti dove non erano veri, Blog segnato come pagina corrente nell'header, toggle del tema a scatti, titolo del 404 prima del riquadro di stato per lo screen reader, la cornice 3:2 dei progetti non taglia più lo screenshot di un telefono | critica e scelte dell'utente |
| 2026-10-20 | Dalla critica e dall'audit di impeccable della home (issue #231): ApexFlow, primo progetto, occupa da 1024px tutta la riga della lista e gli altri due si affiancano sotto, immagine sopra il testo; ogni progetto mostra la frase sul ruolo e, se c'è, il link alla demo; il sottotitolo dell'hero comincia con il nome (sul telefono l'header mostra solo `edm.`); nel contatto un bottone copia l'indirizzo email senza stamparlo, solo con JavaScript e clipboard; i bottoni dell'hero non entrano più in dissolvenza alla prima visita (passavano per un contrasto troppo basso); su telefono gli elementi col focus si fermano sopra il bottone "torna su" (`scroll-margin-bottom`); la freccia dopo il titolo del contatto è un'eccezione scritta in DESIGN.md e edm-style. |
| 2026-10-23 | MCP Server esce dalle side quest (ne restano tre, una riga da 768px; tolto lo sprite `plug`); il server MCP resta citato nell'About e nei corsi | "elimina il server mcp dalle sidequest" |
| 2026-10-23 | PokèVerba ha uno screenshot di sbustiamobro.it (cruciverba del giorno, desktop 1600×1011) nella lista Progetti e nel suo case study, al posto dello sprite `crossword`, che resta come ripiego | "fai screen di sbustiamobro.it per usarlo nei progetti" |
| 2026-10-24 | Il titolo dell'hero passa da `wdth` 75 a 85 a passi interi invece che con un valore continuo: ogni nuovo `wdth` rifà shaping, layout e rasterizzazione del titolo, e cambiarlo a ogni frame faceva perdere circa 40 frame nello scroll dall'hero ai progetti, su Chrome e Safari | issue #233, misura con trace di Chrome |
| 2026-10-24 | Ice Friends Breaker esce dai progetti (restano ApexFlow e PokèVerba): tolti contenuti EN/IT, screenshot e immagini Open Graph; sul desktop PokèVerba resta a mezza larghezza sotto ApexFlow | "elimina ice friends breaker dai progetti" |
| 2026-10-25 | Nelle transizioni verso i case study (dalla Home o tra progetti) lo screenshot non si muove più attraverso lo schermo: tolto il `view-transition-name` `shot-*` dalle immagini dei progetti e forzato lo scroll istantaneo a inizio pagina (issue #256) | richiesta dell'utente ("immagini che scorrono su tutta la schermata") |
| 2026-10-25 | Moai su mobile: lo swipe orizzontale per ruotarlo non fa più scrollare la pagina in verticale; il gesto viene bloccato dinamicamente (cancella il default solo per movimenti orizzontali, preservando lo scroll verticale della pagina) (issue #258) | richiesta dell'utente ("quando sto scrollando orizzontalmente su moai scrolla anche verticalmente") |
| 2026-10-25 | ApexFlow: tolto il link al codice del backend (`backend-tesi`) dal progetto e dal case study; nuovo screenshot preso dalla dashboard della demo (`/dashboard`, account admin demo), con l'alt aggiornato (issue #262) | richiesta dell'utente ("elimina il link al backend, sostituisci screenshot") |
| 2026-10-31 | Il moai diventa la mascotte del sito: resta nell'About, la hero è solo testo e centrata. Su desktop è intero a destra del testo dell'About, fissato mentre scorri, e quando l'About esce si rimpicciolisce nell'angolo in basso a destra (140px, a 16px dai bordi, solo il moai prende i clic: il doppio clic fa la bolla anche lì). Su telefono sta centrato sotto il testo. Saluta dopo l'intro, segue il cursore, guarda giù mentre scorri e dopo 20 s fermo si addormenta con delle "z" in pixel. Con reduced motion resta l'immagine statica (spec `2026-10-30-moai-mascot-design.md`, issue #270) | richiesta dell'utente ("come posso rendere il moai la mascotte del sito?") |
| 2026-10-31 | L'animazione dei pixel dietro la hero section viene ristretta: la maschera radiale è concentrata attorno al blocco di testo centrale sfumando a trasparenza verso i bordi, e il canvas è vincolato alla larghezza del container dell'hero invece di estendersi a 100vw, riducendo sia l'area rasterizzata che il numero di vertici elaborati da WebGL (issue #287) | richiesta dell'utente ("diminuire l’area di animazione pixel che è presente dietro la hero section" e "riduci anche i pixel") |
| 2026-11-01 | Navbar: il bottone primario "Contact me" / "Scrivimi" sostituisce il link Contatti in barra e nel menu, sempre visibile anche su telefono; icone dei controlli tutte a 16 px (due pixel per cella: 20 e 12 px deformavano i pixel), lingua in peso normale e col codice (`EN`) a ogni larghezza, About tolto dalla barra desktop (resta nel menu su telefono), sottolineato unico a scatti per hover e pagina corrente, riga delle impostazioni del menu allineata al gutter (issue #305) | "modificare la navbar desktop e mobile per essere più in linea con le guidelines e anche inserire la cta", "sì, togli About e metti EN" |
| 2026-11-07 | Hero ridisegnata come nuvola di pixel attorno a una radura che segue il testo; titolo a due voci (Instrument Sans `wdth` 100 per «Ingegnere per metodo,», Instrument Serif corsivo per «curioso per natura.»), niente più allargamento del titolo allo scroll; `DESIGN.md` (ruolo `voice`) e `edm-style` aggiornati; titoli del resto del sito, About, 404 e corsivo del blog nel secondo pull request (spec `2026-11-07-hero-cloud-design.md`, issue #304) | richiesta dell'utente (hero «impersonale», direzione andreas.vision con i pixel di `edm.`) |
| 2026-11-07 | Nuvola della hero: deriva col vento come su andreas.vision (rumore che scorre di una cella alla volta in circa 40 s, sulla griglia del divisorio così i quadrati continuano in quello sotto), radura dalle righe del testo fuse insieme dentro un'ellisse da cui si misura il bordo (mai il rettangolo né gli angoli del testo, né a riposo né in deriva né alla composizione), composizione con ritardo casuale per cella (issue #304) | "rendi l'animazione della nuvola come quella in https://andreas.vision/ inoltre c'è discrepanza con il divisorio tra sezione", "gli angoli sinistri si vedono ancora" |
| 2026-11-08 | Header: su telefono il pulsante del menu sta subito prima del marchio `edm.` (un solo angolo di brand e navigazione, la CTA a destra); su desktop lingua, pausa e tema formano un gruppo separato dai link da un filetto; la barra resta sempre visibile allo scroll (issue #324) | richiesta dell'utente, "l'header non si deve nascondere allo scroll" |
| 2026-11-08 | Web app manifest per lingua (`manifest.webmanifest` in `public/`, `start_url` relativo che apre `/en/` o `/it/`), icone 192/512 e una maskable dalla favicon pixel-art su grigio `#e5e5e5`; nessun service worker: un portfolio non ha bisogno di funzionare offline e una cache rischierebbe di servire contenuti vecchi dopo i deploy (già successo col vecchio Gatsby, issue #289), quindi l'"installabile" di Lighthouse resta rosso di proposito (issue #355) | screenshot dell'audit PWA di Lighthouse, "vai col manifest" |
| 2026-11-08 | Immagini dei progetti e foto del contatto in WebP (qualità 0,8, codificate dal canvas di Chromium): circa un terzo dei JPEG, 1,1 MB → 0,45 MB per i progetti; niente `<picture>` né ripiego JPEG perché tutti i browser supportati da Angular leggono il WebP, e niente AVIF per non aggiungere un encoder come dipendenza. Il JSON-LD tiene `emanuele.jpg` (issue #353) | audit di Lighthouse "Serve images in modern formats" ed "Efficiently encode images" |
| 2026-11-08 | Il contenuto lungo di ogni lingua (`content.{en,it}.ts`) è un chunk lazy caricato da un app initializer (`provideContent()`), non più due import statici in `main`: ogni pagina scaricava anche la lingua che non mostra. `main` 403 → 372 KB (circa −6 KB gzip), JS iniziale della home 138,7 KB gzip; il budget di `postbuild` scende da 151 a 141 KB. Il resto dei byte "inutilizzati" in `main` è Angular stesso (core, router), già valutato in #359 (issue #359) | audit di Lighthouse "Reduce unused JavaScript" su `main-*.js` (36,6 KiB stimati) |
| 2026-11-08 | La sezione «Tools I use» non è più fatta di anelli concentrici: ogni livello è una riga sotto un filetto, e la dimensione del testo è il livello (ogni giorno grande e condensato, in produzione più piccolo, progetti personali a corpo testo e attenuati), con nome e misuratore pixel 3/2/1 a sinistra da md; i tool entrano da destra con lo scroll (issue #365). |
| 2026-11-08 | Dall'audit di impeccable (issue #371): la misura del testo passa da 58ch a 53ch (a 58ch erano circa 82 caratteri per riga misurati, non 75), anche le voci di elenco vanno a capo con `text-wrap: pretty` (niente parola sola sull'ultima riga) e gli `h4` con `balance`; il pannello del cambio lingua usa `--on-accent` invece di `#fff`; DESIGN.md registra i tre ruoli display fuori scala (poster, statement, curtain) e lo scrim della player card. |
| 2026-11-08 | La player card ha un ritmo per prossimità: padding 24px sui telefoni e 32px da md, blocchi a 24px, sezioni (obiettivi, azione) a 32px, il titolo a 16px dalla sua lista; le statistiche vanno a capo invece di comprimersi, Continua è a tutta larghezza sui telefoni, il backdrop usa il token `--scrim` (issue #383). |
| 2026-11-08 | L'intro (nome lettera per lettera, riga di pixel, sollevamento) gira anche su telefoni e tablet, non più solo da 1024px con hover; resta una volta per sessione e mai con movimento ridotto. Sugli schermi stretti il nome va a capo tra le parole, mai dentro una. Sotto il pannello il testo dell'hero aspetta abbassato e mai trasparente, così si dipinge al primo render ed è l'LCP lì e non a 3,6 s (Lighthouse mobile della home da 0,88 a 0,98) (issue #381). |
| 2026-11-08 | L'intro (nome lettera per lettera, riga di pixel, sollevamento) gira anche su telefoni e tablet, non più solo da 1024px con hover; resta una volta per sessione e mai con movimento ridotto. Sugli schermi stretti il nome va a capo tra le parole, mai dentro una. Sotto il pannello il testo dell'hero aspetta abbassato e mai trasparente, così si dipinge al primo render ed è l'LCP lì e non a 3,6 s (Lighthouse mobile della home da 0,88 a 0,98). Sui telefoni (sotto 1024px o senza hover) il pannello si solleva entro 2 s invece di 3,6 s e la timeline GSAP va 1,6 volte più veloce: una copertura più lunga costava lo Speed Index (Lighthouse mobile della home 0,94 → 0,98); il desktop non cambia (issue #381). |
| 2026-11-08 | Il commit di release (`scripts/release.mjs`) non porta più `[skip ci]`: Netlify saltava il deploy di quel commit e il footer restava sulla versione precedente (v2.2.0 dopo la v2.3.0); alle Actions il marcatore non serve, perché i push con `GITHUB_TOKEN` non avviano workflow. Un test lo vieta e la checklist di /pr-release controlla il footer live | #386 |
| 2026-11-09 | Testi più specifici (#389): il lede della hero dice il posizionamento ("Angular interfaces that stay fast when the data gets big"), la frase dell'About è un punto di vista ("A table with thousands of rows should feel like one with ten."), il primo paragrafo dell'About racconta il percorso dal 2022 senza ripetere nome e ruolo della hero, il summary di ApexFlow dice cosa fanno le tabelle invece dello stack, il contatto ha una sola domanda ("Hiring for a frontend role?") in home e nei case study. Ogni progetto ha un campo `result`, una riga di risultato vero in grassetto sopra il summary nella card e nella copia Markdown. |
| 2026-11-09 | Nel lede della hero la parola "closely"/"bene" (campo `hero.peek` dei contenuti) nasconde il moai in pixel della favicon: in hover sale da dietro la parola a scatti di 8px (240 ms, `steps(3)`) e ridiscende quando il puntatore se ne va; il testo resta davanti (`isolation` sul lede), solo desktop con hover, niente con movimento ridotto, `aria-hidden` (`voxel/moai-peek.ts`) | #394 |
| 2026-11-09 | Il moai è su ogni pagina, non solo nella home (issue #393): su desktop sta fisso nell'angolo in basso a destra alla misura in cui si rimpicciolisce nella home (140 px, 16 px dal bordo), senza saluto, e i link del footer si spostano dove il margine della pagina è più stretto di lui; su telefoni e tablet testa e spalle spuntano sopra il footer, nel flusso della pagina. Una pagina ha sempre una sola scena, anche attraverso un ridimensionamento e la navigazione da e verso la home. | #393 |
| 2026-11-09 | Il budget del JS iniziale di `postbuild` sale da 141 a 143 KB gzip: con il moai su ogni pagina (issue #393) la sua figura passa dal chunk lazy della home alla shell, e la home pesa 141,2 KB (+1,6). Caricarla con `@defer` porta nella shell il runtime dei defer (142,0 KB) e toglierebbe il moai prerenderizzato sui telefoni; il budget scatta ancora se tornano entrambe le lingue (circa +6 KB) | build rossa della PR #397 |
| 2026-11-09 | Il moai parla (issue #393): una nuvoletta in pixel con poche parole da pietra (`voxel/lines.ts`) risponde a un clic ("Hey."/"Yes?"), alla doppia gomma ("Gum gum."/"Gomma gomma."), al risveglio ("Five more minutes…") e alla copia dell'email ("Talk soon."). Al massimo una frase ogni 10 s (le altre cadono, mai in coda; copia e easter egg passano sempre), 3 s a frase, mai due volte di fila la stessa variante (`voxel/voice.ts`). Parla solo su desktop, con il moai visibile, dopo l'intro e senza pausa; la nuvoletta è `aria-hidden`, perché lo stato a voce resta quello del bottone. Quando il moai non parla (telefoni, scena assente) il bottone di copia dice lui "Copied. Talk soon." | #393 |
| 2026-11-09 | Mentre aspetta, il moai fa la gomma (issue #393): dopo 10 s senza input, visibile, fermo e senza pausa, soffia una sola bolla rosa senza dire niente; la prossima solo dopo un nuovo input, e a 20 s si addormenta come prima (`IDLE_GUM_MS` in `voxel/motion.ts`) | #393 |
| 2026-11-10 | L'intro conta come vista solo quando è andata davvero: il flag di sessione si scrive alla fine della timeline GSAP (o delle lettere animate fino al sollevamento), non più all'avvio della pagina. Se GSAP arriva dopo la riserva CSS, o l'intro viene interrotta, il caricamento seguente la ripropone. | #404 |
| 2026-11-10 | Eliminato il moai sopra il footer su tablet e mobile (`MoaiGuest` in modalità peek): su telefoni e tablet nelle pagine interne non compare alcun moai, mentre su desktop resta fisso nell'angolo in basso a destra (`place="corner"`, solo a puntatore fine da 1024px in su) (issue #416). | #416 |
| 2026-11-09 | Le gag del moai (issue #393), solo su desktop e mai in pausa: scosso a destra e sinistra gli cade il pukao ("My pukao!", torna dopo 3 s), fatto girare due volte gli girano gli occhi ("Eight hundred years still, and now this."), sei clic in 2 s e si volta offeso per 4 s ("Hmph. Not talking to you."), una folata di rotellina gli fa starnutire (dalla rotellina, non dallo scroll: un salto a un'ancora non lo fa mai). Parla anche del resto del sito: tema scuro e chiaro, "Ciao!" una volta dopo il cambio di lingua (non al ricaricamento, e solo se è visibile all'arrivo), il codice Konami, l'achievement Explorer (tenuto per il moai che arriva dopo). Soglie in `voxel/gestures.ts`, pose in `voxel/motion.ts`, spunti dal sito in `voxel/moai-cues.ts`; lo scossone legge i `pointermove` accorpati (`getCoalescedEvents`), che Chromium unisce uno per frame | #393 |
| 2026-11-10 | Una riga di numeri grandi nell'About (issue #392), tra il testo e "In breve": €1M+, 20+, 450+, 40+, ciascuno con la sua etichetta sotto, sotto una riga sottile; il "+" nel blu dei link della banda. Tolta dalla card IPS la riga sui test | "una riga di numeri grandi, solo con fatti veri" |
| 2026-11-10 | Riferimenti (§ tabella iniziale): ai tre siti originali si aggiungono sebg.ch, macmillan.studio e andreas.vision, studiati per la hero il 2026-11-07 (scelta la direzione di andreas.vision) | i riferimenti erano solo in memoria e nella spec della hero, mancavano qui |
| 2026-11-11 | Immagini Open Graph (§8, issue #401): la composizione della hero in tema scuro per tutte le 16 immagini; la nuvola di pixel vera (`pixel-field/field.ts`, seme diverso per pagina) attorno a una radura con il titolo centrato (Instrument Sans 600, 72px, scende fino a 48px per stare in 3 righe; la metà curiosa della home in Instrument Serif corsivo) e la firma "Nome, ruolo" a 32px; il moai piccolo nell'angolo; tutto dentro il ritaglio quadrato centrale. Niente foto né screenshot | "hero ovunque", "voglio il tema dark" |
| 2026-11-11 | Animazione di entrata e uscita del bottone scroll UP su mobile: definite chiavi esplicite da/a con clip-path inset, translate e opacità nei keyframe back-in e back-out, garantendo interpolazione continua a scatti su tutti i browser mobili (issue #460) | richiesta dell'utente |
| 2026-11-11 | Il moai ha un'ombra a terra (issue #451): le celle del terreno sotto la base e una cella intorno (`moaiShadowCells()` in `voxel/moai.model.ts`), nel token trasparente `--moai-shadow` (chiaro e scuro) così scurisce la banda su cui poggia; nel 3D è un piano a terra che gira con il moai (trascinamento, sguardo, broncio) ma non salta né si inclina; le immagini Open Graph disegnano le stesse celle in isometrico (`isoShadow` in `voxel/iso.ts`) e `scripts/moai-image.mjs` le cuoce nel PNG dell'immagine fissa, così il bundle della pagina non porta codice dell'ombra (importarlo in `MoaiFigure` spezzava il chunk principale e costava un punto di Lighthouse) | "forse sarebbe da aggiungere una ombra al moai, in generale": senza ombra sembrava appoggiato su nulla; "l'ombra segue anche i movimenti? il moai non deve essere fluttuante" |
| 2026-11-11 | Il moai è il logo del brand (issue #334): nell'header il marchio testuale `edm.` lascia il posto al moai frontale monocromatico (`layout/moai-mark.ts`, SVG inline in `currentColor`, 20×32 px), lo stesso disegno della favicon generato da `scripts/favicon.mjs` (`logoPath()`; `scripts/favicon.test.mjs` fallisce se i due divergono); nome accanto, `aria-label`, area cliccabile e i cinque tap dell'easter egg invariati; `edm-style` e `DESIGN.md` aggiornati | "eseguire lo scambio di edm con il nuovo logo usato come favicon" |
| 2026-11-12 | CTA di contatto: le CTA principali (header "Contact me", home "Let's talk", prompt "Email me") rimandano al profilo LinkedIn anziché mailto: (`target="_blank"`, `rel="me noopener"`, `aria-describedby="new-tab"`), e il pulsante per copiare l'email (`CopyEmail`) viene rimosso dalla sezione contatti (issue #472) | richiesta dell'utente ("risolvi issue 472") |
| 2026-11-13 | Musica di sottofondo (issue #516): un ambient 8-bit originale e generativo (pad lenti di settime in re maggiore, campanelle sparse scelte a caso dalla pentatonica, eco lunga, nessuna melodia), spento a ogni caricamento e acceso solo dal bottone con l'altoparlante nell'header e nel menu (`layout/music-toggle.ts`, `aria-pressed`); player e brano sono un chunk lazy (`music/play.ts`, `music/song.ts`), si fermano con il bottone di pausa e con la scheda in background. Lo stato dura tra le navigazioni interne, non tra le visite: un browser non lo farebbe ripartire senza un nuovo click. Il budget del JS iniziale sale da 143 a 144 KB gzip: il bottone porta la home da 142,7 a 143,0 KB e `@defer` la porta a 143,5 (il runtime dei defer); scatta ancora se tornano entrambe le lingue (circa +6 KB) | "comporre una canzone simil pokemon 8bit da inserire come sottofondo mutato di default sul sito", poi "ambient senza melodia" |
| 2026-11-13 | Nuvola della hero: dimezzata la velocità di deriva del rumore aumentando il tempo di attraversamento dell'hero da 40 s a 80 s (`WIND_S = 80` in `pixel-field/field.ts`), per un movimento del vento più calmo, discreto e rilassante (issue #518) | richiesta dell'utente ("diminuisci velocia nuvole in hero") |
| 2026-11-13 | Coerenza del motion (issue #521): due grammatiche e niente in mezzo, `steps()` per il feedback piccolo (hover dei progetti ora solo CSS, cursore, etichetta della freccia) e i token `--ease-cover`/`--ease-arrive` per superfici e ingressi (tema, lingua, intro, hero); un solo keyframe globale `pixel-open` per case study e player card; la barra di lettura del blog anima `scale` invece di `width` e resta visibile con reduced motion; i salti della timeline di esperienza passano da ScrollSmoother; rimosso il reveal dei titoli di sezione (`effects/titles.ts`): un solo reveal per momento | audit `/impeccable` delle animazioni, poi "crea issue e poi fixala" |
| 2026-11-13 | Immagini dei progetti (issue #523): quando la cornice del cursore pixel aggancia il bottone "View ↗" il puntatore di sistema si nasconde sulla zona (`cursor: none` sul `.media`, ripristinato all'uscita, al `pointerleave` e nella cleanup), così il cursore è uno solo; e finché il mouse è dentro la cornice lo screenshot si sposta contro il mouse di al più 8 px (variabili `--px`/`--py` da `effects/work-hover.ts`, `translate` in CSS, scala 1,04 in hover perché i bordi non si vedano), solo desktop e mai con reduced motion | richiesta dell'utente ("il cursore snappa ma non il mouse effettivo", "un parallax che si muove con il mouse finchè dentro") |
| 2026-11-14 | Cambio pagina (issue #205): la view transition del router non fa più il cross-fade di default, quasi invisibile; l'header ha il suo `view-transition-name` e resta fermo, la nuova pagina sale sopra la vecchia dal bordo in basso (`clip-path`, 0,5 s su `--ease-cover`, come la tendina della lingua) e il titolo del progetto raggiunge il suo h1 con lo stesso ritmo; nulla cambia per il cerchio del tema e con reduced motion | issue #205, "poi passa alla 205" |
| 2026-11-14 | Cambio pagina (issue #322): il router precarica i chunk delle pagine quando il browser è libero (`core/idle-preload.ts`, non con Save-Data) e, se un cambio pagina dura oltre 200 ms, una barra di 4 px in `--accent-line` sul bordo inferiore dell'header avanza a gradini (`steps(16)`) fino all'arrivo della pagina, ferma con reduced motion, mai alla prima navigazione | benchmark dei siti di riferimento: la transizione (#205) fa da indicatore, la barra è solo la rete di sicurezza sulle reti lente |
| 2026-11-14 | Cambio pagina (issue #551): i titoli dei progetti (h3 in home, h1 nel case study) non hanno più un `view-transition-name`; il loro morph scorreva in verticale per 230–770 px sopra la pagina che sale, solo l'header resta nominato | "gli h3 dei progetti si muovono in verticale" |
| 2026-11-14 | Cambio pagina (issue #555): la nuova pagina sale come un foglio intero (`translate` 100% → 0) invece che da una finestra `clip-path`, così arriva prima il titolo; la vecchia si attenua a 0,2 sotto di essa. Da una pagina scrollata il clip mostrava prima il fondo della nuova pagina e lasciava strisce della vecchia (il bottone in fondo) | "c'è qualche flash in mezzo di componenti" |
| 2026-11-14 | Side quest: il porta-carte MagSafe lascia il sito (diventerà un prodotto in vendita, il repo resta privato) e al suo posto entra `risacca-mod`, la mod pubblica per The Binding of Isaac: Repentance, con uno sprite originale (il tacchino dei suoi tormentoni) al posto di `cardholder` | "togli la side quest del porta carta e sostituiscilo con risacca-mod" |
| 2026-11-19 | Hero (issue #593): uscendo con lo scroll, il testo svanisce nel primo quarto, la nuvola di pixel chiude la radura cella per cella entro il 60% mentre il vento accelera, poi nuvola e divisorio dell'hero si sgretolano insieme, dall'alto, fino all'header; il `--p` del divisorio dell'hero passa da `dissolve.ts` a `hero.ts`. Niente con reduced motion | "aggiungere animazione della hero allo scroll in basso" |
| 2026-11-19 | Hero (issue #593), più morbida: l'uscita segue lo scroll con circa un secondo di ritardo (`scrub: 1`), il testo svanisce entro il 40%, la nuvola chiude entro il 70% e il vento accelera di 3 celle al massimo; il `--p` del divisorio dell'hero ha un solo padrone (`hero.ts`, `dissolve.ts` lo salta) e un link a fuoco nel testo svanito lo rimostra (`:focus-within`) | "animazione tropo veloce" |
| 2026-11-25 | 404 (issue #632): il mostro `wild404` lascia il posto a Nutella, il chihuahua dell'utente, in voxel come il moai (modello simmetrico in `voxel/nutella.model.ts`, colori `--nutella-*`), con coda che scodinzola e testa che si inclina; Three.js solo quando è in vista, ferma con reduced motion e pausa, lo sprite `wild404` resta come ripiego senza WebGL. |
| 2026-11-25 | Indice del blog (issue #641): su desktop con puntatore fine (`>= 1024px`, `hover: hover`), le righe legate a un progetto mostrano a destra al passaggio o focus una miniatura 3:2 (`240px`, bordo 2px e ombra netta 4px, immagine o sprite) che segue leggermente il puntatore tramite `effects/blog-preview.ts`; nascosta su mobile e ferma con reduced motion. |
| 2026-11-25 | Micro-feedback copia e cucitura footer (issue #642): `burstPixels()` (`motion/pixel-burst.ts`) fa saltare sei pixel da 8px (`--px-1`..`--px-6`) in `steps(3)` sui pulsanti di copia del blog; le pagine interne montano `FooterSeam` (`PixelDissolve` sopra il footer scuro) dietro `@defer (when innerPage())`, formata allo scroll e ferma con reduced motion; `INITIAL_JS_BUDGET` 146 → 148 KB (146.7 KB sotto i 150 KB di §12). |
| 2026-11-25 | Indice case study e barra lettura mobile (issue #643): su desktop (`>= 1024px`) i quattro nodi 8×8 di `nav.toc` sono uniti da una traccia tratteggiata e da un filo `--accent-line` scalato con `tocProgress()`, con i nodi superati accesi (`.is-passed`) e il nodo attivo a scatti `steps(2)`; sotto `1024px` compare una barra di lettura sticky da 2 px sotto l’header (`data-sticky`). |
| 2026-11-25 | Anteprima "Progetto successivo" nei case study (issue #644): il link in fondo al case study diventa una card a tutta larghezza con titolo, risultato, cornice 3:2 in dither `appDepixelate` (o sprite), `data-snap-zone` per il cursore pixel, sollevamento a 2 passi in hover e reveal in scrub con `effects/case-next.ts`. |
| 2026-11-25 | Diagrammi architetturali a scatti nei case study (issue #645): `CaseDiagram` (`pages/case-study/case-diagram/`) con toggle a due stati `aria-pressed`, schema SVG su griglia 8px (`crispEdges`) e righe impilate a tutta larghezza; i dati bilingui vivono in `diagrams.ts` dentro il chunk lazy dei case study per lasciare invariato il bundle iniziale. |
| 2026-11-25 | 404 (issue #639): Nutella passa a `NutellaFigure` con immagine statica quadrata (`scripts/nutella-image.mjs`) finché non è disegnata la scena 3D e come unico ripiego (niente più sprite `wild404`, né Three.js con reduced motion/reduced data), posa a scatti a 12 fps (`voxel/nutella.motion.ts`) con raffiche di scodinzolio, battito di ciglia, scatti alle orecchie, stati legati alle voci del menu (`eager`, `curious`, `down`), salto d'arrivo, abbaio al clic (`Nutella used Bark!`), sguardo verso il puntatore su desktop, piattaforma pixel e slot da 240 px da `md`. | "crea issue e fixa tutti" |
| 2026-11-25 | 404 (issue #647): rimosso il saltello CSS continuo (`@keyframes idle`) su `.foe`, resa continua l'ombra a terra di Nutella sotto torso e zampe (`nutellaShadowCells`, `y <= 4`) e centrata la piattaforma `.foe::before` su zampe e ombra (`left: 20%; top: 58%; width: 76%; height: 44%`). | "elimina il saltello continuo, la ombra non è allineata bene" |
| 2026-11-27 | Il moai saluta (`wave`) la prima volta che il visitatore lo vede a schermo, una sola volta per visitatore (`localStorage`), invece che a ogni caricamento dopo l'intro anche fuori vista (issue #670). |
| 2026-11-27 | Mentre il moai si scompone in About, quello che resta viene tagliato al bordo inferiore di About che sale (`--moai-seam` sul `.body`, scena e immagine), così non si disegna mai sopra Esperienza (issue #672). |
| 2026-11-27 | Il taglio del moai al bordo di About si calcola dalla posizione di scroll del trigger e dalla geometria della pagina, non da `getBoundingClientRect`: sotto lo smooth scroll i box erano quelli del frame prima e il moai restava qualche pixel sotto il bordo (issue #674). |
| 2026-11-28 | Il moai non viene più tagliato al bordo di About: quando il piede di About arriva ai suoi piedi si ferma lì e sale con About mentre si scompone (`--moai-y`), senza `clip-path`. L'ombra resta intera finché si vede almeno una riga, in uscita e in entrata, e sparisce solo nel gap (issue #676). |
| 2026-11-28 | Il saluto del moai parte quando almeno metà del moai è a schermo (non al primo pixel) e porta con sé il fumetto «Ciao!» / «Hello!», sempre una sola volta per visitatore; gli e2e partono come visitatori già salutati (opzione `moaiWaved` di `e2e/fixtures.ts`) (issue #682). |
| 2026-12-07 | Budget JS iniziale (issue #722): `scripts/postbuild.mjs` segue anche gli `import` statici ES dei chunk iniziali (`staticImports()` in `scripts/postbuild-helpers.mjs`) così i chunk condivisi omessi da `index.html` con `preloadInitial: false` vengono sempre contati; il reale JS iniziale della home è 142.1 KB gzip (circa 142,7 KB con Angular 22.3) e `INITIAL_JS_BUDGET` passa da 75 a 146 KB (sotto i 150 KB di §12). |
| 2026-12-08 | Pulizia e riuso (ponytail audit, issue #758): rimossi `.prettierrc`/`prettier`, code/template morti (`twinkle`, `Palette.dot`, reazione `copy`, `case.notFound`, `Project.sprite`/`SPRITES.crossword`, `game-start.ts`, `LinkedinMark`, `watchPause`), usati strumenti nativi (`npm version`, `gh release create --generate-notes`, `import.meta.main`/`dirname`) e estratti helper condivisi (`pointerDrift`, `shadowCells`, `voxel-scene.ts`, `scripts/voxel-images.mjs`, `CopyButton`, classi comuni in `styles/_base.scss`). |
| 2026-12-19 | Copertine in pixel art nel blog (issue #842): `scripts/blog.mjs` incorpora `cover.png` di ogni articolo come `data:` URI con dimensioni in celle (`ArticleCover`) e ferma il build se manca o non è un PNG valido; il componente `BlogCover` (`pages/blog/blog-cover.ts`) le mostra sempre visibili in indice e intestazione articolo su `--cover-bg` con `image-rendering: pixelated` e multipli interi, sostituendo `.post-preview` e rimuovendo `effects/blog-preview.ts`. |
| 2026-12-19 | Schermate nei case study e tinte per progetto (issue #841): `ProjectImage` supporta ritagli mobile (`mobileSrc`, `mobileWidth`, `mobileHeight`) serviti con `<picture>`, `CaseStudyBody` accetta `shots` posizionati in `context`, `architecture`, `decision:<n>` o `outcome`; `CaseShotFigure` (`pages/case-study/case-shot/`) li mostra con `appDepixelate` lazy (solo il lead resta `priority`), strisce orizzontali con `scroll-snap` e `role="region"` focalizzabile solo se strabordano, e margine destro libero per il moai. Ogni progetto applica una tinta chiara/scura (`--tint-apexflow`, `--tint-pokeverba`, `--tint-wedding`) dietro `.intro` e le cornici; `projectMarkdown` include le didascalie. |
| 2026-12-19 | Progetti in grande in home (issue #843): rimossa la ripetizione tra `result` e `summary` di ApexFlow (EN/IT); `WorkList` mostra nome a scala display più grande di `#work > h2`, risultato, ruolo e azioni (tolti `summary` e `stack` dalle card), schermata full-bleed su telefono con `<picture>` e `mobileSrc`, ApexFlow a tutta larghezza su desktop sotto il testo; `effects/work-hover.ts` sostituisce l’inclinazione `rotationX` con una crescita `scale` legata allo scroll senza pin (su telefono e lead desktop). |
| 2026-12-10 | Scoperta da motori e agenti (issue #790): feed Atom del blog per lingua (`/en/feed.xml`, `/it/feed.xml`) linkato nell'head di ogni pagina, IndexNow inviato da un plugin Netlify locale dopo ogni deploy di produzione (chiave in `scripts/indexnow.mjs`, file alla radice), `publisher` nel JSON-LD di `Blog` e `BlogPosting`. |
| 2026-12-12 | Side quest: busywork (plugin pubblico per Claude Code, con un post sul blog) prende il posto dei bot Telegram, l'unica scheda senza repository da aprire; restano tre schede. Il testo racconta una faccenda concreta che toglie, non un elenco di funzioni, e niente sull'adozione; il sottotitolo passa a «from game mods to 3D-printed parts» (issue #834) | verdetto del consiglio e scelta dell'utente |
| 2026-12-12 | Ordine delle side quest: mod di Risacca, busywork, portaoggetti. Sul telefono la prima scheda è spesso l'unica vista, e busywork lì aggiungeva un segnale sull'AI nel posto più esposto; la mod segue il sottotitolo e il mondo a tema gioco del sito, busywork resta al centro sul desktop e si affaccia sul telefono (issue #836) | verdetto del consiglio e scelta dell'utente |
| 2026-12-24 | Un tempo massimo per ogni job dei workflow, con un test che lo richiede (issue #866) | un job WebKit fermo un'ora sull'installazione dei pacchetti ha bloccato la PR #857 |
| 2026-12-24 | «Contact me» / «Scrivimi» di nuovo in barra su telefono e tablet, contornato e alto 44px; sotto 352px di spazio (contati in em) passa nel pannello del menu, mai in entrambi (issue #853) | richiesta dell'utente dopo il confronto con i siti di Awwwards; contornato perché quello pieno affollava la barra (issue #468) |
| 2026-12-24 | Diagramma dei case study fermo sotto l'header mentre scorrono i passi, con il blocco del passo letto acceso; ApexFlow conta le righe inviate al browser con 10, 1.000 e 10.000 righe in tabella e pagine da 10 (issue #854) | richiesta dell'utente |
| 2026-12-24 | «Come è fatto questo sito» sotto gli strumenti: i controlli che la CI impone davvero e il link all'articolo, anche nella copia Markdown; l'articolo passa da 95 a 90 come `lighthouserc.json` (issue #855) | richiesta dell'utente |
| 2026-12-24 | Nuvola di pixel da modellare e salvare in PNG nella scheda «Pausa» di Press start (issue #856) | richiesta dell'utente |
| 2026-12-24 | Guardie nate da una retrospettiva: suite Chromium e `npm audit` prima del push, audit giornaliero su `devel`, errori della CI stampati tutti insieme, soglia Lighthouse dei testi confrontata con `lighthouserc.json`, `npm run look`, dettagli di `CLAUDE.md` spostati nei docs (issue #860, #861, #862, #863, #864, #865) | richiesta dell'utente |
| 2026-12-24 | Playwright 1.66.1 (Firefox 162), unico aggiornamento durante la pausa della #824, e fine della quarantena per `/it/work/wedding-3d-invite` (issue #780) | il Firefox precedente andava in crash con il cambio di tema e axe: 15 volte su 39, ora 0 |
| 2026-12-24 | «Come è fatto questo sito» diventa una sezione a sé su banda pastello tra strumenti e contatti: un quadratino scende con lo scroll e apre tre cancelli, uno per controllo; testi invariati (issue #882) | richiesta dell'utente: sembrava buttata lì |
| 2026-12-24 | Strumenti in homepage riallineati all'uso reale: Kendo UI, Jest, ESLint e Git tra quelli di ogni giorno; «In altri lavori» al posto di «In produzione», con gli strumenti di tesi e agenzia; Three.js, Vitest, Playwright e Docker tra i progetti personali; fuori Flutter, Supabase, Node.js e MCP (issue #325) | richiesta dell'utente: l'elenco non rispecchiava il lavoro quotidiano |
| 2026-12-24 | Il sottotitolo degli strumenti dice dove li uso (lavoro di ogni giorno, tesi e agenzia web, progetti personali) e non più quanto (issue #325) | con «In altri lavori» i livelli non seguono più la frequenza |
| 2026-12-25 | Sul telefono l’immagine principale di ogni progetto (home e case study) mostra la schermata intera, non un ritaglio; per l’invito di nozze una composizione di tre schermate da telefono | i ritagli sembravano solo uno zoom e non facevano capire il prodotto |
| 2026-12-25 | Privacy completata con destinatari, base giuridica, conservazione e trasferimenti per hosting ed email (issue #932); licenze di librerie e font pubblicate in `/licenses.txt`, codice sotto MIT, testi e immagini riservati (issue #933) | «fixa tutto» dopo l'analisi legale del sito |
