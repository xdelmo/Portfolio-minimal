# Architettura

Il sito è un'applicazione Angular che non gira mai su un server: al build ogni pagina viene renderizzata in HTML statico per ciascuna lingua, poi idratata nel browser.

## Dal sorgente al deploy

```mermaid
flowchart LR
  A[content.en.ts<br/>content.it.ts] --> B[ng build<br/>prerender]
  M[blog/*.md] --> G[scripts/blog.mjs] --> B
  R[GitHub API] --> P[scripts/public-repos.mjs] --> B
  X[messages.it.xlf] --> B
  B --> D["dist/portfolio/browser/{en,it}"]
  D --> S[scripts/postbuild.mjs]
  S --> N[sitemap, robots, _headers,<br/>_redirects, llms.txt, Markdown, feed Atom]
  N --> L[Netlify]
```

1. **Generazione** (`npm run generate`, eseguito da build, start, verify e `npm install`): `scripts/blog.mjs` trasforma i post Markdown in un modulo TypeScript, `scripts/public-repos.mjs` chiede a GitHub quali repository sono pubblici.
2. **Build**: `ng build` prerenderizza entrambe le lingue in `dist/portfolio/browser/en` e `/it`.
3. **Post-build**: `scripts/postbuild.mjs` legge le pagine prerenderizzate e scrive sitemap, `robots.txt`, gli header (CSP inclusa), le rewrite per i case study, `llms.txt`, una copia Markdown di ogni pagina, un feed Atom del blog per lingua e il file della chiave IndexNow. Dopo ogni deploy di produzione (mai sulle anteprime) il plugin Netlify locale `netlify/plugins/indexnow` manda a IndexNow tutti gli URL della sitemap; se l’invio fallisce lo scrive nel log e il deploy resta valido.
4. **Deploy**: Netlify serve la cartella statica e applica i redirect di `netlify.toml`.

## Struttura del codice

| Cartella | Cosa contiene |
|---|---|
| `src/app/core/` | logica pura e testata (tema, lingua, SEO) con servizi sottili attorno |
| `src/app/content/` | i contenuti per lingua, i post del blog e i file generati |
| `src/app/pages/`, `sections/`, `layout/` | pagine, sezioni della home, header e footer |
| `src/app/motion/` | il caricatore di GSAP, la direttiva `[appMotion]` e gli effetti |
| `src/app/pixel-field/`, `pixel-dissolve/`, `depixelate/`, `voxel/` | la nuvola di pixel, le cuciture tra sezioni, il reveal delle immagini, il moai 3D |
| `src/app/music/` | la musica di sottofondo a 8 bit (Web Audio) |
| `src/app/game/` | l'easter egg «Press start» |
| `src/styles/` | token di colore, breakpoint, font |
| `scripts/` | build, postbuild, controlli e i loro test |
| `e2e/` | i test Playwright |

## Principi

- **La logica che può rompersi vive in funzioni pure** accanto a servizi sottili: `core/theme/theme.service.ts`, `core/i18n/locale.ts`, `core/seo/seo.ts` hanno test unitari, i servizi si limitano a collegarle ad Angular.
- **Un solo sorgente per ogni contenuto**: pagine, Markdown per gli agenti, `llms.txt` e immagini Open Graph nascono dagli stessi file.
- **Tutto ciò che è pesante è lazy**: GSAP, Three.js, il player card, la musica e i contenuti di ogni lingua sono chunk separati.
- **Ogni regressione arrivata in CI lascia una guardia**: una regola di lint, un test o un controllo in uno script.

## Netlify

`netlify.toml` gestisce:

- il redirect di lingua su `/`, che rispetta il cookie `nf_lang` scritto dal selettore di lingua;
- i 301 verso il dominio canonico e dai vecchi URL del sito Gatsby;
- le pagine 404 per lingua.

`_redirects`, generato al build, aggiunge rewrite 200 così le pagine interne senza barra finale (`/work`, i case study e gli articoli) rispondono al loro URL canonico, senza un 301 in più.

## Pagine

- `/` — home con progetti in evidenza (`featured`), chi sono, esperienza, side quest, strumenti, come è fatto questo sito e contatti.
- `/work` — elenco completo dei progetti: case study sopra (Griglia o Lista con anteprima su desktop) e archivio compatto delle side quest sotto, con filtri per tipo.
- `/work/:slug` — singolo case study con diagramma a gradini e schermate del prodotto.
- `/blog` e `/blog/:slug` — articoli tecnici con feed Atom.
- `/privacy` e pagine `404` per lingua.
