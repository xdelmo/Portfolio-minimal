---
title: Una busta di nozze 3D che smette di usare la GPU
description: Una busta di pizzo procedurale in Three.js che renderizza su richiesta, libera il renderer della busta all’apertura e usa un solo file TypeScript per HTML, PWA e test WCAG AA.
date: 2026-11-26
updated: 2026-12-25
project: wedding-3d-invite
---
Due amici volevano un invito di nozze per il telefono che gli ospiti hanno già in mano. L’ho costruito come una busta 3D: raso avorio, pizzo, perle e un sigillo di ceralacca bordeaux. Quando un link si apre da WhatsApp sotto rete mobile non c’è pazienza per modelli pesanti, e un loop a 60 fps acceso dietro undici slide di contenuto scalderebbe il telefono per niente.

Per tenerlo leggero ho generato la geometria da codice senza file 3D esterni e ho liberato le risorse GPU della busta appena finisce di aprirsi.

## Pizzo e ceralacca procedurali, zero file 3D

La busta non carica nessun modello GLTF né immagini per le texture. Ognuno dei quattro lembi è una `ExtrudeGeometry` costruita da due curve di Bézier quadratiche con bordo smerlato, montata in un `THREE.Group` posizionato sulla cerniera esterna così da ribaltarsi dai bordi dello schermo come una busta vera.

Il pizzo viene disegnato su un `<canvas>` 2D fuori schermo come mappa di altezza: rete di tulle, petali a punto tela, foglie, occhielli e bordi a festoni. Una sola funzione, `bakeSurface()`, ricava da quell’altezza colore diffuso, `normalMap` in spazio tangente e `roughnessMap` in un unico passaggio. L’occlusione ambientale usa una sfocatura bilineare per riduzione e ingrandimento, economica e supportata anche su Safari iOS.

Le perle lungo gli smerli e sul raso usano una sola `THREE.InstancedMesh` per lembo (`MeshPhysicalMaterial` con `clearcoat`, `iridescence` e `sheen`), illuminate da `RoomEnvironment` tramite `PMREMGenerator`. Il sigillo di ceralacca è una `LatheGeometry` a 128 segmenti il cui bordo esterno è mosso da tre armoniche sinusoidali per sembrare colato a mano. Fare la media delle normali tra prima e ultima colonna elimina la riga di giunzione del tornio, e il monogramma viene ricalcolato appena `document.fonts.load('132px "Great Vibes"')` carica il font corsivo.

## Renderizzare solo quando qualcosa si muove, poi liberare WebGL

La maggior parte degli esempi Three.js avvia un `requestAnimationFrame` al mount e non lo ferma mai. Qui, finché la busta resta chiusa, non gira nessun loop. `initRenderer()` disegna un solo fotogramma; il canvas ridisegna solo al resize, all’arrivo del font del sigillo o quando termina lo snapshot differito della cornice interna.

`EnvelopeCanvas` carica `EnvelopeScene` con un `import()` dinamico. Chi riapre l’invito nella stessa scheda, o lo apre con `?opened=true`, non scarica la scena della busta; Three.js arriva comunque in un chunk lazy con la cornice di pizzo dietro la copertina. Se la rete cade durante il download del chunk, l’overlay si chiude da solo e mostra subito l’invito invece di bloccarsi sul caricamento.

Il tocco avvia `open()`: una sequenza di 1.800 ms ribalta prima il lembo superiore (che porta con sé il sigillo), poi l’inferiore e infine i due laterali. Quando `progress` arriva a `1`, il loop si ferma, il canvas si smonta e la scena elimina geometrie, materiali, texture e renderer. Il loop, ridotto:

```ts
const loop = (currentTime: number) => {
  const elapsed = currentTime - this.animationStartTime;
  const progress = Math.min(1.0, elapsed / this.animationDuration);

  this.updateAnimation(progress);
  this.render();

  if (progress < 1.0) {
    this.animationFrameId = requestAnimationFrame(loop);
  } else {
    this.stopLoop();
  }
};
```

La pulizia azzera anche i flag WebGL `UNPACK_FLIP_Y_WEBGL` e `UNPACK_PREMULTIPLY_ALPHA_WEBGL` prima di chiamare `renderer.dispose()`. Senza quell’azzeramento, un nuovo renderer sullo stesso contesto canvas può finire in `INVALID_OPERATION` quando carica dati nelle nuove texture 3D.

Altri due accorgimenti tengono ferma la GPU:

- Con `prefers-reduced-motion: reduce`, il tocco salta i 1.800 ms di animazione e apre subito l’invito.
- Anche la cornice in pizzo 3D dietro la copertina (`LaceFrameScene`) è statica: nessun loop, renderizza solo alla creazione e al resize. Per l’interno della busta, `LaceFrameScene.snapshot()` disegna un fotogramma su un canvas 2D e chiama subito `forceContextLoss()`, così il suo contesto WebGL temporaneo non resta aperto accanto a quelli della busta e della copertina.

## Una configurazione tipizzata per HTML, PWA e audio offline

