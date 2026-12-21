import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getPostBySlug, posts } from '@/data/posts';

export const alt = '블로그 글';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// 글마다 빌드 때 한 번 그려 둔다. 없는 글 주소는 그리지 않고 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

// 파비콘은 파일에서 바로 읽는다. 빌드 중에는 배포 주소가 아직 없거나(미리보기) 로그인으로 막혀 있어서
// 주소로 불러오면 이미지 생성이 실패한다.
const favicon = () =>
  readFile(join(process.cwd(), 'public/favicon/favicon-32x32.png')).then(
    (buf) => `data:image/png;base64,${buf.toString('base64')}`,
  );

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  const title = post?.title ?? '블로그';
  const description = post?.description ?? '';
  const icon = await favicon();

  return new ImageResponse(
    (
      <div
        style={{
          background: '#141412',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
        }}
      >
        {/* 상단: 파비콘 + 이름 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <img
            src={icon}
            width={36}
            height={36}
            style={{ borderRadius: 6 }}
            alt=""
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: '#f1eee7', letterSpacing: '0.02em' }}>
              한정욱
            </span>
            <span style={{ fontSize: 13, color: '#ff4a1c', letterSpacing: '0.12em' }}>
              JUNGWOOK HAN
            </span>
          </div>
        </div>

        {/* 본문: 제목 + 설명 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              fontSize: 48,
              fontWeight: 'bold',
              color: '#f1eee7',
              lineHeight: 1.3,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 20,
              color: 'rgba(241,238,231,0.72)',
              lineHeight: 1.6,
              maxWidth: '85%',
            }}
          >
            {description}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
