---
title: Il test flaky aveva ragione
description: Un test su Firefox falliva ogni tanto. La causa era un pulsante che compariva per un frame e rubava un clic. In altri due casi, invece, sbagliava il test.
date: 2026-12-19
updated: 2026-12-25
---
Nel footer di questo sito c’è un pulsante, “Press start”, che apre una piccola scheda del giocatore. A novembre il suo test è fallito in CI su Firefox, su uno schermo da telefono largo 360px: per Playwright il clic era riuscito, ma la scheda non si apriva.

Lo stesso test passava 5 volte su 5 su Firefox sul mio Mac, e 6 su 6 nell’immagine Linux usata dalla CI. La issue dava la colpa al carico della macchina e indicava due sospetti: un listener del clic agganciato troppo tardi e un import lazy troppo lento. Erano sbagliati entrambi.

Due giorni dopo il test è fallito di nuovo e ha bloccato una release. Lo stesso commit era appena passato in un’altra esecuzione.

## Il clic finito nel vuoto

Il clic c’era stato. Il suo target però era `app-root`, l’elemento che contiene tutta la pagina, e non il pulsante.

Un clic funziona così. Quando pressione e rilascio cadono su elementi diversi, il browser genera `click` sull’[antenato più specifico che li contiene entrambi](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event). La domanda quindi non era più “perché il pulsante è rotto?”, ma “cos’altro c’era sotto il puntatore?”. Rispondono i target di `pointerdown` e `pointerup`: la pressione era su “Press start”, il rilascio su “Torna su”.

## Un frame di troppo

Sui telefoni il pulsante “Torna su” sta nell’angolo e si nasconde quando il footer è sullo schermo, perché ne coprirebbe i link. A dirgli se il footer era visibile pensava un `IntersectionObserver`. In forma semplificata:

```ts
let footerSeen = false;

const update = () => {
  shown.set(!footerSeen && scrollY > innerHeight * 1.5);
};

new IntersectionObserver(([entry]) => {
  footerSeen = entry.isIntersecting;
  update();
}).observe(footer);

addEventListener('scroll', update);
```

L’observer avvisa [in modo asincrono](https://w3c.github.io/IntersectionObserver/). Playwright saltava direttamente al footer, il gestore dello scroll partiva per primo e `footerSeen` era ancora `false`. Il pulsante compariva per un frame, proprio sopra “Press start”, tra la pressione e il rilascio.

Prima di cliccare, Playwright controlla che l’elemento [riceva gli eventi del puntatore](https://playwright.dev/docs/actionability#receives-events). Il controllo era passato. La pagina è cambiata subito dopo.

La correzione misura il footer a ogni scroll (codice semplificato):

```ts
const update = () => {
  const footerSeen = footer.getBoundingClientRect().top < innerHeight;
  shown.set(!footerSeen && scrollY > innerHeight * 1.5);
};
```

L’observer c’è ancora, ma serve solo a far partire un aggiornamento. Un nuovo test saltava al footer e falliva se nel secondo successivo il pulsante compariva anche solo una volta. Da allora il pulsante è cambiato: si vede solo quando si risale la pagina. Così ora il test parte dal footer e risale di poco.

Il problema non era il test. Chiunque arrivasse al footer con uno swipe veloce poteva vedere lo stesso lampo, e un tocco nel momento sbagliato non avrebbe fatto niente. Perché se ne sia accorto solo Firefox, non l’ho mai accertato.

## Due test che sbagliavano

Altri fallimenti intermittenti di questo sito avevano la causa opposta.

**Confrontare i pixel.** Un test metteva in pausa la nuvola di pixel della home, la riavviava e si aspettava un canvas diverso entro 5 secondi. Su WebKit falliva 3 volte su 30. L’animazione girava, ma nell’immagine della CI WebKit disegnava la pagina a circa 4 frame al secondo, e a volte il disegno non era cambiato in tempo. Ora il test conta quante volte il canvas viene disegnato. Il conteggio risponde alla domanda vera, cioè se il ciclo sta girando, a qualsiasi frame rate.

**Cercare qualcosa che dura poco.** Il moai, la mascotte del sito, fa un saltello quando lo clicchi, e un attributo lo segnala per 300 millisecondi. Su un runner WebKit lento il test guardava prima e dopo, e se lo perdeva. Ora un `MutationObserver` parte prima del clic e registra il saltello.

In entrambi i casi il sito faceva quello che doveva. Erano i test a dipendere dalla velocità della macchina.

## Come li distinguo

Playwright chiama [flaky](https://playwright.dev/docs/test-retries#retries) un test che fallisce e poi passa al nuovo tentativo. È una descrizione del risultato e non dice niente sulla causa. Aiutano di più tre domande:

1. **Cosa ha fatto la pagina?** Guardare i target degli eventi, i frame disegnati e gli attributi cambiati, prima di toccare un timeout.
2. **Potrebbe capitare a una persona?** Saltare al footer, sì. Leggere un attributo entro 300 millisecondi, no.
3. **Cosa chiede davvero il test?** Se la risposta dipende dal frame rate, il test fa la domanda sbagliata.

A dicembre ho spostato i test instabili già noti in un job separato che non blocca il merge, così non fermano più il lavoro che non c’entra. È utile e ha un prezzo: “Press start” avrebbe avuto i requisiti per finirci. In quel job il suo fallimento non avrebbe bloccato niente, e il pulsante potrebbe essere ancora lì a rubare clic.
