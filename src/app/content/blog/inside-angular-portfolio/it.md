---
title: Come ho architettato questo portfolio in Angular 22
description: Prerendering statico zoneless su Netlify, script dopo il primo frame, chunk lazy per GSAP e Three.js e Lighthouse CI che tiene la performance mobile a 90+.
date: 2026-11-12
updated: 2026-12-25
---
La maggior parte dei portfolio personali usa Astro o HTML statico; Angular viene dato per scontato come troppo pesante fuori dalle dashboard enterprise.

Ho costruito questo sito in Angular 22 per mettere alla prova quell’idea: prerendering statico, niente Zone.js, performance mobile a 90 o più su Lighthouse CI e accessibilità WCAG 2.2 AA.

## Prerendering statico e architettura zoneless

In produzione non gira nessun processo Node.js. Con `outputMode: "static"` in `angular.json`, la build di Angular genera un file HTML per ogni rotta.

Insieme a `@angular/localize`, la build produce due cartelle statiche:

- `dist/portfolio/browser/en/` per la versione inglese
- `dist/portfolio/browser/it/` per la versione italiana

Netlify serve direttamente questi file statici dalla sua CDN globale. Un cookie `nf_lang`, impostato dal selettore di lingua nell’header, viene letto dai redirect in `netlify.toml`, che mandano la root `/` alla lingua giusta. Senza cookie decide la lingua del browser.

L’applicazione funziona senza `zone.js` (zoneless è il predefinito da Angular 21) e tiene lo stato nei Signals. La configurazione, ridotta:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions({ skipInitialTransition: true }),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withChunkReload(),
    ),
    provideClientHydration(withEventReplay(), withI18nSupport()),
    provideContent(),
  ],
};
```

Senza Zone.js, la change detection parte da notifiche esplicite (signal letti nei template, listener di eventi, `markForCheck`, pipe `async`) invece che dal monkey patching delle API del browser, e il payload JavaScript iniziale si riduce.

## Caricamento del primo frame prima degli script

Su mobile, due delle metriche che Lighthouse pesa di più sono il Largest Contentful Paint (LCP) e il Total Blocking Time (TBT). Su telefono qui l’elemento LCP è il paragrafo sotto il titolo dell’hero: puro testo.

Di default, Angular inietta i tag `<script type="module">` nel documento HTML. Il browser li scarica subito e li esegue appena ha letto l’HTML, competendo con il rendering iniziale dei font e del testo.

Così uno script di post-build (`scripts/after-paint.mjs`) sostituisce i tag di script eager con un loader inline eseguito solo dopo il primo frame di animazione (codice semplificato):

```html
<script>
  requestAnimationFrame(() => {
    setTimeout(() => {
      // Caricamento asincrono dei moduli di bootstrap Angular
    }, 0);
  });
</script>
```

Questa separazione ha ridotto il First Contentful Paint da 1.9s a 1.2s su Lighthouse mobile. Chi apre la pagina la vede subito pronta e leggibile, mentre l’idratazione e l’event replay partono dopo il primo frame.

## Motion interattiva senza appesantire il bundle

Volevo un sito vivace: scorrimento fluido calibrato, effetti di parallasse, transizioni di testo e un moai isometrico voxel nell’angolo inferiore. GSAP (con ScrollTrigger, SplitText e ScrollSmoother) e Three.js peserebbero sul primo caricamento se stessero nel bundle iniziale, quindi arrivano a livelli:

1. **Lazy chunk dedicati**: né GSAP né Three.js fanno parte dell’entry bundle.
2. **Caricamento sequenziale con `MOTION_LOADER`**: il token aspetta il primo frame, importa GSAP e i plugin uno alla volta, e `MotionHost` avvia ogni effetto in un proprio task `setTimeout` per evitare un unico blocco lungo sulla CPU.
3. **Preferenze utente prima di tutto**: con `prefers-reduced-motion: reduce` non parte nessun effetto GSAP e ScrollSmoother non viene caricato, anche se il menu per telefono scarica comunque il core di GSAP. ScrollSmoother gira solo su `(hover: hover)` e `(pointer: fine)`, mentre i pin desktop richiedono almeno `1024px` con hover, lasciando ai dispositivi touch lo scorrimento nativo.

Tra le sezioni della home page, giunzioni a gradini disegnate con livelli di path SVG (`PixelDissolve`) si formano e si dissolvono in sincronia con la posizione di scroll tramite una variabile CSS `--p`. In versione semplificata:

```scss
.seam {
  position: absolute;
  inset-inline: calc(50% - 50vw);
  height: var(--space-6); // 48px: tre file di celle da 16px
}
```

Aggiornare una sola variabile CSS muove le giunzioni senza innescare ricalcoli di layout.

## Automazione e verifica continua

Una pull request che modifica l’app passa questi controlli prima del merge, a parte i test in quarantena:

- `npm run lint`: regole severe di ESLint con `typescript-eslint` in modalità strictTypeChecked e `angular-eslint`, con zero warning tollerati.
- `npx ng test --no-watch`: suite di unit test con Vitest per i servizi core e le logiche di stato.
- `npm run lhci`: tre esecuzioni di Lighthouse CI su profili mobile per garantire un punteggio prestazionale minimo di 0.90.
- `npm run e2e`: test end-to-end con Playwright che includono verifiche automatiche axe per la conformità WCAG 2.2 AA sia in tema chiaro che in tema scuro.
- `npm run e2e:webkit`: i test WebKit e iPhone, che in CI girano in modo nativo, sulla mia macchina Linux girano nell’immagine Docker di Playwright; su macOS 15 girano in modo nativo con il resto degli e2e.

Il prerendering statico e la reattività zoneless di Angular 22 reggono bene anche su un sito di contenuti, a patto di tenere la motion fuori dal bundle iniziale e far rispettare in CI le soglie di performance e accessibilità.
