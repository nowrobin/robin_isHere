import RootShell, { rootMetadata } from '@/views/root-shell';

export const metadata = rootMetadata('ko');

export default function KoLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="ko">{children}</RootShell>;
}
