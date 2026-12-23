'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/content/site';
import { localePath, type Locale } from '@/lib/locale';
import { posterOf } from './lazy-video';

/**
 * 편집 디자인식 작업 목록. 행에 마우스를 올리면 미리보기 카드가 커서를 따라온다.
 * 화면이 있는 프로젝트는 영상, 고객사 프로젝트는 대표 숫자를 활자로 보여 준다.
 */
export default function WorkList({
  projects,
  startIndex = 1,
  viewLabel,
  locale,
}: {
  locale: Locale;
  projects: Project[];
  startIndex?: number;
  viewLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0 });

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const tick = () => {
      const p = pos.current;
      p.cx += (p.x - p.cx) * 0.14;
      p.cy += (p.y - p.cy) * 0.14;
      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(${p.cx + 28}px, ${p.cy - 120}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const current = active !== null ? projects[active] : null;

  return (
    <div className="relative">
      <ul className="border-t border-ink" onMouseLeave={() => setActive(null)}>
        {projects.map((p, i) => (
          <li key={p.slug} className="border-b border-line">
            <Link
              href={localePath(locale, `/project/${p.slug}`)}
              data-cursor={viewLabel}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="group grid grid-cols-[2.2rem_1fr_auto] items-baseline gap-x-4 py-6 md:grid-cols-[4rem_1.3fr_1fr_5rem] md:py-8"
            >
              <span className="label text-mute">{String(startIndex + i).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="block text-[clamp(1.5rem,3.4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3">
                  {p.title}
                </span>
                <span className="mt-2 block text-sm text-mute md:hidden">{p.kicker}</span>
                <span className="mt-1 block font-mono text-xs text-signal-ink md:hidden">
                  {p.metric.value} — {p.metric.label}
                </span>
              </span>
              <span className="hidden text-sm leading-snug text-ink-2 md:block">{p.kicker}</span>
              <span className="label text-right text-mute">
                {p.year}
                <span className="ml-2 inline-block transition-transform duration-300 group-hover:-rotate-45" aria-hidden>
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* 커서를 따라오는 미리보기 — 장식용이라 보조기기에는 숨긴다 */}
      <div
        ref={cardRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
      >
        <div
          className={`w-[340px] overflow-hidden bg-ink text-paper shadow-2xl transition-[opacity,scale] duration-300 ease-out ${
            current ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
          }`}
        >
          {current && <Preview project={current} />}
        </div>
      </div>
    </div>
  );
}

function Preview({ project }: { project: Project }) {
  if (project.cover?.kind === 'image') {
    return (
      <div className="relative aspect-[4/3]">
        {/* eslint-disable-next-line @next/next/no-img-element -- 커서를 따라다니는 장식용 미리보기 */}
        <img src={project.cover.src} alt="" className="h-full w-full object-cover" />
        <span className="label absolute bottom-3 left-3 bg-ink px-2 py-1">{project.metric.value}</span>
      </div>
    );
  }
  if (project.cover?.kind === 'video') {
    return (
      <div className="relative aspect-[4/3]">
        <video
          key={project.cover.src}
          src={project.cover.src}
          poster={posterOf(project.cover.src)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
        <span className="label absolute bottom-3 left-3 bg-ink px-2 py-1">{project.metric.value}</span>
      </div>
    );
  }
  return (
    <div className="flex aspect-[4/3] flex-col justify-between p-6">
      <span className="label text-paper/60">{project.kicker}</span>
      <div>
        <div lang="en" className="display text-[3.2rem] leading-none text-signal">{project.metric.value}</div>
        <div className="mt-3 text-sm text-paper/80">{project.metric.label}</div>
      </div>
    </div>
  );
}
