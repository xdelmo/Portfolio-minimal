---
name: blog-post
description: Standard for the posts of this site's blog, from the evidence to the pull request, in English and Italian. Use when writing a new post ("scrivi un post", "nuovo articolo per il blog", "write a post about…"), when editing or translating one, and when fact-checking the published ones ("fact check del blog").
---

# Blog post

A post is a set of claims in Emanuele's voice about code that exists. Each claim has **evidence**, or it is not in the post. Nearly every error found so far was a sentence almost right, written from memory (issues #760, #821, #948).

- **New post**: every step, in order.
- **Edit or translation**: steps 2 to 6 on the sentences you touch.
- **Fact check**: steps 2 and 3 on every sentence of both languages, then the section on errors below, then step 6 if a post changed. It corrects the posts, unless the user asks for a report only.

## 1. Pick one thing that happened

Start from a real event in a repository: a bug, a decision, a measurement. Write down the one sentence a reader should remember, and the issue, pull request or commit it comes from.

Done when that sentence names something a reader could check, and no published post already says it (`grep` in `src/app/content/blog`).

## 2. Build the ledger

The ledger is `docs/blog-evidence/<slug>.md`, committed with the post, in English:

```markdown
# <slug>

Checked: YYYY-MM-DD at `<git rev-parse --short HEAD, on a branch up to date with origin/devel>`

| Claim | State | Evidence |
| --- | --- | --- |
| Three guards cover every workflow | verified | `scripts/workflow-inputs.test.mjs`; run: 6 pass |
| WebKit failed 3 times in 30 | ask | no record found |
| A friend wrote the content | verified | confirmed by the author, 2026-12-25 |
```

**If the file is there, start from it.** `git diff --name-only <its commit> origin/devel` lists what moved since. Check again the rows whose evidence is in that list, the rows about today, the `ask` rows, and every sentence of the post without a row. The other rows stand. Then write the new date and commit.

**If it is not**, list every claim before the prose, one row each, with a state: `verified`, `ask` (only Emanuele can confirm it) or `cut` (removed from the post). When the evidence contradicts a claim, correct the sentence and write the row for the corrected claim. A sentence with two facts takes two rows when their evidence differs. Advice counts as a claim: following it must work. The repository is public: evidence in a private one is written "private code, `<short commit>`", with no names or paths.

| Claim about | Evidence that counts |
| --- | --- |
| Code | The file opened now, after `git fetch`: on your branch for this repository, on the default branch for the others |
| Why something exists | The issue or commit that introduced it (`git log -S'<text>'`), with its date before the change |
| "Every", "always", "never" | The exception looked for: other callers, CI branches, configurations |
| A number | A command run now, or an issue that recorded it, with the unit and the machine. A time that varies is written as a limit it stays under ("under 100 ms") |
| "The test catches it" | Break the code on purpose, or feed it the bad case, and see it fail |
| A browser, library or service | The official page, opened now, for the version the project uses |
| Today ("live at", "eight skills", "on my machine") | Checked now: it ages while the code does not. Prefer a date or a version |
| Emanuele's motives, opinions, memories | Only Emanuele's own words: state `ask` until confirmed, then `verified` with "confirmed by the author, `<date>`". A yes covers the sentence that was shown, not its details: ask about those one by one |

Done when every claim of the post has a row, and every row a state and its evidence.

## 3. Read what the code does, not what it is called

For each `verified` row about code, follow it one step further: who calls it, and what else does the same job. A handler nobody triggers, a rule that runs on some pull requests only, a total updated by both frontend and backend all looked right from the file alone.

Done when each such row names its caller or the test that covers it.

## 4. Write the English source

Files, frontmatter and generation are in `docs/content.md`. The shape:

- **Opening**: the answer in two or three sentences. A reader who stops there has the point.
- **H2s**: what the section says, or the question it answers. Three to six of them.
- **Code**: copied from the repository. Line breaks may change. When a line is left out or simplified, the sentence before it says so ("simplified", "trimmed").
- **Limits**: what does not work, what it cost, what is still unfinished. A post without one is an advert.
- **Ending**: the last useful fact, or a link to the code. No recap.

The voice is plain and in the first person. Prefer the verb to the noun ("the server sorts", over "sorting is delegated"), one idea per sentence, and the name of the thing over a word for its quality. Then run the seven sweeps of the `ui-and-copy` skill.

Done when each sentence maps to a ledger row or carries no claim, and no sentence passes 40 words (the test counts them).

## 5. Translate into Italian

Write Italian that was thought in Italian, with the same claims at the same strength: "most" is "la maggior parte", never "quasi tutti". Same headings, same order, same code blocks. English stays for terms a developer says in English.

Done when the two files read side by side match claim by claim.

## 6. Check and ship

1. `npm run test:scripts`: `scripts/blog-standard.test.mjs` compares the two languages and checks lengths, stock phrases and the ledger, `scripts/typography.test.mjs` the punctuation.
2. New post or new title: `cover.png` and `npm run og:images`, as in `docs/images.md`.
3. `npm run build`, then `npm run look -- /it/blog/<slug>`, and once more with the selector of any table or long code block.
4. A substantive edit sets `updated` to today in both files.
5. Private repositories stay unnamed: no repository names, client data or people from them, in the post or in the pull request.
6. The pull request body has the counts by state and every `ask` row in full. Keep its file outside `test-results/`: the e2e run empties that folder.
7. In an edit, the body also lists before and after for every changed sentence in the first person. After the commit this finds them: `git diff origin/devel... -- 'src/app/content/blog/*/en.md' | grep -E "^[-+].*\b(I|my|me|we|our)\b"`. An opinion that was not there before is an `ask` row.

**Emanuele speaks in these posts.** A row still in `ask` stops a new post: show the rows, wait for the answer, then ship. In an edit, leave the original sentence as it was and report the row.

Done when the checks pass and no `ask` row is in the text.

## When an audit finds an error

Fix the post in both languages, then look for the same claim elsewhere: `grep` its nouns in both languages through `src/app/content` (the project pages are in `content.en.ts` and `content.it.ts`), `README.md`, `handbook/` and the other ledgers. The paper invitation of one post was on its project page too (issue #963). If the code is wrong rather than the sentence, open an issue in that repository. If the kind of error is new, add its row to the table in step 2, or an assertion to `scripts/blog-standard.test.mjs` when a machine can see it.
