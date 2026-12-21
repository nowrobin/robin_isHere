import type { SiteContent } from '@/content/site';
import ContactForm from './contact-form';
import EmailLink from './email-link';

const SOCIAL = [
  { label: 'GitHub', href: 'https://github.com/nowrobin' },
  { label: 'Velog', href: 'https://velog.io/@nowrobin/posts' },
];

/** 페이지 끝의 검은 섹션 — 연락처, 폼, 푸터를 겸한다. */
export default function ContactSection({ c }: { c: SiteContent }) {
  const year = new Date().getFullYear();
  return (
    <section id="contact" className="bg-ink text-paper" aria-labelledby="contact-title">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-24 md:px-10 md:pt-36">
        <p className="label text-paper/60">§ {c.contact.label}</p>
        <h2
          id="contact-title"
          className="display mt-6 text-[clamp(3.4rem,11vw,11rem)] text-paper"
        >
          {c.contact.headline}
          <span className="text-signal">.</span>
        </h2>
        <div className="mt-10 grid gap-14 md:grid-cols-[1fr_1.4fr] md:gap-20">
          <div className="space-y-6">
            <p className="max-w-sm text-lg text-paper/75">{c.contact.sub}</p>
            <EmailLink
              placeholder={c.contact.emailReveal}
              className="ink-link inline-block text-2xl font-medium md:text-3xl"
            />
            <ul className="label flex gap-6 pt-4 text-paper/70">
              {SOCIAL.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="ink-link">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm t={c.contact.form} />
        </div>

        <footer className="label mt-28 flex flex-wrap items-end justify-between gap-4 border-t border-paper/15 pt-6 text-paper/60">
          <span>© {year} {c.meta.name}</span>
        </footer>
      </div>
    </section>
  );
}
