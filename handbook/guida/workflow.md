# Workflow e CI

## Branch

```mermaid
gitGraph
  commit id: "master (live)"
  branch devel
  commit id: "lavoro raccolto"
  branch feat/123-topic
  commit id: "modifica"
  checkout devel
  merge feat/123-topic
  checkout master
  merge devel id: "release"
```

- Ogni problema diventa prima una issue; il branch ne porta il numero (`fix/<n>-topic`).
- Ogni modifica ha il suo branch da `devel`, con un prefisso che dice cos'è: `feat/`, `fix/`, `docs/`, `chore/`, `ci/`, `test/`, `refactor/`, `perf/`, `style/`, `build/`. Un hook `pre-push` e la CI lo verificano (`scripts/branch-name.mjs`).
- Mai commit diretti su `devel` o `master`.
- `devel` raccoglie il lavoro; una pull request `devel` → `master` lo porta online, con un merge commit per tenere la storia.

## Dalla modifica al merge

`npm run ship -- --title "…" --body-file <file>` si ferma se un documento cita ancora un testo tolto dal sito, lancia `npm audit` e, se è cambiato un template o un testo, tutta la suite Chromium (aspettando che la porta 4300 sia libera); poi fa push, apre la pull request verso `devel`, aspetta tutti i controlli di GitHub Actions e fa il merge commit solo se passano. Se qualcosa fallisce stampa test, errore e riga di ogni job rosso (`npm run ci:failures -- <pr>`). Se nel frattempo la pull request entra in conflitto con `devel`, si ferma subito e indica il comando per risolverlo. Una CI rossa si corregge sul branch, non si fa mai il merge. Su `devel` e `master` una regola del repository richiede il controllo `CI ok`, e l'auto-merge è attivo: `gh pr merge <n> --auto --merge` lascia che GitHub faccia il merge da solo quando la CI passa.

## La CI

Il workflow `.github/workflows/ci.yml` cancella le run superate sullo stesso branch o pull request (`concurrency`) e adatta i job in base all'evento e ai file toccati (`Detect Changes`, `scripts/ci-changes.mjs`). Tutti i workflow del repository definiscono un blocco `concurrency` (con `github.ref`, mai `github.event.*`, nel `group`; controllato da `scripts/workflow-concurrency.test.mjs`): quelli di verifica annullano le run superate, mentre `release.yml`, `repos.yml` e `triage.yml` usano `cancel-in-progress: false` per mettersi in coda senza interrompersi a metà. Le pull request di sola documentazione saltano `npm ci`, build, E2E e Lighthouse; i merge su `devel` o `master` eseguono solo controlli e build (la suite completa resta avviabile a mano via `workflow_dispatch`). I browser Playwright sono messi in cache per versione del pacchetto, non per l'intero `package-lock.json`. Ogni job ha un `timeout-minutes`, almeno il doppio della durata più lunga vista: un runner bloccato fallisce in minuti, non dopo le 6 ore predefinite di GitHub (`scripts/workflow-timeouts.test.mjs`).

| Job | Cosa fa |
|---|---|
| Detect Changes | classifica evento e file toccati (`scripts/ci-changes.mjs`) per saltare i job non necessari |
| Lint & Unit Tests | nome del branch, lint, Vitest, test degli script e `npm audit` sul codice; controllo rapido su sola documentazione (senza `npm ci`) |
| Build | il build completo, pubblicato come artifact per i job successivi |
| Lighthouse CI | performance mobile sul build, diviso in 2 shard (`scripts/lhci.sh --shard`) |
| E2E | Chromium, Firefox, Android, WebKit, iPhone, divisi in shard bilanciati |
| E2E Changed | ripete 5 volte le spec cambiate dalla pull request, in parallelo per motore browser |
| CI ok | passa solo se tutti i job sopra sono passati o saltati: è l'unico controllo obbligatorio per il merge, così GitHub lo aspetta anche con l'auto-merge |
| Docs | controllo dei dati sensibili e `mkdocs build --strict`; da `master` pubblica questo handbook su GitHub Pages |

## Sicurezza e manutenzione

- **`npm audit`** gira ogni giorno sul lockfile di `devel` (`.github/workflows/deploy-check.yml`): un avviso nuovo si scopre lì, non in una pull request che non c'entra.
- **Dependabot** (`.github/dependabot.yml`) apre ogni settimana una pull request verso `devel` per le dipendenze npm e una per le GitHub Actions, raggruppate. Fino a marzo 2027 gli aggiornamenti di versione sono in pausa (`open-pull-requests-limit: 0`, #824); quelli di sicurezza arrivano comunque. Il controllo del nome del branch salta i suoi; per il resto passa dalla stessa CI e va in merge quando `CI ok` è verde.
- **CodeQL** gira con la configurazione di default di GitHub.
- **Review di Claude** (`.github/workflows/claude-review.yml`): su ogni pull request, se esiste il secret `CLAUDE_CODE_OAUTH_TOKEN`, commenta solo ciò che la CI non vede (logica, sicurezza, accessibilità da tastiera, prestazioni, docs rimasti indietro), con `file:riga` per ogni rilievo. Senza il secret il job lo segnala e si chiude.

Per un fallimento in CI: `gh run download <run-id>` scarica i `test-results`; si leggono i passi e le durate dal `trace.zip` prima di cambiare qualcosa, e si corregge la causa invece di rilanciare finché diventa verde.

## Release

Quando `devel` è pronto, la pull request verso `master` va online dopo un sì esplicito. Le issue risolte su `devel` si chiudono con quel merge.
