import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { alternates, localePath, type Locale } from '@/lib/locale';
import { getContent } from '@/content/site';
import { posts } from '@/data/posts';
import { siteUrl } from '@/lib/site-url';
import Header from '@/components/site/header';
import HeroStatement from '@/components/site/hero-statement';
import WorkList from '@/components/site/work-list';
import Reveal from '@/components/site/reveal';
import Scramble from '@/components/site/scramble';
import ContactSection from '@/components/site/contact-section';
import { jsonLd } from '@/lib/json-ld';

export function homeMetadata(locale: Locale): Metadata {
  const c = getContent(locale);
  return {
    title: { absolute: c.meta.title },
    description: c.meta.description,
    alternates: alternates(locale, '/'),
    openGraph: {
      title: c.meta.title,
      description: c.meta.description,
      url: localePath(locale, '/'),
      type: 'profile',
      locale: locale === 'ko' ? 'ko_KR' : 'en_US',
    },
    twitter: { card: 'summary_large_image', title: c.meta.title, description: c.meta.description },
  };
}

function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="label flex items-center gap-4 text-mute">
      <span className="text-ink">§{n}</span>
      <span className="h-px w-10 bg-line" />
      <span>{children}</span>
    </div>
  );
}

export default function HomeView({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const work = c.projects.filter((p) => p.group === 'work');
  const side = c.projects.filter((p) => p.group === 'side');
  const recent = posts.slice(0, 4);
  const base = siteUrl();

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: '한정욱',
    alternateName: 'Jungwook Han',
    url: localePath(locale, '/') === '/' ? base : `${base}/en`,
    jobTitle: locale === 'ko' ? '풀스택 개발자' : 'Full-stack Engineer',
    worksFor: { '@type': 'Organization', name: 'Docenty' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Tech University of Korea' },
      { '@type': 'CollegeOrUniversity', name: 'Oregon State University' },
    ],
    knowsAbout: ['Next.js', 'TypeScript', 'PostgreSQL', 'Generative Engine Optimization', 'SaaS billing'],
    sameAs: ['https://github.com/nowrobin', 'https://velog.io/@nowrobin'],
  };

  // "Jungwook Han" 을 글자 단위로 쪼개 순서대로 떠오르게 한다(서버 렌더 + CSS 애니메이션).
  const nameLines = ['Jungwook', 'Han'];
  let letterIndex = 0;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
      <Header c={c} />

      <main id="main">
        {/* ───────── Hero ───────── */}
        <section className="mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-between px-5 pb-10 pt-20 md:px-10 md:pt-24">
          <div className="label flex flex-wrap items-center justify-between gap-3 text-mute">
            <span>{c.hero.eyebrow}</span>
          </div>

          <h1 lang="en" className="display my-8 text-[clamp(4.2rem,15.5vw,15rem)] text-ink" aria-label={`${c.meta.name} — ${c.meta.role}`}>
            {nameLines.map((line, li) => (
              <span key={line} className={`-mb-[0.14em] block overflow-hidden pb-[0.16em] ${li === 1 ? 'pl-[12vw] italic' : ''}`} aria-hidden>
                {line.split('').map((ch) => {
                  const d = letterIndex++ * 28;
                  return (
                    <span key={`${ch}-${d}`} className="inline-block animate-rise" style={{ animationDelay: `${d}ms` }}>
                      {ch}
                    </span>
                  );
                })}
                {li === 1 && (
                  <span className="inline-block animate-rise text-signal" style={{ animationDelay: `${letterIndex * 28}ms` }}>
                    .
                  </span>
                )}
              </span>
            ))}
          </h1>

          <div className="grid gap-10 md:grid-cols-[1fr_2.2fr] md:gap-16">
            <div className="flex flex-col justify-between gap-6">
              <div>
                <p className="text-2xl font-semibold tracking-tight">{c.meta.altName}</p>
                <p className="mt-1 text-mute">{c.meta.role}</p>
              </div>
              <Link href="#work" className="label group flex items-center gap-3 text-ink" data-cursor="↓">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink transition-colors group-hover:bg-ink group-hover:text-paper">
                  ↓
                </span>
                {c.hero.cta}
              </Link>
            </div>
            <div>
              <HeroStatement parts={c.hero.statement} notes={c.hero.footnotes.map((n) => ({ ...n, href: localePath(locale, n.href) }))} />
            </div>
          </div>
        </section>

        {/* ───────── Numbers ───────── */}
        <section aria-label="Numbers" className="mx-auto max-w-[1600px] border-t border-ink px-5 py-20 md:px-10 md:py-24">
          <dl className="grid grid-cols-1 gap-y-12 md:grid-cols-3">
            {c.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="flex flex-col border-l border-line pl-5 pr-4">
                <dt className="label order-2 mt-3 text-mute">{s.label}</dt>
                <dd lang="en" className="display order-1 text-[clamp(2.6rem,4.6vw,4.6rem)] text-ink">
                  <Scramble text={s.value} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </section>

        {/* ───────── Work ───────── */}
        <section id="work" className="mx-auto max-w-[1600px] scroll-mt-20 px-5 py-16 md:px-10">
          <SectionLabel n="01">{c.work.label}</SectionLabel>

          <Reveal className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-[clamp(3rem,7vw,6.5rem)]">
              {c.work.company}
            </h2>
            <p className="max-w-md text-sm text-mute">{c.work.companyNote}</p>
          </Reveal>
          <div className="mt-8">
            <WorkList projects={work} viewLabel={c.work.view} locale={locale} />
          </div>

          <Reveal className="mt-28 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-[clamp(3rem,7vw,6.5rem)] italic">{c.work.side}</h2>
          </Reveal>
          <div className="mt-8">
            <WorkList projects={side} startIndex={work.length + 1} viewLabel={c.work.view} locale={locale} />
          </div>
        </section>

        {/* ───────── About ───────── */}
        <section id="about" className="mx-auto max-w-[1600px] scroll-mt-20 px-5 py-28 md:px-10">
          <SectionLabel n="02">{c.about.label}</SectionLabel>

          <div className="mt-12 grid items-end gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-16">
            <Reveal>
              <figure className="group relative aspect-[4/5] overflow-hidden bg-paper-2">
                <Image
                  src="/formal.jpg"
                  alt={c.about.photoAlt}
                  fill
                  sizes="(min-width: 768px) 18rem, 80vw"
                  className="object-cover object-[50%_30%] grayscale transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                />
              </figure>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="max-w-[34ch] text-[clamp(1.5rem,2.8vw,2.6rem)] font-medium leading-[1.3] tracking-[-0.02em]">
                {c.about.lead}
              </p>
            </Reveal>
          </div>

          <ol className="mt-20 grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {c.about.principles.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.1} className="bg-paper p-7 md:p-9">
                <span lang="en" className="display text-5xl text-signal">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-2">{p.body}</p>
              </Reveal>
            ))}
          </ol>

          <div className="mt-24 max-w-4xl">
            <div>
              <h3 className="label text-mute">{c.about.timelineLabel}</h3>
              <ol className="mt-6 border-t border-ink">
                {c.about.timeline.map((e) => (
                  <li key={e.title} className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-line py-5">
                    <span className="label pt-1 text-mute">{e.period}</span>
                    <span>
                      <span className="block font-medium">{e.title}</span>
                      {e.note && <span className="mt-1 block text-sm text-mute">{e.note}</span>}
                    </span>
                  </li>
                ))}
              </ol>
              <ul className="mt-8 flex gap-4">
                {c.about.languages.map((l) => (
                  <li key={l.name} className="flex-1 border border-line p-5">
                    <span className="label text-mute">{l.name}</span>
                    <span lang="en" className="display mt-2 block text-5xl">{l.score}</span>
                    <span className="label mt-2 block text-mute">{l.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ───────── Writing ───────── */}
        <section id="writing" className="mx-auto max-w-[1600px] scroll-mt-20 px-5 pb-32 md:px-10">
          <SectionLabel n="03">{c.writing.label}</SectionLabel>
          <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-md text-mute">{c.writing.note}</p>
            <Link href="/blog" className="label ink-link">
              {c.writing.all} →
            </Link>
          </div>
          <ul className="mt-8 border-t border-ink">
            {recent.map((post) => (
              <li key={post.slug} className="border-b border-line">
                <Link
                  href={`/blog/${post.slug}`}
                  data-cursor="↗"
                  lang="ko"
                  className="group grid gap-2 py-6 md:grid-cols-[8rem_1fr_auto] md:items-baseline md:gap-8"
                >
                  <time dateTime={post.publishedAt} className="label text-mute">
                    {post.publishedAt.slice(0, 10).replaceAll('-', '.')}
                  </time>
                  <span className="text-lg font-medium leading-snug transition-colors group-hover:text-signal-ink md:text-xl">
                    {post.title}
                  </span>
                  <span className="label hidden text-mute md:inline">{post.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <ContactSection c={c} />
    </>
  );
}
