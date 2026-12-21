/**
 * 언어는 주소로 나눈다: 한국어 = `/…`, 영어 = `/en/…`.
 *
 * 쿠키나 요청 헤더로 언어를 고르면 모든 페이지가 요청마다 서버에서 그려진다.
 * 주소로 나누면 두 언어 모두 빌드 때 정적 HTML 이 되고, CDN 에서 바로 나간다.
 * 검색엔진에도 hreflang 으로 두 버전을 알릴 수 있다.
 */
export type Locale = 'ko' | 'en';
export const LOCALES: Locale[] = ['ko', 'en'];

/** 블로그는 한국어 글만 있어서 영어 경로가 없다. */
const KO_ONLY = /^\/blog(\/|$)/;

export function localePath(locale: Locale, path: string): string {
  if (locale === 'ko' || KO_ONLY.test(path)) return path;
  if (path === '/') return '/en';
  if (path.startsWith('/#')) return `/en${path.slice(1)}`; // '/#work' → '/en#work'
  return `/en${path}`;
}

/** 현재 경로(언어 접두사 포함)를 반대 언어 경로로 바꾼다. */
export function switchLocalePath(pathname: string): { locale: Locale; href: string } {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return { locale: 'ko', href: pathname.slice(3) || '/' };
  }
  if (KO_ONLY.test(pathname)) return { locale: 'en', href: '/en' };
  return { locale: 'en', href: pathname === '/' ? '/en' : `/en${pathname}` };
}

/** 메타데이터용: canonical + hreflang */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: { ko: localePath('ko', path), en: localePath('en', path), 'x-default': localePath('ko', path) },
  };
}
