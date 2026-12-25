# Test e qualità

## I livelli

| Livello | Strumento | Cosa copre |
|---|---|---|
| Lint | ESLint (typescript-eslint `strictTypeChecked`, angular-eslint, a11y dei template) | zero warning, gira anche in `pre-commit` |
| Unit | Vitest | le funzioni pure e i componenti, con `testProviders()` per i TestBed |
| Script | `node --test scripts/*.test.mjs` | build, postbuild e controlli |
| E2E | Playwright | Chromium, Firefox, WebKit, Android e iPhone emulati |
| Accessibilità | axe dentro gli e2e | WCAG 2.2 AA in entrambi i temi |
| Tastiera | `e2e/keyboard.spec.ts` | percorre con Tab ogni tipo di pagina e fallisce su una fermata fuori schermo, senza anello di focus o senza nome, o se il footer non si raggiunge |
| Prestazioni | Lighthouse CI | mobile, performance ≥ 0.90 |

Gli e2e partono dal sito buildato, su un server dedicato alla porta 4300 che si ferma se la porta è occupata: di solito è un'altra suite in corso, quindi si aspetta che finisca. Saltano l'intro e spengono lo smooth scroll (`e2e/fixtures.ts`), e dopo ogni navigazione aspettano che non ci siano più effetti in attesa.

## Mentre si lavora

- Esegui solo il test toccato (un file, `--project=chromium`); `npm run verify` resta il controllo finale.
- `npm run look -- <pagina> [selettore]` fotografa quel punto del sito buildato a 390 e 1280px nei due temi, in un solo foglio dentro `test-results/`; di una sezione più alta dello schermo mostra l'inizio.
- Giudica ogni controllo dal suo exit code, non dall'output: in `a && b` un `a` che fallisce salta `b` senza dire nulla.
- Prima di cambiare un template, cerca negli e2e gli attributi e i testi che cambi.
- Un controllo nuovo o cambiato (pulsante, link, dialog, toggle) arriva con un e2e che lo raggiunge e lo usa da tastiera tramite `getByRole` e il suo nome accessibile: axe trova solo i problemi statici. Un nuovo tipo di pagina va nella lista di `e2e/keyboard.spec.ts`.

## Lezioni dai test instabili

Un test instabile con una issue aperta può avere il tag `@quarantine`: i job e2e bloccanti e le run locali lo saltano, e il job `e2e-quarantine` lo esegue a parte senza bloccare `CI ok` (#823). Il tag si toglie nella pull request che lo corregge.

`CODING_STANDARDS.md` raccoglie le regole nate da fallimenti reali. Alcune:

- Un test su una finestra di tempo non deve dipendere da quanto è veloce Playwright: `locator.click()` aspetta la stabilità, circa mezzo secondo in WebKit in CI. Meglio `page.mouse.click` su una posizione misurata.
- Che un'animazione su canvas giri si verifica contando i disegni, non confrontando i pixel: WebKit in CI disegna la home a circa 4 frame al secondo.
- Una scadenza garantita dal CSS va garantita anche quando subentra GSAP, perché il suo lag smoothing rallenta l'orologio quando il main thread è occupato.
- Ogni fallimento arrivato in CI si chiude con la correzione della causa **e** una guardia automatica.

## Misurare un test instabile

`npm run e2e:repeat -- 20 e2e/menu.spec.ts --project=android` ripete un test e stampa, per ogni browser, esiti, durata minima, mediana e massima, e il primo errore. In locale i trace dei test falliti restano in `test-traces/` anche dopo i lanci successivi (gli ultimi 20) e si aprono con `npx playwright show-trace <file>`.

## Scansione settimanale

Un test instabile che passa al retry non blocca nessuna PR, e di solito si scopre solo quando un giorno cade due volte di fila. Per questo ogni shard E2E salva, anche quando è verde, l'elenco dei test caduti al primo tentativo (`first-failures-*`, dal reporter JSON di Playwright). Ogni lunedì `.github/workflows/flaky-scan.yml` raccoglie gli ultimi 7 giorni con `scripts/flaky.mjs`. Scarta le cadute nelle PR che modificano lo spec stesso, e per ogni test caduto in almeno 2 run apre una issue, o la commenta se c'è già. Si lancia anche a mano da Actions, oppure in locale con `node scripts/flaky.mjs scan 7`.
