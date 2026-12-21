import type { Metadata } from 'next';
import { Instrument_Serif, Geist_Mono } from 'next/font/google';
import '@/styles/pretendard.css';
import '@/app/globals.css';
import { GoogleAnalytics } from '@next/third-parties/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import ClarityInit from '@/components/analytics/clarity';
import Cursor from '@/components/site/cursor';
import type { Locale } from '@/lib/locale';
import { getContent } from '@/content/site';
import { siteUrl } from '@/lib/site-url';

const serif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-instrument-serif',
});

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  // 라벨에만 쓰는 보조 글꼴 — 첫 화면 렌더를 막지 않도록 미리 받지 않는다.
  preload: false,
});

const GA_ID = process.env.NEXT_PUBLIC_ANALYTICS;

export function rootMetadata(locale: Locale): Metadata {
  const c = getContent(locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: c.meta.title, template: `%s — ${c.meta.name}` },
    description: c.meta.description,
    icons: {
      icon: [
        { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: '/favicon/apple-touch-icon.png',
    },
    verification: { google: process.env.NEXT_PUBLIC_GSC ?? '' },
  };
}

/** 언어별 루트 레이아웃이 공유하는 html/body 껍데기. 요청 정보를 읽지 않아서 페이지가 정적으로 빌드된다. */
export default function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`${serif.variable} ${mono.variable}`} data-scroll-behavior="smooth">
      <body className="grain min-h-screen bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
        >
          {locale === 'ko' ? '본문으로 건너뛰기' : 'Skip to content'}
        </a>
        {children}
        <Cursor />
        <ClarityInit />
        {/* GA ID 가 없으면(로컬·프리뷰) 88KB 짜리 gtag 를 아예 받지 않는다 */}
        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
