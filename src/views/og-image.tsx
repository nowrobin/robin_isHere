import { ImageResponse } from 'next/og';

/** 대표 공유 이미지. 언어별 루트(app/(ko), app/(en)/en)의 opengraph-image 가 이걸 다시 내보낸다. */
const size = { width: 1200, height: 630 };

export default function OgImage() {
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
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, letterSpacing: '0.08em' }}>
          <span>FULL-STACK ENGINEER · SEOUL</span>
          <span>한정욱</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 168, lineHeight: 0.9, letterSpacing: '-0.04em', display: 'flex' }}>Jungwook</div>
          <div style={{ fontSize: 168, lineHeight: 0.9, letterSpacing: '-0.04em', display: 'flex', paddingLeft: 140 }}>
            Han<span style={{ color: '#e5400f' }}>.</span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, borderTop: '2px solid #141412', paddingTop: 20 }}>
          <span>GEO SaaS · Enterprise platforms</span>
          <span>10.6s → 21ms</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
