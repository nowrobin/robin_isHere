'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { switchLocalePath, type Locale } from '@/lib/locale';

/** 언어는 주소로 나뉜다(`/…` ↔ `/en/…`). 그냥 반대 언어의 같은 페이지로 가는 링크다. */
export default function LocaleToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname() || '/';
  const other = switchLocalePath(pathname);

  return (
    <div className="label flex items-center gap-1">
      {(['ko', 'en'] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-40">/</span>}
          {l === locale ? (
            <span lang={l} aria-current="true" className="underline underline-offset-4">
              {l === 'ko' ? '한' : 'EN'}
            </span>
          ) : (
            <Link
              href={other.href}
              hrefLang={l}
              lang={l}
              aria-label={l === 'ko' ? '한국어로 보기' : 'View in English'}
              className="tap inline-block min-w-6 text-center opacity-50 hover:opacity-100"
            >
              {l === 'ko' ? '한' : 'EN'}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}