L’invito vero dei miei amici resta privato; la demo pubblica usa nomi di esempio. Entrambi escono dallo stesso repository impostando `VITE_COUPLE`, che punta l’alias `@couple` a `couples/<slug>/config.ts`.

In `vite.config.ts`, `runnerImport` legge direttamente quel file TypeScript e lo passa al plugin `couplePlugin`. Da lì la build genera `<title>`, tag Open Graph, JSON-LD `Event`, variabili CSS su `:root`, `manifest.json` e service worker (codice ridotto):

```ts
const hash = createHash('sha1')
  .update(JSON.stringify(config))
  .update(Object.keys(bundle).sort().join());
for (const f of files) {
  const source = fs.readFileSync(path.join(couplePublic, f));
  hash.update(f).update(source);
  this.emitFile({ type: 'asset', fileName: f, source });
}
const sw = fs
  .readFileSync(path.resolve('src/sw.js'), 'utf-8')
  .replace("'__CACHE_NAME__'", JSON.stringify(`wedding-${config.slug}-${hash.digest('hex').slice(0, 8)}`))
  .replace("'__PRECACHE__'", JSON.stringify(precache, null, 2));
```

Il nome della cache è l’hash SHA-1 di configurazione, nomi dei file del bundle e asset della coppia: se uno di questi cambia, la cache vecchia decade senza incrementi manuali.

Sull’audio offline è saltato fuori un comportamento particolare di Safari iOS: richiede i file `.m4a` e `.mp3` con header HTTP `Range` e si aspetta una `206 Partial Content`; una `200` intera servita dalla cache blocca la riproduzione. `src/sw.js` intercetta le richieste con header `Range` e ritaglia l’`ArrayBuffer` in cache in una `206 Partial Content`, così la musica parte anche senza rete.

## Una sola palette, con il contrasto WCAG AA testato in Vitest

Avorio, crema, bordeaux e seppia stanno definiti una volta sola in `src/config/theme.ts`. `createColors(overrides)` ricava da ogni esadecimale tre formati: la stringa HEX per meta tag e manifest, il numero (`0x581829`) per Three.js e una stringa `rgb()` che `cssVariables()` scrive come canali separati da spazio (`88 24 41`) per le opacità di Tailwind.

Poiché ogni coppia può personalizzare i colori nella propria configurazione, `src/config/theme.test.ts` carica tutti i `couples/*/config.ts` con `import.meta.glob` e verifica otto coppie testo/sfondo rispetto al contrasto WCAG AA (`4.5:1`):

```ts
const couples = import.meta.glob<{ default: WeddingConfig }>('../../couples/*/config.ts', { eager: true });
const PAIRS = [
  ['sepia', 'ivory'],
  ['sepia', 'cream'],
  ['sepiaMuted', 'ivory'],
  ['sepiaMuted', 'cream'],
  ['bordeaux', 'ivory'],
  ['bordeaux', 'blush'],
  ['ivory', 'bordeaux'],
  ['ivory', 'bordeauxDark'],
] as const;

describe.each(Object.values(couples).map((m) => [m.default.slug, m.default] as const))('palette di %s', (_, config) => {
  const colors = createColors(config.colors);
  it.each(PAIRS)('%s su %s rispetta WCAG AA', (fg, bg) => {
    expect(contrastRatio(colors[fg].hex, colors[bg].hex)).toBeGreaterThanOrEqual(4.5);
  });
});
```

Un override che rompe una di quelle coppie fa fallire `vitest run`, che la CI lancia su ogni pull request verso `main`.

## RSVP senza server e cosa cambierei

Un invito per un fine settimana non giustifica un backend a pagamento. `submitRSVP()` invia il JSON a una Web App di Google Apps Script con `Content-Type: text/plain;charset=utf-8`, evitando il preflight CORS senza rinunciare alla risposta JSON. Un `AbortController` con timeout di 12 secondi copre sia la richiesta sia `res.json()`. Ogni dispositivo genera un `responseId` stabile, così chi modifica la risposta aggiorna la propria riga sotto `LockService.getScriptLock()` invece di crearne una doppia. Prima di scrivere, lo script imposta `setNumberFormat('@')` sulle colonne di testo libero per impedire che Google Sheets interpreti come formule stringhe che iniziano con `=`, `+`, `-` o `@`.

Due cose che farei diversamente:

- **Spostare il calcolo delle texture su un Web Worker.** Disegnare le quattro mappe di altezza del pizzo e ricavarne le normali gira sul main thread mentre il loader SVG copre lo schermo. Spostare i due passaggi su un Web Worker con `OffscreenCanvas`, dove supportato, toglierebbe il lavoro sulle texture dal thread UI.
- **Sostituire Apps Script su eventi con molto traffico.** Un hosting a costo zero va benissimo per un matrimonio, ma un avvio a freddo può far aspettare il primo RSVP. Con centinaia di risposte simultanee, una piccola funzione serverless su un database risponderebbe con tempi più stabili.

La demo pubblica con nomi di esempio è online su [wedding-3d-invite-demo-five.vercel.app](https://wedding-3d-invite-demo-five.vercel.app/).
