---
title: Un cruciverba in cui il browser non conosce le risposte
description: Come PokèVerba genera ogni giorno un cruciverba sui Pokémon in WordPress e PHP, verifica le parole sul server e compone indizi originali da fatti.
date: 2026-12-04
project: pokeverba
---
PokèVerba è un cruciverba sui Pokémon che cambia ogni giorno. Un amico scrive i contenuti del blog, io ho costruito il sito: un tema WordPress, un plugin PHP con le sue tabelle e un’app React per la griglia.

In un gioco nel browser la tentazione è mandare la soluzione insieme alla griglia e confrontare le lettere sul client. Basta aprire gli strumenti di sviluppo per leggerla. Ho scelto la strada opposta: il browser non riceve mai le risposte.

## Cosa arriva al browser

Il puzzle del giorno vive nel database come JSON completo, con risposte e id dei Pokémon. Prima di uscire passa da `pokeverba_puzzle_public()`, che per ogni parola tiene numero, direzione, riga, colonna, lunghezza e indizio. La risposta diventa un numero: `strlen($answer)`. Gli id che porterebbero alla risposta restano sul server.

Per disegnare la griglia questo basta. Le caselle si ricavano da posizione, direzione e lunghezza.

## La verifica giudica solo parole intere

Il pulsante Verifica manda all’endpoint `POST /pokeverba/v1/puzzle/check` le lettere scritte. `pokeverba_grade_words()` ricompone ogni parola dalle sue caselle e salta quelle con anche una sola casella vuota. Le parole complete vengono confrontate con la risposta: le caselle tornano come giuste o sbagliate.

Se il server giudicasse le singole lettere, si potrebbe risolvere il cruciverba provando A, B, C in una casella e premendo Verifica ogni volta. Giudicando la parola intera, un tentativo costa una parola. In più ogni IP ha un tetto di verifiche al minuto, contato in un transient con l’IP passato da un HMAC, così nel database non resta l’indirizzo in chiaro.

La stessa risposta dice quali Pokémon hai indovinato: entrano nella Collezione appena la parola è giusta, anche a cruciverba non finito.

## Indizi composti da fatti

Il sito avrà pubblicità e link di affiliazione, quindi nessun testo ufficiale può finire negli indizi. Il plugin importa da PokéAPI fatti come tipo, generazione, colore, habitat ed evoluzioni, e compone fino a tre versioni di indizio per specie. Una dice identità e stadio evolutivo, una l’habitat, una sola il fatto decisivo, per esempio da chi si evolve.

Prima di salvare un indizio, un controllo lo scarta se nomina la risposta, in italiano o in inglese. Coppie come Mr. Mime e Mime Jr. hanno un controllo a parte: nominare l’uno nell’indizio dell’altro regalerebbe metà della parola.

## Un generatore deterministico

Il seme viene dalla data: `20261204` per oggi, più 10.000 per generazione nei cruciverba regionali. Dallo stesso seme escono lo stesso mescolamento delle specie, lo stesso schema e gli stessi indizi, così la pagina di anteprima per l’admin può mostrare un cruciverba futuro e rigenerarlo.

Lo schema è al massimo 15 × 15, con 10–15 parole e non più di tre parole dello stesso gruppo (lo stesso tipo, o la stessa generazione nel cruciverba globale). Nel cruciverba globale un Pokémon non torna prima di 30 giorni. In quelli regionali la finestra scende a 3: Kanto ha 151 specie e con 30 giorni il pool finirebbe in fretta.

## La cache e la mezzanotte di Roma

Il cruciverba di oggi è lo stesso per tutti, quindi lo servo con `Cache-Control: public`. Il `max-age` è di cinque minuti, ma mai oltre la mezzanotte di Roma: `pokeverba_today_max_age()` prende il minimo tra 300 secondi e i secondi che mancano al giorno dopo. Una cache non può servire il cruciverba di ieri.

C’è un dettaglio che ha richiesto un fix. L’endpoint leggeva l’orologio più volte: in una richiesta a cavallo della mezzanotte griglia, data e `max-age` potevano riferirsi a due giorni diversi. Ora la data si legge una volta sola e tutto il resto la riceve come argomento. Le risposte di verifica invece hanno `no-store`: dipendono da cosa ha scritto chi gioca.

## Com’è andata

PokèVerba è online su sbustiamobro.it, alla versione 1.18 a ottobre 2026, con un cruciverba regionale, gettoni e traguardi. Spostare la soluzione sul server ha imposto un endpoint in più e qualche millisecondo per ogni Verifica. In cambio, chi apre gli strumenti di sviluppo trova soltanto lunghezze e indizi.
