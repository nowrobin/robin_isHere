import Link from 'next/link';

/** 404 화면 — 한국어·영어 구역과 "어느 경로에도 안 맞는 주소"(global-not-found)가 같이 쓴다. */
export default function NotFoundView({ home = '/' }: { home?: string }) {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col justify-between px-5 py-10 md:px-10">
      <p className="label text-mute">404 — Not found</p>
      <div>
        <h1 lang="en" className="display text-[clamp(5rem,22vw,22rem)]">
          4<span className="italic text-signal">0</span>4
        </h1>
        <p className="mt-6 max-w-md text-lg text-ink-2">
          찾으시는 페이지가 없습니다. <span lang="en">This page doesn’t exist.</span>
        </p>
      </div>
      <Link href={home} className="label ink-link self-start">
        ← Home
      </Link>
    </main>
  );
}
