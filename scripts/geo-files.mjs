// Markdown versions of every page plus llms.txt and llms-full.txt (spec §9), built from the same content files as the site.
const SITE_URL = 'https://www.emanueledelmonte.it';
// the same words as the page headings (messages.it.xlf)
const LABELS = {
  en: { work: 'Selected work', workIndex: 'Work', archive: 'Other projects and side quests', quests: 'Side quests', about: 'About', experience: 'Experience', stack: 'Tools I use', contact: 'Get in touch', context: 'Context', architecture: 'How it is built', decisions: 'Key decisions', outcome: 'Outcome', links: 'Links' },
  it: { work: 'Progetti selezionati', workIndex: 'Progetti', archive: 'Altri progetti e side quest', quests: 'Side quest', about: 'Chi sono', experience: 'Esperienza', stack: 'Strumenti che uso', contact: 'Contatti', context: 'Contesto', architecture: 'Come è costruito', decisions: 'Scelte chiave', outcome: 'Risultato', links: 'Link' },
};
const url = (locale, path = '') => `${SITE_URL}/${locale}/${path}`;
const list = (items, line) => items.map(line).join('\n');

export function homeMarkdown(c, locale) {
  const l = LABELS[locale];
  return `${[
    `# ${c.person.name} — ${c.person.role}`,
    c.hero.headline,
    c.hero.lede,
    list(c.glance, (g) => `- ${g.label}: ${g.value}`),
    `## ${l.work}`,
    list(c.projects, (p) => `- [${p.title}](${url(locale, `work/${p.slug}`)}): ${p.summary}`),
    `## ${l.quests}`,
    list(c.sideQuests, (q) => `- ${q.repo ? `[${q.title}](${q.repo})` : q.title}: ${q.summary}`),
    `## ${l.about}`,
    c.aboutStatement,
    c.about.join('\n\n'),
    `## ${l.experience}`,
    // newest first here: the page tells the story oldest first, a reader who skims wants the current job
    list([...c.experience].reverse(), (e) => `- ${e.period} — ${e.title}, ${e.org}: ${[e.summary, ...e.highlights].join(' ')}`),
    list(c.studies, (s) => `- ${s.period} — ${s.title}, ${s.org}: ${s.summary}`),
    `## ${l.stack}`,
    list(c.stack, (g) => `- ${g.name}: ${g.items.join(', ')}`),
    `## ${c.proof.title}`,
    c.proof.lede,
    list(c.proof.checks, (k) => `- ${k.label}: ${k.value}`),
    `[${c.proof.post.label}](${url(locale, `blog/${c.proof.post.slug}`)})`,
    `## ${l.contact}`,
    [`Email: ${c.person.email}`, `LinkedIn: ${c.person.linkedin}`, `GitHub: ${c.person.github}`].join('\n'),
  ].join('\n\n')}\n`;
}

export function projectMarkdown(p, c, locale) {
  const l = LABELS[locale];
  const captionsAt = (placement) =>
    (p.caseStudy.shots ?? []).filter((s) => s.placement === placement).map((s) => s.caption);
  const contextBody =
    typeof p.caseStudy.context === 'string'
      ? p.caseStudy.context
      : p.caseStudy.context.map((item) => `**${item.label}:** ${item.text}`).join('\n\n');
  return `${[
    `# ${p.title}`,
    p.result,
    p.summary,
    `Stack: ${p.stack.join(', ')}`,
    `## ${l.links}`,
    [...(p.demoUrl ? [`- Demo: ${p.demoUrl}`] : []), ...p.repos.map((r) => `- [${r.label}](${r.url})`)].join('\n'),
    `## ${l.context}`,
    contextBody,
    ...captionsAt('context'),
    `## ${l.architecture}`,
    list(p.caseStudy.architecture, (a) => `- ${a}`),
    ...captionsAt('architecture'),
    `## ${l.decisions}`,
    p.caseStudy.decisions
      .map((d, i) => [`### ${d.title}`, d.body, ...captionsAt(`decision:${i}`)].join('\n\n'))
      .join('\n\n'),
    `## ${l.outcome}`,
    p.caseStudy.outcome,
    ...captionsAt('outcome'),
    `${c.person.name}, ${c.person.role}: ${url(locale)}`,
  ].join('\n\n')}\n`;
}

function articleMarkdown(a, c, locale) {
  const project = c.projects.find((p) => p.slug === a.project);
  const articleUrl = url(locale, `blog/${a.slug}`);
  const dates = a.updated && a.updated !== a.date ? `${a.date} (updated ${a.updated})` : a.date;
  return `${[
    `# ${a.title}`,
    `${dates} — ${c.person.name}, ${c.person.role}`,
    a.markdown,
    ...(project ? [`[${project.title}](${url(locale, `work/${project.slug}`)})`] : []),
    `Source: ${articleUrl}`,
  ].join('\n\n')}\n`;
}

function blogMarkdown(articles, c, locale) {
  return `${[`# Blog — ${c.person.name}`, list(articles, (a) => `- ${a.date} [${a.title}](${url(locale, `blog/${a.slug}`)}): ${a.description}`)].join('\n\n')}\n`;
}

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stamp = (d) => `${d}T00:00:00Z`;

export function atomFeed(articles, c, locale) {
  const self = url(locale, 'feed.xml');
  const updated = articles.map((a) => a.updated ?? a.date).sort().at(-1);
  const entries = articles.map((a) => {
    const page = url(locale, `blog/${a.slug}`);
    return [
      '  <entry>',
      `    <id>${page}</id>`,
      `    <title>${xml(a.title)}</title>`,
      `    <link rel="alternate" type="text/html" href="${page}"/>`,
      `    <link rel="alternate" type="text/markdown" href="${page}.md"/>`,
      `    <published>${stamp(a.date)}</published>`,
      `    <updated>${stamp(a.updated ?? a.date)}</updated>`,
      `    <summary>${xml(a.description)}</summary>`,
      '  </entry>',
    ].join('\n');
  });
  return `${[
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${locale}">`,
    `  <id>${self}</id>`,
    `  <title>${xml(`Blog — ${c.person.name}`)}</title>`,
    `  <link rel="self" type="application/atom+xml" href="${self}"/>`,
    `  <link rel="alternate" type="text/html" href="${url(locale, 'blog')}"/>`,
    `  <updated>${stamp(updated)}</updated>`,
    `  <author><name>${xml(c.person.name)}</name><uri>${url(locale)}</uri></author>`,
    ...entries,
    '</feed>',
  ].join('\n')}\n`;
}

export function workMarkdown(c, locale) {
  const l = LABELS[locale];
  const questLine = (q) => {
    const link = q.demoUrl ?? q.repo;
    const head = link ? `[${q.title}](${link})` : q.title;
    return `- ${head}: ${q.summary} (${q.tags.join(', ')})`;
  };
  return `${[
    `# ${l.workIndex} — ${c.person.name}`,
    list(c.projects, (p) => `- [${p.title}](${url(locale, `work/${p.slug}`)}): ${p.result} ${p.summary} (Stack: ${p.stack.join(', ')})`),
    `## ${l.archive}`,
    list(c.sideQuests, questLine),
  ].join('\n\n')}\n`;
}

export function llmsTxt(contents, blog = {}) {
  const { en } = contents;
  const identity = `Site: ${SITE_URL}/ · GitHub: ${en.person.github} · LinkedIn: ${en.person.linkedin}`;
  const sections = Object.entries(contents).map(([locale, c]) =>
    [
      `## ${locale === 'it' ? 'Italiano' : 'English'}`,
      '',
      `- [${c.person.name} — ${c.person.role}](${url(locale, 'index.md')}): ${c.hero.headline}`,
      `- [${LABELS[locale].workIndex} — ${c.person.name}](${url(locale, 'work.md')}): ${locale === 'it' ? 'tutti i progetti' : 'all projects'}`,
      ...c.projects.map((p) => `- [${p.title}](${url(locale, `work/${p.slug}.md`)}): ${p.summary}`),
      ...(blog[locale]?.length ? [`- [Blog — ${c.person.name}](${url(locale, 'blog.md')}): ${locale === 'it' ? 'tutti gli articoli' : 'all posts'}`] : []),
      ...(blog[locale] ?? []).map((a) => `- [${a.title}](${url(locale, `blog/${a.slug}.md`)}): ${a.description}`),
    ].join('\n'),
  );
  return `${[`# ${en.person.name}`, `> ${en.person.summary}`, identity, ...sections].join('\n\n')}\n`;
}

export function geoFiles(contents, blog = {}) {
  const pages = Object.entries(contents).flatMap(([locale, c]) => [
    { path: `${locale}/index.md`, body: homeMarkdown(c, locale) },
    { path: `${locale}/work.md`, body: workMarkdown(c, locale) },
    ...c.projects.map((p) => ({ path: `${locale}/work/${p.slug}.md`, body: projectMarkdown(p, c, locale) })),
    ...(blog[locale]?.length
      ? [{ path: `${locale}/blog.md`, body: blogMarkdown(blog[locale], c, locale) }, ...blog[locale].map((a) => ({ path: `${locale}/blog/${a.slug}.md`, body: articleMarkdown(a, c, locale) }))]
      : []),
  ]);
  const feeds = Object.entries(contents)
    .filter(([locale]) => blog[locale]?.length)
    .map(([locale, c]) => ({ path: `${locale}/feed.xml`, body: atomFeed(blog[locale], c, locale) }));
  return [...pages, ...feeds, { path: 'llms.txt', body: llmsTxt(contents, blog) }, { path: 'llms-full.txt', body: pages.map((p) => p.body).join('\n---\n\n') }];
}
