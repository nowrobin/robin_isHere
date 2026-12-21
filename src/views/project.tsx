import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { alternates, localePath, type Locale } from '@/lib/locale';
import { getContent, ALL_SLUGS, type Media } from '@/content/site';
import { getPostBySlug } from '@/data/posts';
import { siteUrl } from '@/lib/site-url';
import Header from '@/components/site/header';
import Reveal from '@/components/site/reveal';
import ContactSection from '@/components/site/contact-section';
import { jsonLd } from '@/lib/json-ld';

export function projectParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export function projectMetadata(locale: Locale, slug: string): Metadata {
  const c = getContent(locale);
  const p = c.projects.find((x) => x.slug === slug);
  if (!p) return {};
  const path = `/project/${p.slug}`;
  return {
    title: p.title,
    description: p.summary,
    alternates: alternates(locale, path),
    openGraph: { title: `${p.title} — ${c.meta.name}`, description: p.summary, url: localePath(locale, path), type: 'article' },
  };
}

function MediaItem({ m }: { m: Media }) {
  return (
    <figure>
      <div className="overflow-hidden border border-line bg-paper-2">
        {m.kind === 'video' ? (
          <video src={m.src} autoPlay muted loop playsInline preload="metadata" className="aspect-video w-full object-contain" />
        ) : (
          <Image src={m.src} alt={m.caption} width={1600} height={1000} className="aspect-video w-full object-contain" />
        )}
      </div>
      {m.caption && <figcaption className="label mt-3 text-mute">{m.caption}</figcaption>}
    </figure>
  );
}

