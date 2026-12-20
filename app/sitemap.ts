import type { MetadataRoute } from 'next';
import { GUIDES } from '@/lib/content';
import { USE_CASES } from '@/lib/site';
const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/pricing', '/about', '/integrations', '/docs', '/how-it-works', '/guide', '/contact', '/privacy', '/terms', '/login', '/signup'];
  return [...pages, ...USE_CASES.map((u) => `/use-cases/${u.slug}`), ...GUIDES.map((g) => `/guide/${g.slug}`)].map((p) => ({ url: base + p, lastModified: new Date() }));
}
