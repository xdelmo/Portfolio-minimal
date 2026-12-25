# pokemon-crossword-no-answers

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| Title, description: the crossword does not send the browser its solution with the puzzle; words are checked on the server; clues are composed from facts | verified | private code, `c9d8ebc`: public puzzle payload, check endpoint, clue builder. Limit in the row on developer tools |
| PokèVerba is a Pokémon crossword that changes every day (the site is now offline) | verified | private code, `c9d8ebc`: one puzzle per date and region; author, 2026-12-25 |
| A friend wrote the blog content | verified | confirmed by the author, 2026-12-25 |
| I built the site: a WordPress theme, a PHP plugin with its own tables and a React app for the grid | verified | private code, `c9d8ebc`; commit history |
| Shipping the solution with the grid would let anyone read it in the developer tools | verified | follows from how a browser receives data |
| I took the other path: today's puzzle arrives without the solution; letters or the solution are sent when the player asks | verified | private code, `c9d8ebc`: the app calls the reveal endpoint only from the hint and give-up buttons |
| The day's puzzle is stored as JSON with answers and Pokémon ids | verified | private code, `c9d8ebc`; called by generator, read by the three puzzle endpoints |
| `pokeverba_puzzle_public()` keeps number, direction, row, column, length and clue of each word; of the answer only its length | verified | private code, `c9d8ebc`; called by the today endpoint |
| Ids stay on the server with the puzzle, except yesterday's | verified | private code, `c9d8ebc`; the check response also returns the ids of the words just guessed |
| The cells follow from position, direction and length | verified | private code, `c9d8ebc` |
| Check posts the typed letters to `POST /pokeverba/v1/puzzle/check`; `pokeverba_grade_words()` rebuilds words from cells and skips incomplete ones; cells come back right or wrong | verified | private code, `c9d8ebc`; called by the endpoint the Check button uses |
| Judging single letters would allow trying letters one by one; with whole words each attempt needs a whole word | verified | private code, `c9d8ebc`; a player can also ask the reveal endpoint, and the app caps checks per game on the client |
| Each IP has a per-minute check limit in a transient keyed by an HMAC of the IP; this limiter stores no plain address | verified | private code, `c9d8ebc`; 30 per minute, called by check and reveal |
| The response says which Pokémon you guessed; they join the Collection as soon as a check finds the word right, finished or not | verified | private code, `c9d8ebc`: the app saves catches only from a check response |
| The site was meant to carry ads and affiliate links, so no official text goes in a clue | verified | private code, `c9d8ebc`: project legal rules; importer takes facts only |
| The plugin imports type, generation, colour, habitat, evolutions from PokéAPI and builds up to three clue versions per species | verified | private code, `c9d8ebc`; https://pokeapi.co/api/v2/pokemon-species/448 opened (habitat is null for this generation IV species) |
| One clue gives identity and evolution stage; one leads with the habitat when PokéAPI has one; the last with the relatives, next to the habitat or type | verified | private code, `c9d8ebc`: the third version is never the relative alone, and without habitat the second is region and relatives or types |
| A check drops a clue that names the answer before it is saved | verified | private code, `c9d8ebc`: automatic clues and admin-edited clues |
| A relative whose name shares a word (4 letters or more) with the answer is left out of the clue | verified | private code, `c9d8ebc` |
| Seed from the date (`20261204` for 4 December 2026), plus 10,000 per generation for regional puzzles | verified | private code, `c9d8ebc`; used by the generator |
| With the same database, the same seed gives the same species order, layout and clues | verified | private code, `c9d8ebc`: the pool excludes species of nearby puzzles and inactive clues, so it depends on stored data |
| The admin sees a future crossword on a preview page and can regenerate it with a random seed | verified | private code, `c9d8ebc` |
| Layout at most 15 × 15, 10 to 15 words, at most three of the same primary type, and in the global one of the same generation | verified | private code, `c9d8ebc`; called by the generator |
| In the global crossword a Pokémon never appears in two puzzles less than 30 days apart | verified | private code, `c9d8ebc`: excludes 30 days before and after, no fallback for global |
| Regional window 3 days, then 1 or 0 when species are too few; Kanto has 151 and 30 days would drain it | verified | private code, `c9d8ebc`; only Kanto is enabled, at most 15 words a day |
| Today's puzzle is served with `Cache-Control: public`, `max-age` the smaller of 300 s and the seconds left in Rome's day; a cache honouring it cannot serve yesterday's | verified | private code, `c9d8ebc`: `pokeverba_today_max_age()`; https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control |
| The endpoint used to read the clock more than once, so grid, date and `max-age` could be of two days; now the date is read once | verified | private code, `90002d8` |
| Check responses are `no-store` | verified | private code, `c9d8ebc` |
| Version 1.25 in November 2026, with a regional crossword, tokens and achievements | verified | private code, `c9d8ebc`: changelog |
| The project is paused and the site is offline | verified | author, 2026-12-25 |
| Keeping the solution on the server costs two more endpoints, check and reveal; each Check is a request | verified | private code, `c9d8ebc` |
| Today's puzzle reaches the developer tools as lengths and clues, plus the letters asked for; public Collection endpoints list all names and each species' clues, so a script can match clues back to answers | verified | private code, `c9d8ebc`: the game page loads the species list with every answer, and a public per-species endpoint returns its clues |
