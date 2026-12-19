import { ImageLoaderConfig } from '@angular/common';

export function workImageLoader({ src, width, loaderParams }: ImageLoaderConfig): string {
  const full = loaderParams?.['full'] as number | undefined;
  return width && full && width < full ? src.replace(/\.(\w+)$/, `-${String(width)}.$1`) : src;
}

export function srcsetFor(src: string, width: number): string {
  const half = Math.round(width / 2);
  const halfSrc = workImageLoader({ src, width: half, loaderParams: { full: width } });
  return `${halfSrc} ${String(half)}w, ${src} ${String(width)}w`;
}
