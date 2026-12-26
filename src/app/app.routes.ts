import { EnvironmentInjector, inject } from '@angular/core';
import { CanMatchFn, Routes } from '@angular/router';
import { BLOG, loadBlog, resolveBlog } from './content/blog';
import { CONTENT } from './content/content';

const hasProject: CanMatchFn = (_route, segments) =>
  segments.length === 2 && inject(CONTENT).projects.some((p) => p.slug === segments[1].path);

const hasArticle: CanMatchFn = async (_route, segments) => {
  if (segments.length !== 2) return false;
  const injector = inject(EnvironmentInjector);
  await loadBlog(injector);
  return injector.get(BLOG).some((a) => a.slug === segments[1].path);
};

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'work', loadComponent: () => import('./pages/work/work-index/work-index').then((m) => m.WorkIndex) },
  { path: 'work/:slug', canMatch: [hasProject], resolve: { blog: resolveBlog }, loadComponent: () => import('./pages/case-study/case-study').then((m) => m.CaseStudy) },
  { path: 'blog', resolve: { blog: resolveBlog }, loadComponent: () => import('./pages/blog/blog-index/blog-index').then((m) => m.BlogIndex) },
  { path: 'blog/:slug', canMatch: [hasArticle], resolve: { blog: resolveBlog }, loadComponent: () => import('./pages/blog/article/article').then((m) => m.ArticlePage) },
  { path: 'privacy', loadComponent: () => import('./pages/privacy/privacy').then((m) => m.Privacy) },
  { path: '404', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
  // render in place so the mistyped URL stays in the address bar
  { path: '**', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
];
