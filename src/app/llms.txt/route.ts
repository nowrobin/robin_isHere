import { getContent } from '@/content/site';
import { posts } from '@/data/posts';
import { siteUrl } from '@/lib/site-url';

/**
 * AI 검색·에이전트용 요약 (llmstxt.org 형식).
 * 사이트 문구와 같은 원천(content/site.ts)에서 만들어서 내용이 어긋나지 않는다.
 */
export const dynamic = 'force-static';

export function GET() {
  const base = siteUrl();
  const ko = getContent('ko');
  const en = getContent('en');

  const lines = [
    `# 한정욱 (Jungwook Han) — ${ko.meta.role} / ${en.meta.role}`,
    '',
    `> ${ko.meta.description}`,
    `> ${en.meta.description}`,
    '',
    `- English site: ${base}/en`,
    `- 한국어 사이트: ${base}/`,
    '',
    '## Projects',
    ...en.projects.map((p, i) => {
      const k = ko.projects[i];
      return `- [${k.title} / ${p.title}](${base}/en/project/${p.slug}) (한국어: ${base}/project/${p.slug}): ${p.summary} — ${p.metric.value} ${p.metric.label}`;
    }),
    '',
    '## Writing (Korean)',
    ...posts.map((p) => `- [${p.title}](${base}/blog/${p.slug}): ${p.description}`),
    '',
    '## Contact',
    `- [Contact form](${base}/contact)`,
    '- [GitHub](https://github.com/nowrobin)',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
