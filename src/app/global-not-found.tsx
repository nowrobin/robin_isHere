import type { Metadata } from 'next';
import RootShell from '@/views/root-shell';
import NotFoundView from '@/views/not-found';
import { siteUrl } from '@/lib/site-url';

// 루트 레이아웃이 언어별로 두 개라서, 어느 경로에도 안 맞는 주소는 여기서 직접 그린다.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: '404 — Not found',
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <RootShell locale="ko">
      <NotFoundView />
    </RootShell>
  );
}
