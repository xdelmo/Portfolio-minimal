# Gli oggetti vivi

Il sito ha una vita sua: piccoli oggetti che reagiscono a chi lo visita. Tutti condividono le stesse regole: pixel su una griglia di 8px, forme a gradini, nessuna ombra morbida, e una versione ferma con reduced motion. Con il contrasto elevato di Windows (`forced-colors`) righe, indicatori e cuciture usano i colori di sistema e restano visibili.

## La nuvola di pixel

L'hero disegna su un canvas una nuvola di pixel pastello, calcolata da funzioni pure con test unitari. Deriva con il vento attorno a una radura che segue il titolo, si ritrae dal puntatore e increspa al tocco; si mette in pausa fuori schermo.

Quando l'hero scorre via, tutto avviene in un unico movimento legato allo scroll con circa un secondo di ritardo (`scrub: 1`): il testo secondario sfuma (ma torna visibile su `:focus-within` se un link prende il fuoco), la nuvola richiude la radura cella per cella mentre il vento accelera appena, poi nuvola e cucitura dell'hero si sbriciolano insieme dall'alto verso il basso. Tornando su il movimento si riavvolge; con reduced motion resta ferma.

## Cuciture e filo

- `PixelDissolve` (`src/app/pixel-dissolve/`) disegna le cuciture di pixel dove una banda incontra la pagina: livelli SVG a gradini guidati da una sola variabile `--p`, che `effects/dissolve.ts` lega allo scroll. Si formano entrando e si sbriciolano salendo verso l'header. Fa eccezione `.seam--hero`, che `effects/dissolve.ts` salta perché la sua `--p` appartiene a `effects/hero.ts`, così da sbriciolarsi insieme alla nuvola (un solo padrone per ogni `--p` scrubbata).
- Sulla home una linea accent scende lungo il margine sinistro e accende un nodo per sezione (`effects/thread.ts`).

## Le immagini che si rivelano

Le immagini dei progetti entrano depixelandosi (`src/app/depixelate/`): sulle card passano per un dither Bayer 4 × 4 a un bit nei colori di inchiostro e carta del tema, poi la foto a colori sfuma sotto l'ultimo gradino. Con reduced motion compaiono subito.

## La musica

Un altoparlante nell'header e nel menu del telefono accende una musica ambient a 8 bit, spenta di default: pad lenti e campanelle pentatoniche casuali in un'eco lunga, generati dal vivo con Web Audio, senza file audio, quindi il giro non suona mai uguale. Il sintetizzatore è un chunk lazy scaricato alla prima accensione; tace nelle schede in background e con la pausa del sito.

## Il moai

Un moai a voxel in Three.js (`InstancedMesh`), caricato solo quando entra in vista. Respira, gira la testa verso il mouse, segue il puntatore con le pupille, fa una bolla di gomma con un doppio clic e dice qualche parola in un fumetto di pixel. Su desktop sta anche nell'angolo delle altre pagine.

Al suo posto c'è un'immagine ferma prerenderizzata con reduced motion, con il risparmio dati (`prefers-reduced-data`), senza WebGL o se il download fallisce. È anche la favicon, visto di fronte.

## Nutella

Sul 404 c'è Nutella, una chihuahua a voxel disegnata come il moai. La sua immagine ferma è lì dalla prima pittura, Three.js si carica solo quando entra in vista; passare su una mossa le cambia l'umore, e un clic o un tocco su di lei la fa abbaiare. Con reduced motion resta l'immagine ferma.

## Press start

Il codice Konami, cinque tocchi sul logo o il tasto «Press start» nel footer aprono un player card: classe, livello, punti esperienza e quattro achievement disegnati come oggetti 16 × 16 (Explorer si guadagna leggendo tutti i case study; il codice Konami ne sblocca un quinto). È un modale nativo in un chunk lazy (`src/app/game/`), una ricompensa nascosta che non sta mai in mezzo.

Dentro la scheda «Pausa» si può creare una nuvola di pixel: due cursori, vento e grandezza dei pixel, e un pulsante che la salva come PNG. La disegna lo stesso codice della nuvola dell'hero (`src/app/pixel-field/`) e l'immagine nasce nel browser: non viene inviato niente.
