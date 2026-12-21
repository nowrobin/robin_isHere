'use client';

import { useEffect, useState } from 'react';

/** 서울 현재 시각. 서버 렌더에서는 비워 두고 마운트 후에 채운다(하이드레이션 불일치 방지). */
export default function SeoulClock() {
  const [now, setNow] = useState<string>('');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const update = () => setNow(fmt.format(new Date()));
    update();
    const id = setInterval(update, 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums" suppressHydrationWarning>
      SEOUL {now || '--:--'} KST
    </span>
  );
}
