# Motion

Le animazioni sono GSAP con ScrollTrigger, SplitText e ScrollSmoother. Il problema da risolvere: tante animazioni legate allo scroll senza pesare sulla prima pittura e senza disturbare chi preferisce meno movimento.

## Caricamento

- GSAP arriva come chunk lazy tramite il token `MOTION_LOADER`, e solo dopo la prima pittura (`afterPaint()`).
- `motion/gsap.ts` valuta GSAP, ScrollTrigger e SplitText **un import alla volta**: caricati insieme erano long task che tenevano la home a 0.93 su Lighthouse per il Total Blocking Time.
- La direttiva `[appMotion]` (`motion/motion-host.ts`) accetta un array di effetti o un loader lazy (`() => Promise<readonly Effect[]>`), così gli effetti della shell e della home (`motion/home-effects.ts`) arrivano dopo la prima pittura insieme a GSAP; avvia ogni effetto **in un task separato**, dentro `gsap.matchMedia`.
- Con `prefers-reduced-motion` GSAP non viene nemmeno scaricato.

## Desktop e telefono

Pin ed effetti legati al puntatore sono solo desktop (≥ 1024px con hover). Sulle immagini dei progetti il cursore di pixel aggancia il pulsante freccia e nasconde il puntatore di sistema, così ce n'è uno solo, e l'immagine scorre appena con il mouse finché ci resta sopra. Sui telefoni ogni idea ha una versione a scroll e touch: card sticky che si impilano, livelli che entrano a scatti, swipe sul moai.

Un effetto con due versioni imposta, in ciascuna, ogni proprietà di transform che l'altra muove: un resize oltre i 1024px annulla gli stili inline ma non la cache dei transform di GSAP.

## Smooth scroll

ScrollSmoother (`motion/smoother.ts`) è attivo solo su desktop con mouse e mai con reduced motion. Sposta `#smooth-content` con un transform, quindi:

- gli elementi fissi e l'header stanno fuori da `#smooth-wrapper`;
- `#smooth-wrapper` e `#smooth-content` mantengono il layout flex verticale (`flex: 1 0 auto`) così il footer resta attaccato al fondo sulle pagine corte, e sotto `html.smooth` (applicata prima di `ScrollSmoother.create()`) il wrapper torna `display: block` con `min-height: 100%` su `#smooth-content` per non tagliare le pagine lunghe;
- `position: sticky` lì dentro non funziona e viene sostituito da `effects/sticky.ts` (attributo `data-sticky`);
- lo scroll da codice (ancore e cambi di pagina in `app.config.ts`) passa da `smoother()`; il ritorno in cima passa da `scrollToTop()` (issue #609: uno scroll nativo smooth lì sotto va a scatti due volte), e il suo `onFocusIn` salta `#main`, altrimenti il focus ci trascina lo scroll;
- ScrollSmoother parte in `motion/gsap.ts` prima di ogni effetto (issue #159), e l'header diventa `fixed` sotto `html.smooth`.

## Effetti

- Gli effetti che muovono elementi già trasformati da GSAP passano dalle variabili CSS di `translate`.
- `PixelDissolve` (`pixel-dissolve/`) disegna le cuciture tra le bande; `effects/dissolve.ts` fa lo scrub della sua `--p` (le cuciture si formano entrando e si sbriciolano salendo verso l'header), tranne quella dell'hero, che appartiene a `effects/hero.ts` insieme al fade di `.copy` e all'uscita del campo di pixel (evento `FIELD_EXIT` su `app-pixel-field`, issue #593).
- `effects/thread.ts` muove il filo di pixel della home.
- `effects/work-hover.ts` (issue #843): sostituisce l’inclinazione `rotationX` con una crescita legata allo scroll (`scale`, `gsap.set` + `.to()`, `ease: 'none'`, nessun pin): su telefono su tutte le schede sotto la piega (`0.92 → 1`), su desktop sul progetto principale (`0.9 → 1`) mantenendo il `pointerDrift` via `--px`/`--py`. Con movimento ridotto o senza JS ogni immagine parte a `scale: 1`.

## Test e2e

`e2e/fixtures.ts` salta l'intro e spegne lo smooth scroll (`smoothScroll`). Un test che riguarda lo smooth scroll lo riaccende e aspetta che il contenuto si fermi, con il limite di lag-smoothing di `e2e/smooth-scroll.spec.ts`.

## Lezioni imparate

!!! note "Scrub e Firefox"
    Per i tween con scrub si usa `gsap.set` + `.to()`: un `.from()` con scrub non viene ridisegnato in Firefox dopo un refresh.

!!! note "Niente `@defer (hydrate …)` sulle sezioni della home"
    I pin e il filo di pixel misurano le sezioni prima che siano idratate: provato, cinque test e2e fallivano.

!!! note "Una sola pausa"
    `MotionPause` (`motion/pause.ts`) è l'unico interruttore: il codice Angular lo inietta. È il pulsante dell'header che ferma tutto il movimento automatico (WCAG 2.2.2).

!!! note "Un solo padrone per proprietà scrubbata"
    Due ScrollTrigger sulla stessa `--p` finiscono per contendersela a seconda dell'altezza della finestra: su telefoni in orizzontale la cucitura dell'hero parte sotto la piega, quindi `effects/dissolve.ts` salta `.seam--hero` e la lascia solo a `effects/hero.ts`.

!!! note "Scrub con ritardo e ridisegni fuori schermo"
    Uno scrub con ritardo (`scrub: 1`) continua a chiamare `onUpdate` per circa un secondo dopo che lo scroll si ferma: chi disegna su canvas salta i ridisegni fuori dallo schermo e si riallinea appena rientra in vista.
