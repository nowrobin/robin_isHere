'use client';

import { useEffect, useState } from 'react';
import { getContactEmail, getContactMailto } from '@/lib/contact';

/**
 * 하이드레이션 이후에만 실제 주소를 렌더한다.
 * 서버 HTML 에는 placeholder 만 들어가므로 정적 스크래핑에 잡히지 않는다.
 */
export default function ObfuscatedEmail({
  className,
  placeholder = '이메일 주소 보기',
}: {
  className?: string;
  placeholder?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // suppressHydrationWarning: 서버/클라이언트 출력이 의도적으로 다르다.
    return (
      <span className={className} suppressHydrationWarning>
        {placeholder}
      </span>
    );
  }

  return (
    <a href={getContactMailto()} className={className} suppressHydrationWarning>
      {getContactEmail()}
    </a>
  );
}
