import HomeView, { homeMetadata } from '@/views/home';

export const metadata = homeMetadata('ko');

export default function Page() {
  return <HomeView locale="ko" />;
}
