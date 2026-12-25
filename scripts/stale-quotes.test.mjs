import assert from 'node:assert/strict';
import { test } from 'node:test';
import { staleQuotes } from './stale-quotes.mjs';

const docs = [{ file: 'README.md', text: 'Tools by level:\nevery day, what runs in production, side projects.' }];
const diff = "--- a/content.en.ts\n-    { name: 'In production', items: ['Git'] },\n+    { name: 'In other work', items: ['Git'] },";

test('a doc that quotes a removed text is listed with its line, whatever the case', () => {
  assert.deepEqual(staleQuotes(diff, "name: 'In other work'", docs), ['README.md:2: "in production"']);
});

test('a text the source still has elsewhere is not stale', () => {
  assert.deepEqual(staleQuotes(diff, "title: 'In production'", docs), []);
});

test('single words and short strings are ignored', () => {
  assert.deepEqual(staleQuotes("-  items: ['production'],", '', docs), []);
});

test('template text and both kinds of apostrophe are read', () => {
  const quoted = [{ file: 'a.md', text: 'It says «l\'agenzia web» there' }];
  assert.deepEqual(staleQuotes('-<target>l’agenzia web</target>', '', quoted), ['a.md:1: "l\'agenzia web"']);
});

test('a removed label is stale even when a longer sentence still contains it', () => {
  assert.deepEqual(staleQuotes(diff, "text: 'It runs in production since May.'", docs), ['README.md:2: "in production"']);
});
