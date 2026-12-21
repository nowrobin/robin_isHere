import { ImageResponse } from 'next/og';
import { getContent } from '@/content/site';
import type { Locale } from '@/lib/locale';

/** 프로젝트별 공유 이미지: 분류 · 제목 · 대표 숫자. 빌드 때 프로젝트마다 한 장씩 만든다. */
export function projectOgImage(locale: Locale, slug: string) {
  const c = getContent(locale);
  const p = c.projects.find((x) => x.slug === slug) ?? c.projects[0];
  const name = locale === 'ko' ? '한정욱 — Jungwook Han' : 'Jungwook Han';

  return new ImageResponse(
    (
      <div
        style={{
          background: '#f1eee7',
          color: '#141412',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, letterSpacing: '0.04em' }}>
          <span>{p.kicker}</span>
          <span>{p.period}</span>
        </div>
        <div style={{ display: 'flex', fontSize: 84, fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: 1000 }}>
          {p.title}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderTop: '2px solid #141412',
            paddingTop: 22,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 56, color: '#e5400f', letterSpacing: '-0.02em' }}>{p.metric.value}</span>
            <span style={{ fontSize: 22, color: '#5c5850', marginTop: 6 }}>{p.metric.label}</span>
          </div>
          <span style={{ fontSize: 22 }}>{name}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
