import { ChangeDetectionStrategy, Component, LOCALE_ID, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContactPrompt } from '../../../layout/contact-prompt';
import { QuestSprite } from '../../../sections/side-quests/quest-sprite';
import { BLOG } from '../../../content/blog';
import { CONTENT } from '../../../content/content';
import type { Project } from '../../../content/content.model';
import { toLocale } from '../../../core/i18n/locale';
import { blogJsonLd } from '../../../core/seo/seo';
import { SeoService } from '../../../core/seo/seo.service';
import { BlogCover } from '../blog-cover';

@Component({
  selector: 'app-blog-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ContactPrompt, QuestSprite, BlogCover],
  templateUrl: './blog-index.html',
  styleUrl: './blog-index.scss',
})
export class BlogIndex {
  protected readonly articles = inject(BLOG);
  private readonly projects = inject(CONTENT).projects;

  protected projectFor(slug?: string): Project | undefined {
    return slug ? this.projects.find((p) => p.slug === slug) : undefined;
  }

  constructor() {
    const seo = inject(SeoService);
    const { person } = inject(CONTENT);
    seo.update({ path: '/blog', title: `Blog — ${person.name}`, description: $localize`:@@blog.description:Notes on Angular, Spring Boot, Three.js, CI and AI agents by ${person.name}:name:.`, ogImage: 'blog' });
    seo.setJsonLd('ld-page', blogJsonLd(this.articles, person, toLocale(inject(LOCALE_ID))));
  }
}
