import { aboutWordsEffect } from './effects/about-words';
import { dissolveEffect } from './effects/dissolve';
import { experienceEffect } from './effects/experience';
import { figuresEffect } from './effects/figures';
import { finaleEffect } from './effects/finale';
import { heroEffect } from './effects/hero';
import { moaiEffect } from './effects/moai';
import { parallaxEffect } from './effects/parallax';
import { siteProofEffect } from './effects/site-proof';
import { stackLevelsEffect } from './effects/stack-levels';
import { threadEffect } from './effects/thread';
import { workHoverEffect } from './effects/work-hover';
import type { Effect } from './motion-host';

export const HOME_EFFECTS: readonly Effect[] = [
  heroEffect,
  moaiEffect,
  workHoverEffect,
  experienceEffect,
  stackLevelsEffect,
  siteProofEffect,
  finaleEffect,
  dissolveEffect,
  threadEffect,
  aboutWordsEffect,
  figuresEffect,
  parallaxEffect,
];
