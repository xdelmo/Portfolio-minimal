---
title: Fact-checking my own blog against the code
description: I checked every technical claim in the eight posts on this site against the code they describe and the official docs. Seven posts needed corrections.
date: 2026-12-08
updated: 2026-12-25
---
The posts on this blog describe code I wrote: an Angular dashboard, a Spring Boot backend, a Three.js wedding invitation and this site. In December I checked every technical claim in all eight posts against that code and against the official documentation. Seven posts needed corrections. The fix changed 53 lines.

None of the errors was made up. Each was a sentence that was nearly right. That is how it got published.

## The method

Every claim ended in one of three states: verified, with the file or documentation page that proves it; corrected; or marked as not verifiable. AI agents did the reading, one per group of posts, in parallel. They opened the repositories behind each post and the official pages: angular.dev, the three.js docs, the WebGL 2 specification, web.dev and the json-server 0.17 README. I applied the fixes and read every diff.

Not verifiable covers a load time I measured once and never recorded, or an opinion about what most portfolios are built with. Those sentences stayed.

## Almost-right mechanics

The most common error described the effect correctly and the mechanism wrongly.

- The post about this site said that without Zone.js, change detection runs only when a signal changes value. Angular’s zoneless guide lists more triggers: signals read in a template, event listeners, `markForCheck` and the `async` pipe.
- The wedding invitation post said I dispose of the WebGL context once the envelope opens. The code calls `renderer.dispose()`, which frees the GPU resources the renderer allocated. It does not force the context to be lost.
- The post about AI agents said the `pre-push` hook renames a badly named branch. The script refuses the push and exits with an error. A person renames the branch.

Each of these was a summary written from memory. Opening the file took less time than arguing for the sentence.

## Claims that aged

The json-server post listed the query parameters the dashboard speaks: `_page`, `_limit`, `name_like`. Those belong to json-server 0.17. The 1.0 betas changed the dialect, so the sentence was true when written and wrong today. The post now names the version.

## Snippets that looked like the repository

A code block reads like a copy of the source. Several were not: the controller in the Spring Boot post, the `TablePaginationState` class, the Angular bootstrap. Trimming code for a page is fine, as long as the reader knows. Each of those blocks now says it is simplified.

## Translations stronger than the source

English is the source language here, Italian the translation. Four times, in two posts, “most” had become “quasi tutti”, almost all. In the post about AI agents the numbers disagree with the Italian: 559 of 714 non-merge commits carry the agent’s co-author line, about 78%. The Italian now says “la maggior parte”, most.

## Counts

The wedding invitation post said “eleven slides”. The code renders thirteen sections: eleven slides of content, a cover and a footer. The post, the project description and the case-study diagram now say eleven content slides.

## What reading the code does not catch

Since 22 November, every new post on this site has to be checked against the code before its pull request. The wedding invitation post came four days later and still needed six fixes. Three were about the code, and a careful read would have caught them. The other three were about the platform: what Safari expects when it requests an audio file with a `Range` header, which WebGL upload raises `INVALID_OPERATION`, and a claim about canvas filters on iOS Safari that no source backed. The code was right. The explanation of why it was right was not.

Only the specification catches that kind of error. The rule now says so: claims about code are checked against the code, claims about a browser or a library against its official documentation.

The post about the PokèVerba crossword, written after the rule, matched the code on every point.
