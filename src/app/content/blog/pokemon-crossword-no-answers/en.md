---
title: A crossword where the browser never knows the answers
description: How PokèVerba builds a daily Pokémon crossword in WordPress and PHP, checks words on the server and writes original clues out of facts.
date: 2026-12-04
project: pokeverba
---
PokèVerba is a Pokémon crossword that changes every day. A friend writes the blog content; I built the site: a WordPress theme, a PHP plugin with its own tables and a React app for the grid.

In a browser game the easy path is to ship the solution with the grid and compare letters on the client. Anyone who opens the developer tools can read it. I took the other path: the browser never receives the answers.

## What reaches the browser

The day’s puzzle sits in the database as full JSON, answers and Pokémon ids included. Before it leaves, it goes through `pokeverba_puzzle_public()`, which keeps each word’s number, direction, row, column, length and clue. The answer becomes a number: `strlen($answer)`. Ids that would lead to the answer stay on the server.

That is all the grid needs. The cells follow from position, direction and length.

## Checking judges whole words only

The Check button sends the typed letters to `POST /pokeverba/v1/puzzle/check`. `pokeverba_grade_words()` rebuilds each word from its cells and skips any word with even one empty cell. Complete words are compared with the answer, and their cells come back as right or wrong.

If the server judged single letters, you could solve the crossword by trying A, B, C in one cell and pressing Check each time. Judging whole words makes every attempt cost a word. On top of that each IP gets a cap of checks per minute, counted in a transient keyed by an HMAC of the IP, so the plain address never lands in the database.

The same response says which Pokémon you guessed: they join the Collection as soon as the word is right, even before the crossword is finished.

## Clues built from facts

The site will carry ads and affiliate links, so no official text can end up in a clue. The plugin imports facts such as type, generation, colour, habitat and evolutions from PokéAPI, and builds up to three clue versions per species. One gives identity and evolution stage, one the habitat, one only the decisive fact, such as what it evolves from.

Before a clue is saved, a check drops it if it names the answer, in Italian or English. Pairs like Mr. Mime and Mime Jr. get a check of their own: naming one in the other’s clue would give away half the word.

## A deterministic generator

The seed comes from the date: `20261204` for today, plus 10,000 per generation for regional crosswords. The same seed gives the same species shuffle, the same layout and the same clues, so the admin preview page can show a future crossword and regenerate it.

The layout is at most 15 × 15, with 10–15 words and no more than three words from the same group (the same type, or the same generation in the global crossword). In the global crossword a Pokémon does not come back within 30 days. In regional ones the window drops to 3: Kanto has 151 species, and 30 days would drain the pool fast.

## Caching and Rome’s midnight

Today’s crossword is the same for everyone, so it goes out with `Cache-Control: public`. The `max-age` is five minutes, but never past Rome’s midnight: `pokeverba_today_max_age()` takes the smaller of 300 seconds and the seconds left in the day. A cache cannot serve yesterday’s crossword.

One detail needed a fix. The endpoint used to read the clock more than once: in a request straddling midnight the grid, the date and the `max-age` could belong to two different days. Now the date is read once and everything else receives it as an argument. Check responses, on the other hand, are `no-store`: they depend on what the player typed.

## How it went

PokèVerba is live at sbustiamobro.it, at version 1.18 in October 2026, with a regional crossword, tokens and achievements. Moving the solution to the server cost one more endpoint and a few milliseconds per Check. In return, anyone who opens the developer tools finds only lengths and clues.
