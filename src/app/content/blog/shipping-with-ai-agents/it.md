---
title: Pubblicare un portfolio con gli agenti AI e una CI che decide
description: La maggior parte dei commit di questo sito la scrivono agenti AI senza review umana, protetti da issue obbligatorie, controlli sui branch e una CI che decide.
date: 2026-11-21
updated: 2026-12-25
---
La maggior parte dei commit di questo sito la scrivono agenti AI. Io descrivo un problema, un agente apre un’issue, scrive la modifica, e la pull request si mergia da sola quando la CI passa. Non rivedo ogni pull request.

Funziona solo perché è il repository a decidere cosa vuol dire “finito”. Un agente può essere sicuro di sé e sbagliare, quindi nessun passaggio si fida di lui. I controlli li fa il processo.

## Le modifiche partono da un’issue

La regola è che un problema diventa un’issue su GitHub prima che qualcuno lo indaghi. Il branch porta il numero dell’issue e un prefisso che dice di che tipo di modifica si tratta: `fix/599-accent-contrast` o `feat/1-blog`. Uno script, `scripts/branch-name.mjs`, impone prefisso e formato dello slug nell’hook `pre-push` e di nuovo in CI, così un branch creato da un tool per i worktree viene rifiutato finché non lo si rinomina, prima che lasci la macchina.

L’hook rifiuta anche i push diretti su `devel` e `master`. Le mie modifiche e quelle degli agenti passano da una pull request; solo il workflow di release fa push diretti.

## Un solo comando per pubblicare

`npm run ship` lancia `scripts/ship.sh`: fa il push del branch, apre la pull request verso `devel`, aspetta i controlli di GitHub Actions e mergia con un merge commit solo quando passano. Un ruleset sui due branch protetti richiede `CI ok`, un job che diventa verde solo quando tutti i job bloccanti sono passati o sono stati saltati, e un’analisi CodeQL senza avvisi di gravità alta.

Quando cambia un template o un testo dell’interfaccia, `ship.sh` lancia prima i test Chromium sulla mia macchina. Il controllo completo gira in CI: lint con zero warning, test unitari, test degli script, la build statica delle due lingue e i test end to end di Playwright con i controlli di accessibilità di axe in entrambi i temi. Le spec toccate dalla pull request girano altre cinque volte, per scoprire i test instabili prima che entrino.

Una CI rossa si sistema sul branch. Non si mergia mai “per poi sistemare”.

## I docs viaggiano con la modifica

Un agente dimentica tutto tra una sessione e l’altra. Quello che ha imparato deve finire in un file che la sessione successiva legge, quindi i docs fanno parte della modifica. Un nuovo comando va in `CLAUDE.md`, una regola visiva nella guida di stile, una modifica alla spec nel suo registro delle modifiche.

`ship.sh` lo impone: se il codice è cambiato senza toccare nessun doc, si ferma. Per saltare il controllo serve un flag esplicito, cioè una decisione invece di una dimenticanza.

## I fallimenti diventano regole

Quando qualcosa si rompe in CI e nessun controllo automatico può impedirlo, la correzione arriva con una regola in `CODING_STANDARDS.md` o in `CLAUDE.md`. Gli agenti leggono questi file prima di scrivere test o codice di animazione.

L’esempio più chiaro è WebKit. La maggior parte delle CI rosse erano errori su Safari e iPhone che nessuno aveva visto in locale, perché WebKit non girava in modo nativo sul mio Mac. Così `npm run e2e:webkit` lancia gli stessi test nell’immagine Docker Linux di Playwright, alla stessa versione di Playwright della CI. Da quando sono passato a macOS 15 WebKit lì gira in modo nativo, e l’immagine resta quella che usa la mia macchina Linux. Un’altra regola è nata da un portatile senza ventola che andava in stop a metà dei test: i run lunghi si lanciano con `caffeinate`.

Ogni regola è piccola. Insieme fanno sì che lo stesso errore arrivi di rado in CI una seconda volta.

## Cosa resta umano

Alcune decisioni restano mie. `devel` raccoglie il lavoro, e solo io dico quando va online: una sola pull request da `devel` a `master`, mergiata dopo un sì esplicito. La direzione del design, i testi che parlano per me e tutto ciò che tocca la privacy restano a me.

Gli agenti sono veloci nelle parti che hanno una risposta giusta chiara. È il repository il motivo per cui posso lasciarli lavorare da soli.

Le skill che ho scritto per queste faccende ora sono un plugin pubblico per Claude Code: [busywork](/it/blog/busywork-agent-skills) racconta cosa fa ciascuna.
