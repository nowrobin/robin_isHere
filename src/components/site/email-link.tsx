'use client';

import { useEffect, useState } from 'react';
import { getContactEmail, getContactMailto } from '@/lib/contact';

/** 하이드레이션 이후에만 실제 주소를 렌더한다 — 서버 HTML 에는 주소 문자열이 남지 않는다. */
export default function EmailLink({ placeholder, className }: { placeholder: string; className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <span className={className} suppressHydrationWarning>
        {placeholder}
      </span>
    );
  }
  return (
    <a href={getContactMailto()} className={className} data-cursor="✉" suppressHydrationWarning>
      {getContactEmail()}
    </a>
  );
}
