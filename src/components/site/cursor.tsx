'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * 정밀 포인터(마우스)에서만 켜지는 커서.
 * data-cursor="라벨" 이 달린 요소 위에서는 원이 커지고 라벨을 보여 준다.
 * 터치 기기·동작 줄이기 설정에서는 아무것도 하지 않는다.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add('has-cursor');

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      setSeen(true);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('a, button, [data-cursor]');
      setHovering(!!target);
      setLabel(target?.dataset.cursor ?? null);
    };
    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const leave = () => setHovering(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  if (!enabled) return null;

  const size = label ? 84 : hovering ? 44 : 12;
  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none fixed left-0 top-0 z-[90] mix-blend-difference transition-opacity ${seen ? 'opacity-100' : 'opacity-0'}`}
    >
      <div
        className="label flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#f1eee7] text-[0.62rem] text-[#141412] transition-[width,height] duration-300 ease-out"
        style={{ width: size, height: size }}
      >
        {label}
      </div>
    </div>
  );
}
