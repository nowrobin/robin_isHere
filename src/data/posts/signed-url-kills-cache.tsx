import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          &quot;목록 이미지가 너무 느려요&quot;
        </h2>
        <p className="mt-3 leading-relaxed">
          한 프로젝트에서 목록 페이지 이미지가 느리다는 신고를 받았다. 화면은 단순하다. 카드 수십 개가 그리드로 깔리고, 카드마다 200px짜리 썸네일이 하나씩 붙는다. 그런데 스크롤을 내리면 썸네일이 한 장씩 뚝뚝 끊기며 떴다.
        </p>
        <p className="mt-3 leading-relaxed">
          원인은 뻔해 보였다. 그래서 더 의심스러웠다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 가설: 이미지 최적화가 없다
        </h2>
        <p className="mt-3 leading-relaxed">
          코드를 열자마자 후보가 보였다. <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">next/image</code>를 안 쓰고 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">&lt;img&gt;</code>로 원본을 그대로 박고 있었고, 이미지 처리 라이브러리인 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">sharp</code>도 안 깔려 있었다. 리사이즈도 WebP 변환도 없었다.
        </p>
        <p className="mt-3 leading-relaxed">
          바로 고치고 싶었다. &quot;원인 뻔하네, <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">next/image</code> 붙이고 끝내자.&quot; 근데 고치기 전에 일단 쟀다. 사실상 이게 이번 글의 전부다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          먼저 쟀다
        </h2>
        <p className="mt-3 leading-relaxed">
          브라우저 네트워크 탭에서 목록 한 번 로드에 실려오는 이미지 용량을 합쳐봤다.
        </p>
        <p className="mt-3 leading-relaxed">
          | 항목 | 값 | |---|---| | 썸네일 개수 | 31개 | | 개당 크기 | 약 2.5MB (원본 PNG) | | 목록 한 번 로드 총량 | 75.6MB |
        </p>
        <p className="mt-3 leading-relaxed">
          200px 타일 하나에 2.5MB짜리 원본이 들어가고 있었다. 첫 가설은 맞았다. 그런데 표를 보다가 더 이상한 걸 봤다.
        </p>
        <p className="mt-3 leading-relaxed">
          같은 페이지를 새로고침해도 총량이 안 줄었다.
        </p>
        <p className="mt-3 leading-relaxed">
          캐시가 하나도 안 걸리고 있었다는 뜻이다. 이미지를 줄이든 말든, 사용자는 매번 새로 받고 있었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          진짜 원인: URL이 매번 바뀐다
        </h2>
        <p className="mt-3 leading-relaxed">
          이미지는 오브젝트 스토리지 비공개 컨테이너에 있었고, 목록 API가 이미지마다 서명 URL을 발급해서 내려주고 있었다. TTL은 300초.
        </p>
        <div className="mt-4 rounded-xl border border-tertiary bg-quaternary p-5">
          <p className="font-semibold text-primaryColor">서명 URL(presigned URL): 비공개 오브젝트에 일정 시간만 접근하도록 서명을 붙여 발급하는 임시 URL</p>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-button p-4 text-sm text-beige">
          <code>{`# before: 목록 API가 이미지마다 매번 새 서명 URL을 발급한다
def image_url(blob_path: str) -> str:
    return presign_get(blob_path, ttl_seconds=300)`}</code>
        </pre>
        <p className="mt-3 leading-relaxed">
          의심되면 재보면 된다. 목록 API를 2초 간격으로 두 번 호출해서 응답을 비교했다. 이미지 경로는 같은데 서명 파라미터만 달랐다. 같은 이미지가 요청할 때마다 다른 URL로 내려오고 있었다.
        </p>
        <p className="mt-3 leading-relaxed">
          여기서 구조가 보인다. 브라우저 캐시도 CDN 캐시도 URL 전체를 키로 쓴다. 키가 매번 바뀌면 캐시는 걸릴 수가 없다. 코드 문제가 아니라 구조 문제다.
        </p>
        <p className="mt-3 leading-relaxed">
          정리하면 원인은 하나가 아니라 세 겹이었다.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed">
            <li>썸네일 자리에 원본이 그대로 서빙됨</li>
            <li>리사이즈·WebP 변환이 없음</li>
            <li>서명 URL이 매 요청 바뀌어 캐시가 원천 무효</li>
        </ol>
        <p className="mt-3 leading-relaxed">
          1번, 2번만 고쳤어도 용량은 줄었을 거다. 근데 &quot;왜 두 번째 방문도 느려요?&quot;가 곧 다시 왔을 거다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/signed-url-kills-cache/01.png"
            alt="캐시 키가 매번 바뀌는 메커니즘"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            캐시 키가 매번 바뀌는 메커니즘
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          해결: 자산 성격으로 경로를 가른다
        </h2>
        <p className="mt-3 leading-relaxed">
          썸네일은 애초에 아무나 봐도 되는 공개 자산이다. 서명이 필요 없는데 서명을 붙이고 있었던 거다. 그래서 백엔드에서 자산 성격에 따라 경로를 갈랐다.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-button p-4 text-sm text-beige">
          <code>{`# after: 공개 컨테이너는 캐시 가능한 안정 URL, 비공개는 서명 URL 유지
def image_url(blob_path: str, *, public: bool) -> str:
    if public:
        return f"{PUBLIC_ASSET_BASE}/{blob_path}"
    return presign_get(blob_path, ttl_seconds=300)`}</code>
        </pre>
        <p className="mt-3 leading-relaxed">
          프론트는 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">next/image</code>에 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">sharp</code>를 붙여 리사이즈랑 WebP 변환을 켰다. 배포가 standalone 빌드라, <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">sharp</code>의 리눅스 바이너리가 실제로 번들에 트레이싱되는지 lockfile까지 확인하고 나서야 끝났다고 봤다. 로컬에서만 되는 최적화는 최적화가 아니니까.
        </p>
        <p className="mt-3 leading-relaxed">
          | 항목 | 전 | 후 | |---|---|---| | 목록 한 번 로드 총량 | 75.6MB | 2.86MB | | 재방문 시 | 전량 재다운로드 | 캐시 히트 |
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/signed-url-kills-cache/02.png"
            alt="서명 URL이 캐시를 죽이는 구조 — before/after"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            서명 URL이 캐시를 죽이는 구조 — before/after
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프: TTL을 왜 안 늘렸나
        </h2>
        <p className="mt-3 leading-relaxed">
          제일 손 덜 가는 선택지는 따로 있었다. 서명 URL의 TTL을 하루로 늘리면 같은 URL이 하루는 유지되니 캐시도 어느 정도 걸린다. 근데 그 컨테이너엔 공개하면 안 되는 자산도 같이 있었다. TTL을 늘리면 한 번 발급된 링크가 하루 동안 살아있고, 그만큼 접근 통제가 느슨해진다.
        </p>
        <p className="mt-3 leading-relaxed">
          캐시 이득이랑 통제 범위는 자산 성격별로 나눠야 한다. 공개 자산은 안정 URL로 캐시를 살리고, 비공개는 짧은 TTL 서명 URL을 둔 채 캐시를 포기했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          결론
        </h2>
        <p className="mt-3 leading-relaxed">
          &quot;느려요&quot;는 원인이 하나라는 보장이 없다. 첫 원인이 뻔할수록 그 뒤에 숨은 두 번째, 세 번째를 놓치기 쉽다.
        </p>
        <p className="mt-3 leading-relaxed">
          그리고 코드 열기 전에 숫자부터 재야 한다. 서명 URL이 캐시를 죽이고 있다는 건 코드 리뷰로는 안 나온다. 용량을 합쳐보고, 같은 요청을 두 번 날려 URL을 비교해봐야 보인다.
        </p>
        <p className="mt-3 leading-relaxed">
          인증 방식은 성능 설계의 일부다. 서명 URL은 편한 접근 통제 수단이지만, URL을 캐시 키로 쓰는 모든 계층을 무력화한다. 이 자산에 서명이 정말 필요한가. 그 질문이 최적화의 출발점이었다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'signed-url-kills-cache',
  title: '이미지를 줄여도 안 빨라졌다 — 서명 URL이 캐시를 죽이고 있었다',
  description:
    '목록 이미지가 느리다는 신고. 최적화가 없는 건 맞았지만 고치기 전에 쟀더니 진짜 범인은 따로 있었다 — 매번 새로 발급되는 서명 URL이 브라우저 캐시를 통째로 무력화하고 있었다.',
  publishedAt: '2026-09-06T00:00:00+09:00',
  readTime: '5분 읽기',
  tags: ['성능최적화', '캐싱', 'Next.js', '오브젝트스토리지', '트러블슈팅'],
  faq: [
    {
      question: '이미지 최적화를 했는데도 안 빨라지면 무엇을 의심해야 하나요?',
      answer:
        '캐시가 아예 동작하지 않는 경우를 의심한다. 새로고침을 해도 전송량이 그대로라면 용량 문제가 아니라 캐시 미스 문제다. 고치기 전에 먼저 재야 하는 이유가 이것이다.',
    },
    {
      question: '서명 URL 이 왜 브라우저 캐시를 무력화하나요?',
      answer:
        '서명 URL 은 요청할 때마다 서명과 만료 파라미터가 달라진다. 브라우저 캐시 키는 쿼리스트링을 포함한 URL 전체라, 같은 이미지여도 매번 다른 리소스로 취급돼 새로 내려받는다.',
    },
    {
      question: '그럼 서명 URL 을 아예 쓰지 말아야 하나요?',
      answer:
        '공개해도 되는 자산만 안정적인 URL 로 바꾸면 된다. 비공개 자산에는 서명 URL 이 필요하니 그대로 두고, 공개와 비공개를 경로나 컨테이너 단위로 갈라 두는 것이 현실적이다.',
    },
    {
      question: '캐시가 실제로 먹고 있는지 어떻게 확인하나요?',
      answer:
        '같은 페이지를 새로고침한 뒤 네트워크 탭의 전송량 합계를 비교한다. 줄지 않으면 캐시가 안 먹는 것이고, 개별 요청이 disk 또는 memory cache 로 뜨는지도 같이 본다.',
    },
  ],
  Content,
};
