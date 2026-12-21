'use client';

import { useEffect, useRef, useState } from 'react';

const GLYPHS = '0123456789→.%×+#/';

/**
 * 화면에 들어오면 글자가 무작위로 돌다가 제자리에 멈춘다(스플릿 플랩 느낌).
 * 서버 HTML 에는 최종 값이 그대로 들어간다 — 검색엔진·스크린리더는 항상 실제 값을 읽는다.
 */
export default function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 900;
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          const settled = Math.floor(p * text.length);
          setShown(
            text
              .split('')
              .map((ch, i) =>
                i < settled || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
              )
              .join(''),
          );
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
