---
title: Tre piccoli test che proteggono i workflow GitHub Actions
description: Tre test Node senza dipendenze individuano injection negli script, job senza timeout e workflow senza concurrency su ogni workflow di questa repository in meno di 100 ms.
date: 2026-12-25
---
Puoi mantenere puliti i workflow GitHub Actions senza installare un linter YAML o un’action di terze parti. Questa repository protegge ogni file di workflow con tre semplici script `node:test`: uno blocca le interpolazioni `${{ }}` non sicure nei passi `run:`, uno richiede `timeout-minutes` su ogni job e uno richiede un blocco `concurrency:` che eviti `github.event.*` nel `group`. Insieme girano in meno di 100 ms sul mio portatile, senza dipendenze esterne.

## Perché scrivere test invece di fidarsi della review?

Una regola scritta in una guida funziona finché la prossima modifica urgente non la salta. Un test in `npm run test:scripts` fallisce sulla pull request prima che il workflow giri su una release o si blocchi su un runner.

Ogni guardia in questa repository è nata da un caso reale:

| Guardia | Regola verificata | Origine reale |
| --- | --- | --- |
| `workflow-inputs` | Nessun `${{ }}` controllato dal chiamante in `run:` | Input di dispatch interpolato in `release.yml` (issue #627) |
| `workflow-timeouts` | Ogni job imposta `timeout-minutes` | Un job WebKit è rimasto fermo circa un’ora su un’installazione di sistema, finché non è stato annullato a mano (issue #866) |
| `workflow-concurrency` | Ogni workflow definisce `concurrency:` in modo sicuro | `release.yml`, `repos.yml` e `triage.yml` ne erano privi (issue #901, #907) |

## Come blocchi la script injection in GitHub Actions?

Non inserire mai `inputs.*`, `github.event.*` o `github.head_ref` dentro una riga di shell. Passali come valore intero di una chiave di `env:` e poi leggi `"$VAR"` in bash. Due chiavi sono esse stesse script, quindi non devono mai riceverli: `run:` e l’input `script:` di `actions/github-script`.

`scripts/workflow-inputs.test.mjs` analizza ogni file `.yml` e `.yaml` in `.github/workflows/`:

```js
const UNTRUSTED = /\$\{\{[^}]*\b(inputs\.|github\.event\b|github\.head_ref)/;
const MAPPING = /^\s*-?\s*(?!(?:run|script):)[A-Za-z_][\w-]*:\s*\$\{\{[^}]*\}\}\s*$/;

export function scriptLines(yaml) {
  return yaml
    .split('\n')
    .flatMap((line, i) => (UNTRUSTED.test(line) && !MAPPING.test(line) ? [`${i + 1}: ${line.trim()}`] : []));
}
```

Cattura righe come `run: echo "${{ github.event.issue.title }}"` e `ARGS="--bump ${{ inputs.bump }}"`, mentre permette `BUMP: ${{ inputs.bump || 'auto' }}` e `if: ${{ github.event.pull_request.merged }}`.

## Come eviti che un runner bloccato fermi una PR per 6 ore?

GitHub Actions usa 6 ore come timeout predefinito. Impostare `timeout-minutes` su ogni job trasforma un runner bloccato in un fallimento rapido.

Il limite è servito il giorno dopo averlo messo. Sulla PR #918 lo shard `WebKit (1/3)` ha impiegato circa 19 minuti nella preparazione prima che partisse Playwright. Avendo `timeout-minutes: 20`, il job si è fermato a 20 minuti e 16 secondi invece di tenere bloccata la pull request per ore. Rilanciando solo quello shard, è tornato verde in meno di 5 minuti.

`scripts/workflow-timeouts.test.mjs` divide la sezione `jobs:` per nome del job e segnala quelli privi di `timeout-minutes: <n>` a livello job (o di `uses:` per un workflow riutilizzabile):

```js
function jobsWithoutTimeout(yaml) {
  const jobs = yaml.slice(yaml.search(/^jobs:/m)).split(/^(?= {2}[\w-]+:\s*$)/m).slice(1);
  return jobs
    .filter((job) => !/^ {4}(timeout-minutes: \d+|uses: .+)$/m.test(job))
    .map((job) => job.match(/[\w-]+/)[0]);
}
```

Un timeout messo solo su un singolo step non basta a far passare il controllo.

## Come imponi `concurrency` su tutti i workflow?

I workflow di verifica devono annullare le run superate sullo stesso branch (`cancel-in-progress: true`). Quelli che rilasciano, etichettano o chiamano hook esterni devono invece lasciar finire la run in corso (`cancel-in-progress: false`), così una nuova non la ferma a metà.

In questa repository mancava il blocco `concurrency:` su `release.yml`, `repos.yml` e `triage.yml`. Una volta aggiunto, `scripts/workflow-concurrency.test.mjs` ha fissato la regola su ogni workflow:

```js
function concurrencyIssues(yaml) {
  const match = /^concurrency:\s*\n((?: {2}.*\n?)*)/m.exec(yaml);
  if (!match) return ['missing concurrency block'];
  const block = match[1];
  const issues = [];
  const group = /^ {2}group:\s*(.+)$/m.exec(block);
  if (!group) issues.push('missing group');
  else if (/\bgithub\.event\./.test(group[1])) issues.push('group uses github.event.*');
  if (!/^ {2}cancel-in-progress:\s*(?:true|false|\$\{\{[^}]+\}\})\s*$/m.test(block)) {
    issues.push('missing cancel-in-progress');
  }
  return issues;
}
```

Il caso con espressione (`\$\{\{[^}]+\}\}`) serve perché `claude-review.yml`, un workflow poi rimosso, usava `cancel-in-progress: ${{ github.actor != 'dependabot[bot]' }}`. Una guardia che accettasse solo `true` o `false` l’avrebbe respinto.

## Quali sono i limiti di queste guardie?

Controllano la struttura, non tutta la semantica YAML: un’indentazione molto diversa o degli alias YAML le ingannerebbero. La guardia sull’injection inoltre legge una riga alla volta e conosce solo i contesti del suo pattern: un’espressione divisa su due righe le sfugge. Per una repository piccola con indentazione uniforme a 2 spazi, questo compromesso è più semplice che mantenere una dipendenza dedicata al parsing YAML. Ogni guardia include anche un auto-test con YAML sintetico errato, così se si rompe la regola principale un test fallisce, invece di passare in silenzio.

Un auto-test copre solo i casi a cui hai pensato. Controllando questo post sul codice sono emersi due buchi. La guardia sull’injection accettava `run: ${{ github.event.comment.body }}`, e lo stesso sotto `script:`, perché l’espressione era il valore intero di una chiave. E le pull request che toccano solo i docs o un altro workflow lanciavano una lista di test scritta a mano, dove mancava la guardia sulla concurrency. Ora `run:` e `script:` non sono mai chiavi ammesse e la lista è un glob: `scripts/workflow-*.test.mjs`.

I tre file si trovano in `scripts/` dentro [xdelmo/Portfolio-minimal](https://github.com/xdelmo/Portfolio-minimal) e girano su ogni pull request verso `devel` o `master`, comprese quelle di soli docs.
