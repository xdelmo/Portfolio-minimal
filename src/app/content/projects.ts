import type { Project, SideQuest } from './content.model';

export type WorkFilter = 'all' | 'case-studies' | 'other';

export interface WorkSelection {
  showCaseStudies: boolean;
  showArchive: boolean;
  totalCount: number;
  caseStudyCount: number;
  archiveCount: number;
}

export function featuredProjects(projects: readonly Project[]): readonly Project[] {
  const featured = projects.filter((p) => p.featured === true);
  return featured.length > 0 ? featured : projects;
}

export function filterWork(
  projects: readonly Project[],
  sideQuests: readonly SideQuest[],
  filter: WorkFilter,
): WorkSelection {
  const caseStudyCount = projects.length;
  const archiveCount = sideQuests.length;
  return {
    showCaseStudies: filter === 'all' || filter === 'case-studies',
    showArchive: filter === 'all' || filter === 'other',
    totalCount: caseStudyCount + archiveCount,
    caseStudyCount,
    archiveCount,
  };
}
