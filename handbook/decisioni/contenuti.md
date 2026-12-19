# Contenuti, blog e SEO

## Un solo sorgente

Pagine, copie Markdown, `llms.txt` e immagini Open Graph nascono dagli stessi file di contenuto (`src/app/content/content.{en,it}.ts`). Cambiare un titolo vuol dire cambiarlo in un posto, poi rigenerare le immagini Open Graph con `npm run og:images` (il build fallisce se una pagina punta a un'immagine che non esiste).

## Blog

Ogni post è `src/app/content/blog/<slug>/{en,it}.md` con un frontmatter piatto (`title`, `description`, `date`, opzionali `updated`, `project`, `linkedin`) e la sua copertina pixel art `cover.png`. `scripts/blog.mjs` li trasforma nei moduli generati per lingua `blog.en.generated.ts` e `blog.it.generated.ts` (senza `markdown` a runtime, ma con `cover.png` incorporata come `data:` URI con larghezza e altezza in celle), caricati in modo lazy da `resolveBlog` e letti tramite il token `BLOG`, e ferma il build se a un post manca una lingua, un campo o `cover.png`.

## Link ai repository

I file di contenuto tengono gli URL di tutti i repository, ma il sito mostra solo quelli che un visitatore può aprire:

1. `scripts/public-repos.mjs` chiede a GitHub quali sono pubblici e scrive un modulo generato;
2. `onlyPublic()` toglie gli altri da `CONTENT` e da `llms.txt`;
3. il build pubblica la lista come `/repos.json`;
4. un workflow giornaliero la confronta con GitHub e, se cambia, avvia un build su Netlify.

Quali repository sono pubblici non è mai scritto a mano nel codice.

## SEO e agenti

- un grafo JSON-LD per pagina;
- `sitemap.xml` con hreflang, costruita dai tag canonical e hreflang delle pagine prerenderizzate; il `<lastmod>` di una pagina è la data più recente tra `datePublished` e `dateModified` nel suo JSON-LD (post e indice del blog), quindi il campo `updated` di un post cambia quando cambia il testo;
- `llms.txt` (con l'indice del blog e ogni post) e una copia Markdown di ogni pagina, per gli agenti AI: il postbuild ferma il build se una pagina della sitemap non ha la sua copia Markdown o la sua riga in `llms.txt`;
- un'immagine Open Graph per pagina e per lingua.
