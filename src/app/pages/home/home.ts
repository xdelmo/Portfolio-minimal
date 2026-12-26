import { ChangeDetectionStrategy, Component, LOCALE_ID, inject } from '@angular/core';
import { CONTENT } from '../../content/content';
import { featuredProjects } from '../../content/projects';
import { around, voices } from '../../content/voices';
import { toLocale } from '../../core/i18n/locale';
import { homeJsonLd } from '../../core/seo/seo';
import { SeoService } from '../../core/seo/seo.service';
import { PixelField } from '../../pixel-field/pixel-field';
import { PixelDissolve } from '../../pixel-dissolve/pixel-dissolve';
import { Thread } from '../../layout/thread/thread';
import { AtAGlance } from '../../sections/at-a-glance/at-a-glance';
import { ExperienceStudies } from '../../sections/experience-timeline/experience-studies';
import { ExperienceTimeline } from '../../sections/experience-timeline/experience-timeline';
import { SideQuests } from '../../sections/side-quests/side-quests';
import { SiteProofBlock } from '../../sections/site-proof/site-proof';
import { StackList } from '../../sections/stack-list/stack-list';
import { WorkList } from '../../sections/work-list/work-list';
import { type EffectInput, MotionHost } from '../../motion/motion-host';
import { MoaiFigure } from '../../voxel/moai-figure/moai-figure';
import { MoaiPeek } from '../../voxel/moai-peek';
import { GithubMark } from '../../layout/github-mark';
import { PixelArrow } from '../../layout/pixel-arrow';
import { Depixelate } from '../../depixelate/depixelate.directive';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MotionHost, PixelField, PixelDissolve, Thread, WorkList, SideQuests, AtAGlance, ExperienceTimeline, ExperienceStudies, StackList, SiteProofBlock, MoaiFigure, MoaiPeek, GithubMark, PixelArrow, Depixelate, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly content = inject(CONTENT);
  protected readonly featured = featuredProjects(this.content.projects);
  protected readonly head = voices(this.content.hero.headline, this.content.hero.voice);
  protected readonly statement = voices(this.content.aboutStatement, this.content.aboutVoice);
  protected readonly lede = around(this.content.hero.lede, this.content.hero.peek);
  protected readonly effects: EffectInput = () => import('../../motion/home-effects').then((m) => m.HOME_EFFECTS);
  // the band colour first (most cells), then the pixel tints that crumble off it
  protected readonly heroSeam = ['--px-3', '--px-2', '--px-4', '--px-5', '--px-6'];
  protected readonly aboutSeam = ['--band-pastel-bg', '--px-2', '--px-4', '--px-5'];
  protected readonly sideQuestsSeam = ['--band-lavender-bg', '--px-4', '--px-5', '--px-6'];
  protected readonly contactSeam = ['--band-ink-bg', '--px-1', '--px-2', '--px-4'];
  private readonly seo = inject(SeoService);
  private readonly locale = toLocale(inject(LOCALE_ID));

  constructor() {
    const { person } = this.content;
    this.seo.update({ path: '/', title: this.content.seo.title, description: this.content.seo.description, ogImage: 'home' });
    this.seo.setJsonLd('ld-page', homeJsonLd(person, this.locale));
  }
}