export default function ProjectView({ locale, slug }: { locale: Locale; slug: string }) {
  const c = getContent(locale);
  const idx = c.projects.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const p = c.projects[idx];
  const next = c.projects[(idx + 1) % c.projects.length];
  const t = c.project;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: c.meta.name, item: `${siteUrl()}${localePath(locale, '/')}`.replace(/\/$/, '') },
      { '@type': 'ListItem', position: 2, name: p.title, item: `${siteUrl()}${localePath(locale, `/project/${p.slug}`)}` },
    ],
  };

  const facts = [
    p.client && { k: t.client, v: p.client },
    { k: t.role, v: p.role },
    p.team && { k: t.team, v: p.team },
    { k: t.period, v: p.period.endsWith('— ') ? `${p.period}${t.present}` : p.period },
    { k: t.stack, v: p.stack.join(' · ') },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
      <Header c={c} />
      <main id="main" className="mx-auto max-w-[1600px] px-5 pb-28 pt-28 md:px-10 md:pt-36">
        <Link href={`${localePath(locale, '/')}#work`} className="label ink-link text-mute">
          ← {t.back}
        </Link>

        <header className="mt-10">
          <p className="label flex items-center gap-3 text-mute">
            <span className="text-signal-ink">{String(idx + 1).padStart(2, '0')}</span>
            {p.kicker}
          </p>
          <h1 className="display mt-6 text-[clamp(3.4rem,10vw,10rem)] animate-fade">{p.title}</h1>
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <p className="max-w-[40ch] text-[clamp(1.2rem,2vw,1.7rem)] leading-[1.45] text-ink-2">{p.summary}</p>
            <dl className="border-t border-ink">
              {facts.map((f) => (
                <div key={f.k} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-line py-3">
                  <dt className="label pt-0.5 text-mute">{f.k}</dt>
                  <dd className="text-sm">{f.v}</dd>
                </div>
              ))}
              {(p.link || p.repo) && (
                <div className="flex flex-wrap gap-5 py-4">
                  {p.link && (
                    <a href={p.link.href} target="_blank" rel="noreferrer" className="label ink-link text-ink" data-cursor="↗">
                      {p.link.label} ↗
                    </a>
                  )}
                  {p.repo && (
                    <a href={p.repo} target="_blank" rel="noreferrer" className="label ink-link text-ink" data-cursor="↗">
                      GitHub ↗
                    </a>
                  )}
                </div>
              )}
            </dl>
          </div>
        </header>

        {/* 대표 숫자 — 표지 역할 */}
        <Reveal className="mt-20 bg-ink px-6 py-14 text-paper md:px-12 md:py-20">
          {p.cover ? (
            <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
              {p.cover.kind === 'video' ? (
                <video src={p.cover.src} autoPlay muted loop playsInline preload="metadata" className="aspect-video w-full object-contain" />
              ) : (
                <Image src={p.cover.src} alt={p.title} width={1440} height={900} priority className="aspect-video w-full object-cover" />
              )}
              <div>
                <div lang="en" className="display text-[clamp(3rem,6vw,6rem)] text-signal">{p.metric.value}</div>
                <p className="mt-3 text-paper/75">{p.metric.label}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div lang="en" className="display text-[clamp(3.6rem,11vw,11rem)] text-signal">{p.metric.value}</div>
              <div className="max-w-xs">
                <p className="text-lg text-paper/85">{p.metric.label}</p>
                {p.group === 'work' && <p className="label mt-4 text-paper/60">{t.nda}</p>}
              </div>
            </div>
          )}
        </Reveal>

        {p.highlights.length > 0 && (
          <section className="mt-28" aria-labelledby="hl">
            <h2 id="hl" className="label text-mute">§ {t.highlights}</h2>
            <ol className="mt-8 border-t border-ink">
              {p.highlights.map((h, i) => (
                <Reveal as="li" key={h.title} className="grid gap-3 border-b border-line py-8 md:grid-cols-[4rem_1fr_1.6fr] md:gap-10">
                  <span className="label text-signal-ink">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{h.title}</h3>
                  <p className="leading-relaxed text-ink-2">{h.body}</p>
                </Reveal>
              ))}
            </ol>
          </section>
        )}

        {p.challenges.length > 0 && (
          <section className="mt-28" aria-labelledby="ch">
            <h2 id="ch" className="label text-mute">§ {t.challenges}</h2>
            <div className="mt-8 grid gap-6">
              {p.challenges.map((ch) => {
                const post = ch.post ? getPostBySlug(ch.post) : undefined;
                return (
                  <Reveal key={ch.title} className="border border-ink p-6 md:p-10">
                    <h3 className="max-w-[28ch] text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{ch.title}</h3>
                    <dl className="mt-8 grid gap-8 md:grid-cols-3">
                      {[
                        [t.problem, ch.problem],
                        [t.approach, ch.approach],
                        [t.result, ch.result],
                      ].map(([k, v], i) => (
                        <div key={k}>
                          <dt className={`label ${i === 2 ? 'text-signal-ink' : 'text-mute'}`}>{k}</dt>
                          <dd className={`mt-3 leading-relaxed ${i === 2 ? 'font-medium text-ink' : 'text-ink-2'}`}>{v}</dd>
                        </div>
                      ))}
                    </dl>
                    {post && (
                      <Link href={`/blog/${post.slug}`} className="label ink-link mt-8 inline-block text-ink" data-cursor="↗">
                        {t.readPost} — {post.title} →
                      </Link>
                    )}
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}

        {p.media.length > 0 && (
          <section className="mt-28" aria-labelledby="ga">
            <h2 id="ga" className="label text-mute">§ {t.gallery}</h2>
            <div className="mt-8 grid gap-10 md:grid-cols-2">
              {p.media.map((m) => (
                <Reveal key={m.src}>
                  <MediaItem m={m} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <Link
          href={localePath(locale, `/project/${next.slug}`)}
          data-cursor={c.work.view}
          className="group mt-32 block border-t border-ink pt-8"
        >
          <span className="label text-mute">{t.next} →</span>
          <span className="display mt-4 block text-[clamp(3rem,9vw,9rem)] transition-transform duration-500 group-hover:translate-x-4">
            {next.title}
          </span>
        </Link>
      </main>
      <ContactSection c={c} />
    </>
  );
}
