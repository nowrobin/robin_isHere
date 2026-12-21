import type { Metadata } from 'next';
import { getContent } from '@/content/site';
import Header from '@/components/site/header';

export const metadata: Metadata = {
  title: '블로그',
  description: '실제로 부딪힌 문제와 판단 과정을 정리한 글 — Next.js, PostgreSQL, 운영, AI 검색 최적화',
  robots: { index: true, follow: true },
  alternates: { canonical: '/blog' },
  openGraph: { title: '블로그 | 한정욱', description: '실제로 부딪힌 문제와 판단 과정을 정리한 글', type: 'website', url: '/blog' },
  twitter: { card: 'summary_large_image', title: '블로그 | 한정욱', description: '실제로 부딪힌 문제와 판단 과정을 정리한 글' },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  const c = getContent('ko');
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header c={c} />
      {children}
    </div>
  );
}
