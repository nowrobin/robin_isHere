import type { Metadata } from 'next';
import { alternates, type Locale } from '@/lib/locale';
import { getContent } from '@/content/site';
import Header from '@/components/site/header';
import ContactSection from '@/components/site/contact-section';

export function contactMetadata(locale: Locale): Metadata {
  const c = getContent(locale);
  return {
    title: c.contact.label,
    description: c.contact.sub,
    alternates: alternates(locale, '/contact'),
  };
}

export default function ContactView({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  return (
    <>
      <Header c={c} />
      <main id="main" className="min-h-[100svh] bg-ink pt-10">
        <ContactSection c={c} />
      </main>
    </>
  );
}
