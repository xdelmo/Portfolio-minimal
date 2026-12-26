# Pagina dedicata ai progetti (`/work`)

Data: 2026-12-26 · Issue: #972

## Obiettivo

Mantenere la home curata e focalizzata sui progetti in evidenza mentre il numero di progetti cresce, spostando l’elenco completo su una pagina dedicata `/work` (bilingue EN/IT, prerenderizzata staticamente).

## Scelte valutate

### Struttura dei contenuti
- **A — Solo case study:** pagina corta che oggi duplica la home e non accoglie progetti più piccoli senza scrivere un case study intero. Scartata.
- **B — Case study sopra + archivio compatto sotto (scelta):** separa con chiarezza i case study completi (in testa, con ApexFlow in evidenza per i recruiter) dai progetti minori e dalle side quest (sotto, in righe compatte). Oggi nasce già con 6 voci reali e scala sia su nuovi case study sia su repository leggeri.
- **C — Catalogo unico mescolato con filtri:** mette un progetto enterprise sullo stesso piano visivo di esperimenti minori. Scartata.

### Layout desktop e mobile
- **Approccio 1 — Editoriale adattivo (scelto):** testata con sprite pixel `map`, filtri con contatore (`Tutti`, `Case study`, `Altro`) e toggle desktop Griglia/Lista. La vista Griglia riusa `app-work-list`; la vista Lista mostra una tabella a filetti 1px con scheda di anteprima a gradini (`border: 2px solid var(--fg); box-shadow: 4px 4px 0 var(--fg)`) aggiornata su hover e focus da tastiera. Su mobile e con testo ingrandito al 200% (`< bp.text-up(lg)`) il toggle sparisce e restano le card complete con immagine sopra le righe compatte dell’archivio.
- **Approccio 2 — Indice puro desktop + righe divise mobile:** riduce troppo l’impatto visivo iniziale di ApexFlow su desktop e toglie la vista griglia. Scartata.
- **Approccio 3 — Galleria sfalsata + fascia lavanda:** lascia uno spazio vuoto con 3 case study e allunga molto la pagina quando i progetti aumentano. Scartata.

## Modello dati e home

- `Project`: aggiunti `featured?: boolean` e `year: string`.
- `SideQuest`: aggiunto `demoUrl?: string` opzionale per futuri progetti leggeri con demo pubblica.
- Helper puri in `src/app/content/projects.ts`: `featuredProjects()` (ritorna solo i progetti `featured === true`, oppure tutti se nessuno è marcato) e `filterWork()` (stato di visibilità e contatori per `'all' | 'case-studies' | 'other'`).
- Home `#work`: mostra `featuredProjects(content.projects)` e un link secondario «Vedi tutti i progetti» / «See all projects» verso `/work`.

## Navigazione, SEO, GEO e OG

- Route `work` aggiunta in `src/app/app.routes.ts` prima di `work/:slug`, così `/work` e `/work/:slug` condividono `aria-current="page"` sul link `Work` / `Progetti` in header e menu mobile.
- `HOME_SECTIONS` in `site-header.ts` passa a `['about', 'experience']`.
- Il link di ritorno dei case study e la voce «My work» / «Progetti» della pagina 404 puntano a `/work`.
- `workJsonLd()` pubblica `CollectionPage` + `ItemList` + `BreadcrumbList` (Home → Work). `caseStudyJsonLd()` passa a un breadcrumb a tre passi (Home → Work → progetto).
- `scripts/geo-files.mjs` genera `/{en,it}/work.md` e aggiunge la voce a `llms.txt`.
- `scripts/og-images.mjs` genera `public/og/en-work.png` e `public/og/it-work.png`.

## Accessibilità e vincoli visivi

- Ordine semantico `h1` → `h2` → `h3` su entrambe le sezioni.
- Filtri e toggle vista hanno `role="group"`, `aria-pressed`, area minima `44×44px` e `forced-color-adjust: none` con `Highlight`/`HighlightText` in alto contrasto.
- Transizioni di hover racchiuse in `@media (hover: hover) and (prefers-reduced-motion: no-preference)`.
- Margine destro di `96px` su desktop fine-pointer per lasciare libero il moai nell’angolo in basso a destra.
- Effetto `motion/effects/work-index.ts` applica `pointerDrift` solo su desktop alle immagini della griglia, senza rimpicciolire la scheda iniziale sopra la piega.
- Nessun `position: sticky` dentro `#smooth-content`.
