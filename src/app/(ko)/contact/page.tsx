import ContactView, { contactMetadata } from '@/views/contact';

export const metadata = contactMetadata('ko');

export default function Page() {
  return <ContactView locale="ko" />;
}
