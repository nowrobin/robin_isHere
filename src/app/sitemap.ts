import type { MetadataRoute } from 'next';
import { posts } from '@/data/posts';
import { ALL_SLUGS } from '@/content/site';
import { localePath } from '@/lib/locale';
import { siteUrl } from '@/lib/site-url';

type Entry = MetadataRoute.Sitemap[number];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();

  /** 한국어·영어 두 주소를 모두 싣고, 서로를 hreflang 으로 가리킨다. */
  const both = (path: string, extra: Omit<Entry, 'url'>): Entry[] => {
    const languages = { ko: `${base}${localePath('ko', path)}`, en: `${base}${localePath('en', path)}` };
    return [
      { url: languages.ko, ...extra, alternates: { languages } },
      { url: languages.en, ...extra, alternates: { languages } },
    ];
  };

  return [
    ...both('/', { lastModified: now, changeFrequency: 'monthly', priority: 1 }),
    ...ALL_SLUGS.flatMap((slug) =>
      both(`/project/${slug}`, { lastModified: now, changeFrequency: 'monthly', priority: 0.8 }),
    ),
    ...both('/contact', { lastModified: now, changeFrequency: 'yearly', priority: 0.5 }),
    // 블로그는 한국어만 있다.
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
