---
title: busywork, le faccende di un repository affidate agli agenti
description: Un plugin open source per Claude Code con dieci skill per CI, merge, release, README e docs, che leggono le convenzioni del repository invece di indovinarle.
date: 2026-12-09
updated: 2026-12-25
---
Ogni repository si porta dietro le stesse faccende: una CI lenta, pull request in attesa di merge, una release da taggare, un README rimasto indietro rispetto al codice, docs che descrivono la versione precedente. Da mesi le faccio fare ad agenti AI, con skill scritte per i miei progetti.

[busywork](https://github.com/xdelmo/busywork) raccoglie quelle skill in un plugin pubblico per Claude Code. Si installa con due comandi:

```text
/plugin marketplace add xdelmo/busywork
/plugin install busywork@xdelmo
```

## Le convenzioni stanno nel repository

Le mie skill personali davano per scontate le mie abitudini: merge commit e mai squash, un branch `devel` prima di `main`, un’issue prima di ogni modifica, nessun commento nel codice. In un altro repository le stesse regole fanno danni, perché lì magari si mergia con squash e il branch `devel` non esiste.

Per questo ogni altra skill di busywork legge le regole da una sezione `## Repo conventions` nel `CLAUDE.md` del progetto. Quella sezione la scrive `/busywork:setup` con poche domande:

```markdown
## Repo conventions

- merge-method: merge
- integration-branch: devel
- issue-first: yes
- keep-release-branches: yes
- worktree-dir: .claude/worktrees
- docs-with-change: yes
- code-comments: avoid
```

Quando manca una voce che le serve, la skill si ferma e rimanda a `/busywork:setup`. Un agente che indovina il metodo di merge sbaglia in silenzio, e preferisco una domanda in più a una cronologia git da sistemare.

## Dieci skill, una faccenda ciascuna

- `/busywork:fast-ci` velocizza i workflow di GitHub Actions: cancella le run superate, salta i job pesanti sulle pull request di soli docs e indicizza le cache sul file giusto.
- `/busywork:quality-ci` aggiunge a un frontend lint, typecheck, test, build, e2e con axe, Lighthouse, `npm audit`, Dependabot, CodeQL e un job `ci-ok` da rendere obbligatorio.
- `/busywork:merge-prs` mergia le pull request con la CI verde e risolve i conflitti con il metodo del repository.
- `/busywork:release` apre la pull request di release, calcola la versione SemVer dai Conventional Commits, crea tag e GitHub Release e chiude le issue rimaste aperte.
- `/busywork:readme` aggiorna il README con screenshot veri, e `/busywork:docs` crea un sito MkDocs con lo stile del progetto e lo tiene allineato a ogni modifica.
- `/busywork:flaky` trova i test che sono falliti e passati sullo stesso commit, misura quanto spesso fallisce ciascuno e corregge la causa.
- `/busywork:cleanup` toglie branch e worktree la cui pull request è già mergiata, dopo aver mostrato il piano.
- `/busywork:improve` migliora il repository da solo, un giro alla volta.

## Un giro alla volta, con le prove

`/busywork:improve` va lanciato con `/loop`. Ogni giro punta a un miglioramento: un’issue, un branch in un worktree e una pull request mergiata solo con la CI verde.

Un candidato vale solo se ha una prova: una riga di codice, l’output di un comando o un’issue aperta. Tra le fonti ci sono le issue, i controlli misurabili (test instabili, Lighthouse, axe, tempi di CI), gli avvisi di sicurezza, il debito nel codice, le schermate stesse e le regole dei docs che il codice non rispetta. Tra i candidati piccoli e provati passa prima la sicurezza, poi l’interfaccia e le funzioni già previste. Segue l’automazione (CI, hook, script), perché ogni giro successivo ne approfitta.

Per far passare un giro la skill non abbassa soglie e non cancella test. Lavora solo nel worktree del giro e lascia le release a me. Le scelte che spettano a me (prodotto, copy pubblico, design, una dipendenza grossa) finiscono nel log come “da chiedere”. Il ciclo si ferma dopo dieci giri (il valore predefinito), dopo tre fallimenti di fila o quando creo un file `STOP`.

## Il check cancellato che sembrava verde

La prima pull request di correzione è arrivata dalla CI di busywork stessa. Sulle pull request #8, #9 e #11 il job macOS è stato cancellato dopo quindici minuti senza un runner libero. `gh pr checks` lo mostrava come `fail` ma usciva con codice 0, e la skill di merge prendeva quello 0 per “tutto verde”.

Ora `merge-prs` legge lo stato di ogni check e mergia solo quando ogni riga è `pass` o `skipping`; l’unica eccezione è un check facoltativo ancora in attesa, quando quelli obbligatori sono passati. Con l’auto-merge attivo è GitHub ad aspettare, e solo i check obbligatori. Una pull request senza check non conta come verde, e un job cancellato in coda viene rilanciato.

## Pubblico dal primo commit

Il repository è pubblico dalla prima riga, quindi `scripts/check_skills.py` gira in CI, e le regole per chi contribuisce chiedono di lanciarlo prima di ogni commit. Controlla il frontmatter di ogni skill, che ogni skill pubblicata compaia nel manifest del plugin e che nei file non finiscano percorsi della home o indirizzi email diversi da quelli noreply di GitHub (salta le cartelle `scripts/`). Sulle pull request che toccano il codice la CI lo esegue su Linux e Windows, con macOS in un job separato, perché gli script delle skill devono funzionare anche in Git Bash.

[SCOPE.md](https://github.com/xdelmo/busywork/blob/main/SCOPE.md) dice cosa accetto: un’issue con un fallimento osservato in una sessione vera, e la sua correzione. Skill nuove di terzi e preferenze personali no: quelle vanno nel proprio `CLAUDE.md` o, se sono una delle voci previste, in `## Repo conventions`.
