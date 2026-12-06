import { EnvironmentInjector, InjectionToken, LOCALE_ID, inject } from '@angular/core';
import type { ResolveFn } from '@angular/router';
import { toLocale } from '../core/i18n/locale';
import type { Article } from './content.model';

const LOADERS = {
  en: () => import('./blog.en.generated').then((m) => m.BLOG_EN),
  it: () => import('./blog.it.generated').then((m) => m.BLOG_IT),
};

const LOADED_BLOG = new InjectionToken<{ value?: readonly Article[] }>('LOADED_BLOG', {
  providedIn: 'root',
  factory: () => ({}),
});

export const BLOG = new InjectionToken<readonly Article[]>('BLOG', {
  providedIn: 'root',
  factory: () => {
    const { value } = inject(LOADED_BLOG);
    if (!value) throw new Error('BLOG read before resolveBlog() loaded it');
    return value;
  },
});

export async function loadBlog(injector: EnvironmentInjector): Promise<readonly Article[]> {
  const loaded = injector.get(LOADED_BLOG);
  if (loaded.value) return loaded.value;
  loaded.value = await LOADERS[toLocale(injector.get(LOCALE_ID))]();
  return loaded.value;
}

export const resolveBlog: ResolveFn<void> = async () => {
  await loadBlog(inject(EnvironmentInjector));
};
