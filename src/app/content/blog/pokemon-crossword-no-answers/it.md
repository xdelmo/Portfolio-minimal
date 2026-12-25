---
title: Un cruciverba in cui il browser non conosce le risposte
description: Come PokèVerba genera ogni giorno un cruciverba sui Pokémon in WordPress e PHP, verifica le parole sul server e compone indizi originali da fatti.
date: 2026-12-04
updated: 2026-12-25
project: pokeverba
---
PokèVerba è un cruciverba sui Pokémon che cambia ogni giorno. Un amico ha scritto i contenuti del blog, io ho costruito il sito: un tema WordPress, un plugin PHP con le sue tabelle e un’app React per la griglia.

In un gioco nel browser la tentazione è mandare la soluzione insieme alla griglia e confrontare le lettere sul client. Basta aprire gli strumenti di sviluppo per leggerla. Ho scelto la strada opposta: il browser riceve una lettera o la soluzione solo quando chi gioca la chiede.

## Cosa arriva al browser

Il puzzle del giorno vive nel database come JSON completo, con risposte e id dei Pokémon. Prima di uscire passa da `pokeverba_puzzle_public()`, che per ogni parola tiene numero, direzione, riga, colonna, lunghezza e indizio. Della risposta arriva solo la lunghezza. Anche gli id dei Pokémon restano sul server, tranne quelli di ieri: quel cruciverba è chiuso.

Per disegnare la griglia questo basta. Le caselle si ricavano da posizione, direzione e lunghezza.

## La verifica giudica solo parole intere

Il pulsante Verifica manda all’endpoint `POST /pokeverba/v1/puzzle/check` le lettere scritte. `pokeverba_grade_words()` ricompone ogni parola dalle sue caselle e salta quelle con anche una sola casella vuota. Le parole complete vengono confrontate con la risposta: le caselle tornano come giuste o sbagliate.

Se il server giudicasse le singole lettere, si potrebbe risolvere il cruciverba provando A, B, C in una casella e premendo Verifica ogni volta. Con il giudizio sulla parola intera, ogni tentativo costa una parola. In più ogni IP ha un tetto di verifiche al minuto, contato in un transient sotto l’hash HMAC dell’IP, così nel database non resta l’indirizzo in chiaro.

La stessa risposta dice quali Pokémon hai indovinato: entrano nella Collezione appena una verifica trova giusta la parola, anche a cruciverba non finito.

## Indizi composti da fatti

Il sito doveva avere pubblicità e link di affiliazione, quindi nessun testo ufficiale poteva finire negli indizi. Il plugin importa da PokéAPI fatti come tipo, generazione, colore, habitat ed evoluzioni, e compone fino a tre versioni di indizio per specie. Una dice identità e stadio evolutivo, una parte dall’habitat quando è noto, l’ultima dai parenti, per esempio da chi si evolve.

Prima di salvare un indizio, un controllo lo scarta se nomina la risposta. Coppie come Mr. Mime e Mime Jr. hanno un controllo a parte: un parente il cui nome ha una parola in comune con la risposta resta fuori dall’indizio, perché regalerebbe metà della parola.

## Un generatore deterministico

Il seme viene dalla data: `20261204` per oggi, più 10.000 per generazione nei cruciverba regionali. A parità di database, dallo stesso seme escono lo stesso ordine delle specie, lo stesso schema e gli stessi indizi, quindi la generazione automatica è riproducibile. Nella pagina di anteprima l’admin vede un cruciverba futuro e, se non lo convince, lo rigenera con un seme casuale.

Lo schema è al massimo 15 × 15, con 10–15 parole e non più di tre parole dello stesso gruppo (lo stesso tipo primario, o la stessa generazione nel cruciverba globale). Nel cruciverba globale un Pokémon non compare in due cruciverba a meno di 30 giorni di distanza. In quelli regionali la finestra scende a 3 giorni, e a 1 o a zero quando le specie disponibili sono troppo poche: Kanto ne ha 151 e con 30 giorni il pool finirebbe in fretta.

## La cache e la mezzanotte di Roma

Il cruciverba di oggi è lo stesso per tutti, quindi lo servo con `Cache-Control: public`. Il `max-age` è di cinque minuti, ma mai oltre la mezzanotte di Roma: `pokeverba_today_max_age()` prende il minimo tra 300 secondi e i secondi che mancano al giorno dopo. Una cache non può servire il cruciverba di ieri.

La mezzanotte ha richiesto anche un fix. L’endpoint leggeva l’orologio più volte: in una richiesta a cavallo della mezzanotte, griglia, data e `max-age` potevano riferirsi a due giorni diversi. Ora la data si legge una volta sola e tutto il resto la riceve come argomento. Le risposte di verifica invece hanno `no-store`: dipendono da cosa ha scritto chi gioca.

## Com’è andata

PokèVerba è arrivato alla versione 1.25 a novembre 2026, con un cruciverba regionale, gettoni e traguardi. Ora il progetto è in pausa e il sito è offline.

Tenere la soluzione sul server costa due endpoint in più: uno verifica, l’altro svela lettere o soluzione. Ogni Verifica è una richiesta al server invece di un confronto nel browser. In cambio, il cruciverba del giorno arriva solo con lunghezze e indizi, più le lettere chieste da chi gioca.

Non è a tenuta stagna. La Collezione ha bisogno dei nomi di tutte le specie, e anche gli indizi di una specie sono pubblici: uno script potrebbe incrociarli e risolvere la griglia. Quello che questa scelta impedisce è leggere la soluzione negli strumenti di sviluppo.
