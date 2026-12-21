import Link from 'next/link';
import { posts } from '@/data/posts';

export default function BlogDashboardPage() {
  return (
    <main id="main" lang="ko" className="mx-auto max-w-[1600px] px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <p className="label text-mute">§ Writing</p>
      <h1 className="display mt-6 text-[clamp(4rem,14vw,13rem)]">
        블로그<span className="text-signal">.</span>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-ink-2">
        실제로 부딪힌 문제와, 원인을 좁혀 간 판단 과정을 씁니다.
      </p>

      <ul className="mt-16 border-t border-ink">
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-line">
            <Link
              href={`/blog/${post.slug}`}
              data-cursor="↗"
              className="group grid gap-3 py-8 md:grid-cols-[9rem_1fr_14rem] md:gap-10"
            >
              <time dateTime={post.publishedAt} className="label pt-1.5 text-mute">
                {post.publishedAt.slice(0, 10).replaceAll('-', '.')}
              </time>
              <span>
                <span className="block text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-signal-ink md:text-2xl">
                  {post.title}
                </span>
                <span className="mt-2 block max-w-[62ch] leading-relaxed text-ink-2 line-clamp-2">
                  {post.description}
                </span>
              </span>
              <span className="flex flex-wrap content-start gap-2 md:justify-end">
                {post.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="label rounded-full border border-line px-2.5 py-1 text-mute">
                    {tag}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {posts.length === 0 && <p className="py-20 text-center text-mute">아직 작성된 글이 없습니다.</p>}
    </main>
  );
}
