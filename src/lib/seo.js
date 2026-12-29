import { useEffect } from 'react';

export const SITE_URL = 'https://sentinel-italy.vercel.app';

const setMeta = (attribute, key, content) => {
  if (typeof document === 'undefined') return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

export function applyPageSeo({ title, description, path = '/' }) {
  if (typeof document === 'undefined') return;
  const normalizedPath = path === '/' ? '/' : path;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:url', canonicalUrl);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}

export function usePageSeo({ title, description, path = '/' }) {
  useEffect(() => {
    applyPageSeo({ title, description, path });
  }, [title, description, path]);
}
