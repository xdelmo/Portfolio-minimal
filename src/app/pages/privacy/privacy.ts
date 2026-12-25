import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTENT } from '../../content/content';
import { SeoService } from '../../core/seo/seo.service';

/** What the site stores and who handles it (issue #3). Out of the index: it is for visitors, not for search. */
@Component({
  selector: 'app-privacy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <article class="container privacy">
      <h1>Privacy</h1>
      <p class="updated">{{ privacy.updated }}</p>
      <p class="intro">{{ privacy.intro }}</p>
      @for (section of privacy.sections; track section.heading) {
        <section>
          <h2>{{ section.heading }}</h2>
          @for (paragraph of section.paragraphs; track paragraph) {
            <p>@for (part of splitEmail(paragraph); track $index; let last = $last) {{{ part }}@if (!last) {<a [href]="'mailto:' + email">{{ email }}</a>}}</p>
          }
        </section>
      }
      <section>
        <h2 i18n="@@privacy.licenses">Copyright and licenses</h2>
        <p i18n="@@privacy.rights">The code of this site is open source under the MIT license. Text, images and visual identity are © Emanuele Del Monte, all rights reserved.</p>
        <p i18n="@@privacy.thirdParty">The libraries and fonts it uses keep their own licenses: <a href="/licenses.txt">read the third-party licenses</a>.</p>
      </section>
      <!-- a way on, as at the end of the other pages to read (issue #229) -->
      <!-- a block, not a <p>: an inline .touch-line only reaches 44px as a grid item (issue #602) -->
      <div class="more"><a class="touch-line" routerLink="/" i18n="@@notFound.home">Go to the home page</a></div>
    </article>
  `,
  styles: `
    .privacy {
      display: grid;
      gap: var(--space-4);
      padding-block: var(--space-12) var(--space-16);
    }
    section {
      display: grid;
      gap: var(--space-2);
    }
    h2 {
      font-size: var(--step-2);
    }
    p {
      max-width: var(--measure);
      margin: 0;
    }
.more {
      display: grid;
      justify-items: start;
      max-width: var(--measure);
      padding-top: var(--space-4);
      border-top: 1px solid var(--rule);
    }
    .updated {
      color: var(--fg-muted);
      font-size: var(--step--1);
    }
    .intro {
      font-size: var(--step-1);
      // the larger size would stretch the body's measure: 53ch ÷ 1.25 (issues #93, #229, #371)
      max-width: 42ch;
    }
  `,
})
export class Privacy {
  private readonly content = inject(CONTENT);
  protected readonly privacy = this.content.privacy;
  protected readonly email = this.content.person.email;

  constructor() {
    const seo = inject(SeoService);
    seo.update({ path: '/privacy', title: 'Privacy — Emanuele Del Monte', description: this.privacy.intro, noindex: true });
    seo.setJsonLd('ld-page', null);
  }

  protected splitEmail(paragraph: string): readonly string[] {
    return paragraph.split(this.email);
  }
}
