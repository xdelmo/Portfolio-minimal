import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atomFeed, geoFiles, homeMarkdown, llmsTxt, projectMarkdown, workMarkdown } from './geo-files.mjs';

const project = {
  slug: 'demo',
  title: 'Demo',
  result: 'One call per filter.',
  summary: 'A demo project.',
  stack: ['Angular', 'RxJS'],
  repos: [{ label: 'Code', url: 'https://github.com/x/demo' }],
  demoUrl: 'https://demo.example',
  caseStudy: { context: 'Why.', architecture: ['One', 'Two'], decisions: [{ title: 'Pick A', body: 'Because.' }], outcome: 'Done.' },
};
const content = {
  person: { name: 'Ada', role: 'Frontend Engineer', location: 'Latina, Italy', email: 'a@x.it', linkedin: 'https://li/ada', github: 'https://gh/ada', summary: 'Ada builds Angular front ends.' },
  hero: { headline: 'Headline.', lede: 'Lede.' },
  aboutStatement: 'I care.',
  about: ['About.'],
  glance: [{ label: 'Role', value: 'FE' }],
  projects: [project],
  experience: [
    { period: '2024', title: 'Developer', org: 'Agency', summary: 'Sites.', highlights: ['Flexie.'] },
    { period: '2026', title: 'Engineer', org: 'IPS', summary: 'Work.', highlights: ['Tables.', 'Signals.'] },
  ],
  studies: [{ period: '2026', title: 'BSc', org: 'Uni', summary: 'Graduated.' }],
  sideQuests: [{ title: 'Quest', summary: 'Fun.', tags: ['WP'], repo: 'https://github.com/x/quest' }],
  stack: [{ name: 'Front end', items: ['Angular'] }],
  proof: { title: 'How this site is built', lede: 'Static pages.', checks: [{ label: 'Speed', value: 'At least 90.' }], post: { slug: 'inside', label: 'Read it' } },
};

test('home markdown starts with the person and lists every section as plain text', () => {
  const md = homeMarkdown(content, 'en');
  assert.match(md, /^# Ada — Frontend Engineer\n\nHeadline\.\n\nLede\./);
  for (const part of ['- Role: FE', '- [Demo](https://www.emanueledelmonte.it/en/work/demo): A demo project.', '- 2026 — Engineer, IPS: Work. Tables. Signals.', '- Front end: Angular', 'Email: a@x.it', '- [Quest](https://github.com/x/quest): Fun.', 'I care.\n\nAbout.']) {
    assert.ok(md.includes(part), part);
  }
  // jobs newest first for readers who skim, then studies
  assert.ok(md.indexOf('Engineer, IPS') < md.indexOf('Developer, Agency'));
  assert.ok(md.includes('- 2026 — BSc, Uni: Graduated.'));
  // the CV is not online (sensitive data), and the site no longer mentions it
  assert.ok(!md.includes('CV'));
});

test('project markdown has the case-study sections in the page language', () => {
  const md = projectMarkdown(project, content, 'it');
  assert.match(md, /^# Demo\n\nOne call per filter\.\n\nA demo project\.\n\nStack: Angular, RxJS/);
  for (const part of ['## Contesto', '- One', '### Pick A', '## Risultato', '- [Code](https://github.com/x/demo)', 'Demo: https://demo.example']) {
    assert.ok(md.includes(part), part);
  }
});

test('project markdown includes case-study shot captions under their matching sections', () => {
  const withShots = {
    ...project,
    caseStudy: {
      ...project.caseStudy,
      shots: [
        { placement: 'context', caption: 'Paginator showing 10 of 57.', images: [] },
        { placement: 'decision:0', caption: 'Filter popover open.', images: [] },
      ],
    },
  };
  const md = projectMarkdown(withShots, content, 'en');
  assert.ok(md.includes('## Context\n\nWhy.\n\nPaginator showing 10 of 57.'));
  assert.ok(md.includes('### Pick A\n\nBecause.\n\nFilter popover open.'));
});

test('work markdown lists case studies and archive entries in the page language', () => {
  const md = workMarkdown(content, 'it');
  assert.match(md, /^# Progetti — Ada\n\n/);
  assert.ok(md.includes('- [Demo](https://www.emanueledelmonte.it/it/work/demo): One call per filter. A demo project. (Stack: Angular, RxJS)'));
  assert.ok(md.includes('## Altri progetti e side quest\n\n- [Quest](https://github.com/x/quest): Fun. (WP)'));
});

test('llms.txt links every markdown page of both languages and includes identity links', () => {
  const txt = llmsTxt({ en: content, it: content });
  assert.match(txt, /^# Ada\n\n> Ada builds Angular front ends\.\n\nSite: https:\/\/www\.emanueledelmonte\.it\/ · GitHub: https:\/\/gh\/ada · LinkedIn: https:\/\/li\/ada\n/);
  for (const url of ['/en/index.md', '/it/index.md', '/en/work.md', '/it/work.md', '/en/work/demo.md', '/it/work/demo.md']) {
    assert.ok(txt.includes(`https://www.emanueledelmonte.it${url}`), url);
  }
});

test('article markdown includes updated date when set and canonical source URL', () => {
  const blog = {
    en: [{ slug: 'p', title: 'P', description: 'D', date: '2026-12-01', updated: '2026-12-10', markdown: 'Body.' }],
  };
  const files = geoFiles({ en: content, it: content }, blog);
  const articleMd = files.find((f) => f.path === 'en/blog/p.md')?.body ?? '';
  assert.ok(articleMd.includes('2026-12-01 (updated 2026-12-10) — Ada, Frontend Engineer'));
  assert.ok(articleMd.includes('Source: https://www.emanueledelmonte.it/en/blog/p'));
});

test('geoFiles writes one file per page plus llms.txt and llms-full.txt', () => {
  const paths = geoFiles({ en: content, it: content }).map((f) => f.path).sort();
  assert.deepEqual(paths, ['en/index.md', 'en/work.md', 'en/work/demo.md', 'it/index.md', 'it/work.md', 'it/work/demo.md', 'llms-full.txt', 'llms.txt']);
});

test('atomFeed lists every post with its dates and escapes the text', () => {
  const posts = [
    { slug: 'new', title: 'Signals & <RxJS>', description: 'A "quoted" post', date: '2026-12-01', updated: '2026-12-05' },
    { slug: 'old', title: 'Old', description: 'Older', date: '2026-10-01' },
  ];
  const feed = atomFeed(posts, content, 'en');
  assert.match(feed, /<feed xmlns="http:\/\/www.w3.org\/2005\/Atom" xml:lang="en">/);
  assert.match(feed, /<link rel="self" type="application\/atom\+xml" href="https:\/\/www.emanueledelmonte.it\/en\/feed.xml"\/>/);
  assert.match(feed, /^ {2}<updated>2026-12-05T00:00:00Z<\/updated>$/m);
  assert.equal(feed.match(/<entry>/g)?.length, 2);
  assert.match(feed, /<title>Signals &amp; &lt;RxJS&gt;<\/title>/);
  assert.match(feed, /<summary>A &quot;quoted&quot; post<\/summary>/);
  assert.match(feed, /href="https:\/\/www.emanueledelmonte.it\/en\/blog\/old.md"/);
});

test('geoFiles adds a feed only for a language with posts', () => {
  const blog = { en: [{ slug: 'p', title: 'P', description: 'D', date: '2026-12-01', markdown: 'x' }] };
  const paths = geoFiles({ en: content, it: content }, blog).map((f) => f.path);
  assert.ok(paths.includes('en/feed.xml'));
  assert.ok(!paths.includes('it/feed.xml'));
});
