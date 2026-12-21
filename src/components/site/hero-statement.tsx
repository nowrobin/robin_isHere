'use client';

import Link from 'next/link';
import { useState } from 'react';

type Part = [string, number?];
type Note = { n: number; text: string; href: string };

/**
 * 히어로 문장 + 각주.
 * 주장마다 위첨자 번호가 붙고, 번호에 올리면 아래 해당 각주가 강조된다 —
 * "말한 것에는 근거가 있다"는 걸 형식으로 보여 주는 장치.
 */
export default function HeroStatement({ parts, notes }: { parts: Part[]; notes: Note[] }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <p className="max-w-[30ch] break-keep text-[clamp(1.35rem,2.5vw,2.4rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink">
        {parts.map(([text, n], i) =>
          n ? (
            // 마지막 단어와 각주 번호는 붙여 둔다 — 번호만 다음 줄 맨 앞으로 떨어지지 않게.
            <span key={i}>
              {(() => {
                const cut = text.lastIndexOf(' ') + 1;
                const hl = `transition-colors duration-300 ${active === n ? 'bg-signal/15' : ''}`;
                return (
                  <>
                    {cut > 0 && <span className={hl}>{text.slice(0, cut)}</span>}
                    <span className="whitespace-nowrap">
                      <span className={hl}>{text.slice(cut)}</span>
                      <a
                        href={`#fn-${n}`}
                        onMouseEnter={() => setActive(n)}
                        onMouseLeave={() => setActive(null)}
                        onFocus={() => setActive(n)}
                        onBlur={() => setActive(null)}
                        className="tap ml-0.5 align-super font-mono text-[max(0.38em,11px)] text-signal-ink"
                        aria-describedby={`fn-${n}`}
                      >
                        [{n}]
                      </a>
                    </span>
                  </>
                );
              })()}
            </span>
          ) : (
            <span key={i}>{text}</span>
          ),
        )}
      </p>

      <ol className="mt-10 grid gap-x-8 gap-y-0 border-t border-line pt-5 text-sm text-ink-2 lg:grid-cols-3">
        {notes.map((note) => (
          <li
            key={note.n}
            id={`fn-${note.n}`}
            className={`flex gap-3 transition-opacity duration-300 ${
              active !== null && active !== note.n ? 'opacity-35' : 'opacity-100'
            }`}
          >
            <span className="shrink-0 whitespace-nowrap pt-2 font-mono text-xs text-signal-ink">[{note.n}]</span>
            <Link href={note.href} className="ink-link block py-1.5 leading-snug" data-cursor="↗">
              {note.text}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
