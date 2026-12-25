---
title: Il fact check del mio blog, contro il codice
description: Ho controllato ogni affermazione tecnica degli otto post di questo sito sul codice che descrivono e sulla documentazione ufficiale. Sette post andavano corretti.
date: 2026-12-08
updated: 2026-12-25
---
I post di questo blog descrivono codice che ho scritto io: una dashboard Angular, un backend Spring Boot, un invito di nozze in Three.js e questo sito. A dicembre ho controllato ogni affermazione tecnica di tutti e otto i post su quel codice e sulla documentazione ufficiale. Sette post andavano corretti. La correzione ha cambiato 53 righe.

Nessun errore era inventato. Ognuno era una frase quasi giusta. Per questo era arrivata online.

## Il metodo

Ogni affermazione è finita in uno di tre stati: verificata, con il file o la pagina di documentazione che la prova; corretta; oppure segnata come non verificabile. La lettura l’hanno fatta agenti AI, uno per gruppo di post, in parallelo. Hanno aperto i repository dietro a ogni post e le pagine ufficiali: angular.dev, la documentazione di three.js, la specifica di WebGL 2, web.dev e il README di json-server 0.17. Io ho applicato le correzioni e letto ogni diff.

Non verificabile vuol dire un tempo di caricamento misurato una volta e mai registrato, o un’opinione su con cosa è costruita la maggior parte dei portfolio. Quelle frasi sono rimaste.

## Meccanismi quasi giusti

L’errore più frequente descriveva bene l’effetto e male il meccanismo.

- Il post su questo sito diceva che senza Zone.js la change detection parte solo quando un signal cambia valore. La guida zoneless di Angular elenca più inneschi: i signal letti nei template, i listener di eventi, `markForCheck` e la pipe `async`.
- Il post sull’invito di nozze diceva che chiudo il contesto WebGL quando la busta si apre. Il codice chiama `renderer.dispose()`, che libera le risorse GPU allocate dal renderer. Non forza la perdita del contesto.
- Il post sugli agenti AI diceva che l’hook `pre-push` rinomina un branch con il nome sbagliato. Lo script rifiuta il push ed esce con un errore. Il branch lo rinomina una persona.

Ognuna di queste frasi era un riassunto scritto a memoria. Aprire il file costava meno che difendere la frase.

## Affermazioni invecchiate

Il post su json-server elencava i parametri di query che usa la dashboard: `_page`, `_limit`, `name_like`. Sono quelli di json-server 0.17. Le beta della 1.0 hanno cambiato il dialetto, quindi la frase era vera quando l’ho scritta e oggi non lo è più. Ora il post nomina la versione.

## Snippet che sembravano il repository

Un blocco di codice si legge come una copia del sorgente. Diversi non lo erano: il controller del post su Spring Boot, la classe `TablePaginationState`, il bootstrap di Angular. Ridurre il codice per la pagina va bene, purché chi legge lo sappia. Ognuno di quei blocchi ora dice che è semplificato.

## Traduzioni più forti dell’originale

Qui l’inglese è la lingua sorgente e l’italiano la traduzione. Quattro volte, in due post, “most” era diventato “quasi tutti”. Nel post sugli agenti AI i numeri smentiscono l’italiano: 559 commit su 714, merge esclusi, hanno la riga di co-autore dell’agente, circa il 78%. Ora l’italiano dice “la maggior parte”.

## Conti

Il post sull’invito di nozze parlava di “undici slide”. Il codice rende tredici sezioni: undici slide di contenuto, una copertina e un footer. Il post, la descrizione del progetto e il diagramma del case study ora dicono undici slide di contenuto.

## Cosa non si trova leggendo il codice

Dal 22 novembre ogni nuovo post di questo sito va controllato sul codice prima della pull request. Il post sull’invito di nozze è arrivato quattro giorni dopo e aveva comunque bisogno di sei correzioni. Tre riguardavano il codice, e una lettura attenta le avrebbe trovate. Le altre tre riguardavano la piattaforma: cosa si aspetta Safari quando chiede un file audio con un header `Range`, quale caricamento WebGL genera `INVALID_OPERATION`, e un’affermazione sui filtri del canvas su Safari iOS che nessuna fonte confermava. Il codice era giusto. La spiegazione del perché era sbagliata.

Quel tipo di errore lo trova solo la specifica. Ora la regola lo dice: le affermazioni sul codice si controllano sul codice, quelle su un browser o una libreria sulla documentazione ufficiale.

Il post sul cruciverba di PokèVerba, scritto dopo la regola, tornava con il codice in ogni punto.
