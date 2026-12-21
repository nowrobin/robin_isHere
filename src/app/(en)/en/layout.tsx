import RootShell, { rootMetadata } from '@/views/root-shell';

export const metadata = rootMetadata('en');

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
