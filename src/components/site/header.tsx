import Link from 'next/link';
import type { SiteContent } from '@/content/site';
import { localePath } from '@/lib/locale';
import LocaleToggle from './locale-toggle';
import SeoulClock from './clock';

/** 상단 고정 바. mix-blend-difference 라서 밝은 종이 위에서도, 검은 연락 섹션 위에서도 읽힌다. */
export default function Header({ c }: { c: SiteContent }) {
  const to = (path: string) => localePath(c.locale, path);
  const links = [
    { href: to('/#work'), label: c.nav.work },
    { href: to('/#about'), label: c.nav.about },
    { href: '/blog', label: c.nav.writing },
    { href: to('/#contact'), label: c.nav.contact },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-50 mix-blend-difference text-[#f1eee7]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 md:px-10">
        <Link href={to('/')} className="tap label -m-2 flex items-center gap-2 p-2" aria-label={c.meta.name}>
          <span className="inline-block h-2 w-2 rounded-full bg-current" />
          <span className="hidden sm:inline">{c.locale === 'ko' ? '한정욱' : 'J. HAN'}</span>
        </Link>
        <nav aria-label="Primary">
          <ul className="label flex gap-3 xs:gap-4 md:gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="ink-link inline-block min-w-6 text-center">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 md:gap-5">
          <span className="label hidden lg:inline">
            <SeoulClock />
          </span>
          <LocaleToggle locale={c.locale} />
        </div>
      </div>
    </header>
  );
}
