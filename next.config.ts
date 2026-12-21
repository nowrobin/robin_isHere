import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

/**
 * CSP.
 *
 * script-src 에 'unsafe-inline' 이 남아 있는 건 GA(@next/third-parties)와 Clarity 가
 * 인라인 부트스트랩 스크립트를 주입하기 때문이다. nonce 방식으로 가려면 두 라이브러리를
 * 직접 감싸야 해서, 지금은 "출처 허용목록 + 인라인 허용" 수준으로 둔다.
 * 그래도 허용되지 않은 외부 도메인에서 스크립트를 불러오는 경로는 막힌다.
 * dev 에서는 Next 의 HMR 이 eval 을 쓰므로 'unsafe-eval' 을 추가로 허용한다.
 */
const csp = [
  "default-src 'self'",
  [
    "script-src 'self' 'unsafe-inline'",
    isDev ? "'unsafe-eval'" : '',
    'https://www.googletagmanager.com',
    'https://*.googletagmanager.com',
    'https://www.clarity.ms',
    'https://*.clarity.ms',
    'https://va.vercel-scripts.com',
  ]
    .filter(Boolean)
    .join(' '),
  // next/font 가 폰트를 셀프호스팅하므로 외부 폰트 도메인은 필요 없다.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://sceokvekldkqtdriqqpo.supabase.co https://www.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://c.bing.com",
  // 프로젝트 데모 영상은 Supabase Storage 에 있다.
  "media-src 'self' https://sceokvekldkqtdriqqpo.supabase.co",
  [
    "connect-src 'self'",
    'https://*.google-analytics.com',
    'https://*.analytics.google.com',
    'https://*.googletagmanager.com',
    'https://*.clarity.ms',
    'https://c.bing.com',
    'https://vitals.vercel-insights.com',
    'https://va.vercel-scripts.com',
  ].join(' '),
  // 현재 사이트에 iframe 이 없다. 생기면 여기에 출처를 추가한다.
  "frame-src 'none'",
  "object-src 'none'",
  // 이 사이트를 다른 페이지가 iframe 으로 감싸는 것을 막는다 (클릭재킹).
  "frame-ancestors 'none'",
  "base-uri 'self'",
  // 폼이 외부로 제출되는 경로를 막는다.
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // HTTPS 를 브라우저에 기억시킨다. Vercel 은 전 구간 HTTPS 다.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig: NextConfig = {
  // 응답 헤더로 Next 버전을 알려줄 이유가 없다.
  poweredByHeader: false,
  experimental: {
    // 루트 레이아웃이 언어별로 둘이라, 어디에도 안 맞는 주소의 404 는 app/global-not-found.tsx 가 그린다.
    globalNotFound: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sceokvekldkqtdriqqpo.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        source: '/videos/(.*)', // public/videos 폴더 기준
        headers: [
          {
            key: 'Content-Type',
            value: 'video/webm',
          },
        ],
      },
      {
        // 자체 호스팅 폰트 파일은 이름이 바뀌지 않으니 1년 캐시.
        source: '/fonts/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // API 는 검색엔진·AI 크롤러가 색인할 대상이 아니다.
        source: '/api/(.*)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
