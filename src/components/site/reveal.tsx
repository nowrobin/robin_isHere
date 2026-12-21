'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * 화면에 들어올 때 아래에서 살짝 떠오른다 — IntersectionObserver + CSS 만 쓴다(애니메이션 라이브러리 없음).
 *
 * 서버 HTML 에서는 항상 보이는 상태로 나간다. 마운트 뒤 "아직 화면 아래"에 있는 요소만 잠깐 숨겼다가
 * 들어올 때 보여 주므로, JS 가 늦거나 없어도 내용이 가려지지 않는다.
 */
export default function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'section';
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // 이미 보이는 건 건드리지 않는다

    el.dataset.reveal = 'hidden';
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.reveal = 'shown';
        io.disconnect();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  );
}
