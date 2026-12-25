---
title: Tre piccoli test che proteggono i workflow GitHub Actions
description: Tre test Node senza dipendenze individuano injection negli script, job senza timeout e workflow senza concurrency su ogni workflow di questa repository in circa 100 ms.
date: 2026-12-25
---
Puoi mantenere puliti i workflow GitHub Actions senza installare un linter YAML o un’action di terze parti. Questa repository protegge ogni file di workflow con tre semplici script `node:test`: uno blocca le interpolazioni `${{ }}` non sicure nei passi `run:`, uno richiede `timeout-minutes` su ogni job e uno richiede un blocco `concurrency:` che eviti `github.event.*` nel `group`. Insieme girano in circa 100 ms senza dipendenze esterne.

## Perché scrivere test invece di fidarsi della review?

Una regola scritta in una guida funziona finché la prossima modifica urgente non la salta. Un test in `npm run test:scripts` fallisce sulla pull request prima che il workflow giri su una release o si blocchi su un runner.

Ogni guardia in questa repository è nata da un caso reale:

| File | Regola verificata | Origine reale |
| --- | --- | --- |
| `scripts/workflow-inputs.test.mjs` | Nessun `${{ }}` controllato dal chiamante in `run:` | Input di dispatch interpolato in `release.yml` (issue #627) |
| `scripts/workflow-timeouts.test.mjs` | Ogni job imposta `timeout-minutes` | Il limite di default di GitHub è 6 ore; PR #918 si è fermata a 20 min |
| `scripts/workflow-concurrency.test.mjs` | Ogni workflow definisce `concurrency:` | `release.yml`, `repos.yml` e `triage.yml` ne erano privi (issue #901, #907) |

## Come blocchi la script injection in GitHub Actions?

Non inserire mai `inputs.*`, `github.event.*` o `github.head_ref` dentro una riga di shell. Passali come valore intero di una chiave (per esempio `env:`) e poi leggi `"$VAR"` in bash.

`scripts/workflow-inputs.test.mjs` analizza ogni file `.yml` e `.yaml` in `.github/workflows/`:

```js
const UNTRUSTED = /\$\{\{[^}]*\b(inputs\.|github\.event\.|github\.head_ref)/;
const MAPPING = /^\s*-?\s*[A-Za-z_][\w-]*:\s*\$\{\{[^}]*\}\}\s*$/;

export function scriptLines(yaml) {
  return yaml
    .split('\n')
    .flatMap((line, i) => (UNTRUSTED.test(line) && !MAPPING.test(line) ? [`${i + 1}: ${line.trim()}`] : []));
}
```

Cattura righe come `run: echo "${{ github.event.issue.title }}"` e `ARGS="--bump ${{ inputs.bump }}"`, mentre permette `BUMP: ${{ inputs.bump || 'auto' }}` e `if: ${{ github.event.pull_request.merged }}`.

## Come eviti che un runner bloccato fermi una PR per 6 ore?

GitHub Actions usa 6 ore come timeout predefinito. Impostare `timeout-minutes` su ogni job trasforma un runner bloccato in un fallimento rapido.

Sulla PR #918 di questa repository, lo shard `WebKit (1/3)` ha impiegato circa 19 minuti nella preparazione prima che partisse Playwright. Avendo `timeout-minutes: 20`, il job si è fermato a 20 minuti e 16 secondi invece di tenere bloccata la pull request per ore. Rilanciando solo quello shard, la run è tornata verde in meno di 5 minuti.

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

I workflow di verifica devono annullare le run superate sullo stesso branch (`cancel-in-progress: true`). Quelli che pubblicano, etichettano o chiamano hook esterni devono invece mettersi in coda (`cancel-in-progress: false`), così non si interrompono a metà.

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

Il caso con espressione (`\$\{\{[^}]+\}\}`) serve perché `claude-review.yml`, un workflow che poi ho tolto, usava `cancel-in-progress: ${{ github.actor != 'dependabot[bot]' }}`. Quando la guardia è stata lanciata la prima volta ha segnalato subito quella riga, portando a una regola più precisa.

## Quali sono i limiti di queste guardie?

Controllano la struttura, non tutta la semantica YAML: un’indentazione molto diversa o degli alias YAML le ingannerebbero. Per una repository piccola con indentazione uniforme a 2 spazi, questo compromesso è più semplice che mantenere una dipendenza dedicata al parsing YAML. Ogni guardia include anche un auto-test con YAML sintetico errato, così una regex rotta fallisce subito invece di passare in silenzio.

I tre file si trovano in `scripts/` dentro [xdelmo/Portfolio-minimal](https://github.com/xdelmo/Portfolio-minimal) e girano su ogni pull request con `npm run test:scripts`.
