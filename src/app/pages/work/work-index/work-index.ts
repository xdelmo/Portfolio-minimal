import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTENT } from '../../../content/content';
import { srcsetFor } from '../../../content/image-loader';
import { filterWork, type WorkFilter } from '../../../content/projects';
import { toLocale } from '../../../core/i18n/locale';
import { workJsonLd } from '../../../core/seo/seo';
import { SeoService } from '../../../core/seo/seo.service';
import { ContactPrompt } from '../../../layout/contact-prompt';
import { GithubMark } from '../../../layout/github-mark';
import { workIndexEffect } from '../../../motion/effects/work-index';
import { type Effect, MotionHost } from '../../../motion/motion-host';
import { QuestSprite } from '../../../sections/side-quests/quest-sprite';
import { WorkList } from '../../../sections/work-list/work-list';

@Component({
  selector: 'app-work-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MotionHost, QuestSprite, WorkList, GithubMark, ContactPrompt],
  templateUrl: './work-index.html',
  styleUrl: './work-index.scss',
})
export class WorkIndex {
  private readonly content = inject(CONTENT);
  protected readonly projects = this.content.projects;
  protected readonly sideQuests = this.content.sideQuests;
  protected readonly effects: readonly Effect[] = [workIndexEffect];
  protected readonly srcset = srcsetFor;
  protected readonly filter = signal<WorkFilter>('all');
  protected readonly view = signal<'grid' | 'list'>('grid');
  protected readonly activeSlug = signal(this.projects[0]?.slug ?? '');
  protected readonly filtered = computed(() => filterWork(this.projects, this.sideQuests, this.filter()));
  protected readonly activeProject = computed(
    () => this.projects.find((p) => p.slug === this.activeSlug()) ?? this.projects[0],
  );

  constructor() {
    const seo = inject(SeoService);
    const { person } = this.content;
    seo.update({
      path: '/work',
      title: $localize`:@@workPage.seoTitle:Work — ${person.name}:name:`,
      description: $localize`:@@workPage.seoDescription:Case studies, web apps and side quests built by ${person.name}:name:.`,
      ogImage: 'work',
    });
    seo.setJsonLd('ld-page', workJsonLd(this.projects, this.sideQuests, person, toLocale(inject(LOCALE_ID))));
  }

  protected setFilter(filter: WorkFilter): void {
    this.filter.set(filter);
  }

  protected setView(view: 'grid' | 'list'): void {
    this.view.set(view);
  }

  protected selectActive(slug: string): void {
    this.activeSlug.set(slug);
  }
}
