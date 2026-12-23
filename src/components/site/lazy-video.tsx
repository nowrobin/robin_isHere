'use client';

import { useEffect, useRef } from 'react';

/** `/videos/x.mp4` → `/videos/x.jpg` (같은 이름의 첫 프레임 포스터) */
export const posterOf = (src: string) => src.replace(/\.mp4$/, '.jpg');

/**
 * 화면에 들어왔을 때만 받아서 재생하는 영상.
 * 처음엔 포스터 이미지만 보이고(preload="none"), 화면 밖으로 나가면 멈춘다.
 * 동작 줄이기 설정이면 자동재생 없이 컨트롤만 보여 준다.
 */
export default function LazyVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={posterOf(src)}
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
}
