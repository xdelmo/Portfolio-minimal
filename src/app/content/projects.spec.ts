import type { Project, SideQuest } from './content.model';
import { featuredProjects, filterWork } from './projects';

const project = (slug: string, featured?: boolean): Project => ({
  slug,
  title: slug,
  role: 'Role',
  result: 'Result',
  summary: 'Summary',
  stack: ['Angular'],
  repos: [],
  year: '2026',
  featured,
  caseStudy: { context: 'Context', architecture: ['App'], decisions: [{ title: 'D', body: 'B' }], outcome: 'Done' },
});

const quest = (title: string): SideQuest => ({
  title,
  summary: 'Summary',
  tags: ['Python'],
  sprite: 'robot',
});

describe('featuredProjects', () => {
  it('returns only projects marked featured when at least one is marked', () => {
    const list = [project('a', true), project('b', false), project('c', true), project('d')];
    expect(featuredProjects(list).map((p) => p.slug)).toEqual(['a', 'c']);
  });

  it('falls back to all projects when none is marked featured', () => {
    const list = [project('a'), project('b', false)];
    expect(featuredProjects(list).map((p) => p.slug)).toEqual(['a', 'b']);
  });
});

describe('filterWork', () => {
  const projects = [project('a'), project('b'), project('c')];
  const quests = [quest('q1'), quest('q2')];

  it('shows both sections and totals for all', () => {
    expect(filterWork(projects, quests, 'all')).toEqual({
      showCaseStudies: true,
      showArchive: true,
      totalCount: 5,
      caseStudyCount: 3,
      archiveCount: 2,
    });
  });

  it('shows only case studies for case-studies', () => {
    expect(filterWork(projects, quests, 'case-studies')).toEqual({
      showCaseStudies: true,
      showArchive: false,
      totalCount: 5,
      caseStudyCount: 3,
      archiveCount: 2,
    });
  });

  it('shows only archive for other', () => {
    expect(filterWork(projects, quests, 'other')).toEqual({
      showCaseStudies: false,
      showArchive: true,
      totalCount: 5,
      caseStudyCount: 3,
      archiveCount: 2,
    });
  });
});
