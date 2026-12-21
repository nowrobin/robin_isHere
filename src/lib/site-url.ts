/** 배포 주소. 운영에서는 NEXT_PUBLIC_VERCEL_URL 에 커스텀 도메인이 들어 있다. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_VERCEL_URL?.replace(/\/$/, '');
  if (raw) return raw.startsWith('http') ? raw : `https://${raw}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}
