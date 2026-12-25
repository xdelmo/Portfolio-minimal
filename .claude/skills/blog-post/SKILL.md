---
name: blog-post
description: Standard for the posts of this site's blog, from the evidence to the pull request, in English and Italian. Use when writing a new post ("scrivi un post", "nuovo articolo per il blog", "write a post about…"), when editing or translating one, and when fact-checking the published ones ("fact check del blog").
---

# Blog post

A post is a set of claims in Emanuele's voice about code that exists. Each claim has **evidence**, or it is not in the post. Nearly every error found so far was a sentence almost right, written from memory (issues #760, #821, #948).

- **New post**: every step, in order.
- **Edit or translation**: steps 2 to 6 on the sentences you touch.
- **Fact check of published posts**: steps 2, 3 and 6 on every sentence.

## 1. Pick one thing that happened

Start from a real event in a repository: a bug, a decision, a measurement. Write down the one sentence a reader should remember, and the issue, pull request or commit it comes from.

Done when that sentence names something a reader could check, and no published post already says it (`grep` in `src/app/content/blog`).

## 2. Build the ledger

Before the prose, list every claim you intend to make, one row each: claim, evidence, state (`verified`, `ask`, `cut`). Keep it in `test-results/` (git-ignored) while you work.

| Claim about | Evidence that counts |
| --- | --- |
| Code | The file on `origin/main` (`origin/devel` here) after `git fetch`, opened now |
| Why something exists | The issue or commit that introduced it (`git log -S'<text>'`), with its date before the change |
| "Every", "always", "never" | The exception looked for: other callers, CI branches, configurations |
| A number | A command run now, or an issue that recorded it. State the unit and what was measured |
| A browser, library or service | The official page, opened now, for the version the project uses |
| Today ("live at", "eight skills", "on my machine") | Checked now: it ages while the code does not. Prefer a date or a version |
| Emanuele's motives, opinions, memories | Only Emanuele's own words: state `ask` until confirmed |

Done when every row is `verified`, `ask` or `cut`.

## 3. Read what the code does, not what it is called

For each `verified` row about code, follow it one step further: who calls it, and what else does the same job. A handler nobody triggers, a rule that runs on some pull requests only, a total updated by both frontend and backend all looked right from the file alone.

Done when each such row names its caller or the test that covers it.

## 4. Write the English source

Files, frontmatter and generation are in `docs/content.md`. The shape:

- **Opening**: the answer in two or three sentences. A reader who stops there has the point.
- **H2s**: what the section says, or the question it answers. Three to six of them.
- **Code**: copied from the repository. When it is shortened, the sentence before it says so ("simplified", "trimmed").
- **Limits**: what does not work, what it cost, what is still unfinished. A post without one is an advert.
- **Ending**: the last useful fact, or a link to the code. No recap.

The voice is plain and in the first person. Prefer the verb to the noun ("the server sorts", over "sorting is delegated"), one idea per sentence, and the name of the thing over a word for its quality. Then run the seven sweeps of the `ui-and-copy` skill.

Done when each sentence maps to a ledger row or carries no claim, and reading it aloud never needs a second breath.

## 5. Translate into Italian

Write Italian that was thought in Italian, with the same claims at the same strength: "most" is "la maggior parte", never "quasi tutti". Same headings, same order, same code blocks. English stays for terms a developer says in English.

Done when the two files read side by side match claim by claim.

## 6. Check and ship

1. `npm run test:scripts`: `scripts/blog-standard.test.mjs` compares the two languages and checks lengths and stock phrases, `scripts/typography.test.mjs` the punctuation.
2. New post or new title: `cover.png` and `npm run og:images`, as in `docs/images.md`.
3. `npm run build`, then `npm run look -- /it/blog/<slug>`, and once more with the selector of any table or long code block.
4. A substantive edit sets `updated` to today in both files.
5. Private repositories stay unnamed: no repository names, client data or people from them, in the post or in the pull request.
6. The pull request body carries the ledger: counts by state, and every `ask` row in full.

**Emanuele speaks in these posts.** A row still in `ask` stops a new post: show the rows, wait for the answer, then ship. In an edit, leave the original sentence as it was and report the row.

Done when the checks pass and no `ask` row is in the text.

## When an audit finds an error

Fix the post in both languages. If the code is wrong rather than the sentence, open an issue in that repository. If the kind of error is new, add its row to the table in step 2, or an assertion to `scripts/blog-standard.test.mjs` when a machine can see it.
