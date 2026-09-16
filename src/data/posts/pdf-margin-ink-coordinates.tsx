import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          문제 상황
        </h2>
        <p className="mt-3 leading-relaxed">
          개인별 인증서 PDF를 헤드리스 크롬으로 렌더링해 인쇄까지 이어지는 파이프라인을 만들던 중, &quot;인쇄하면 좌우 여백이 다르다&quot;는 피드백이 반복해서 돌아왔다. 화면으로 미리보기를 하면 완벽히 대칭인데, 실제로 종이에 찍어보면 어딘가 틀어져 보인다는 것이었다. 처음에는 흔한 렌더링 오차 정도로 생각하고 가볍게 넘기려 했지만, 같은 보고가 계속 들어오면서 진지하게 원인을 추적하기 시작했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 시도와 실패
        </h2>
        <p className="mt-3 leading-relaxed">
          가장 먼저 의심한 건 페이지 크기였다. A4 규격과 실제 렌더링된 페이지 크기 사이에 미세한 오차가 있는지 확인하고 맞췄다. 다음으로는 배경으로 깔아둔 색상 사각형이 페이지 경계를 살짝 벗어나며 생기는 얇은 실선을 의심해 제거했다. 그다음엔 브라우저의 CSS 레이아웃 픽셀과 실제 PDF 페이지박스 사이에서 생기는 반올림 오차를 의심해 이 부분도 보정했다.
        </p>
        <p className="mt-3 leading-relaxed">
          세 가지를 순서대로 고칠 때마다 &quot;이번엔 해결됐겠지&quot; 싶었지만, 인쇄물을 받아본 쪽에서는 여전히 여백이 다르다고 했다. 나중에 보니 세 시도 모두 같은 실수를 반복하고 있었다 — 실측 없이 &quot;그럴듯한 원인&quot;을 추측하고 그 부분만 고친 것이었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          진짜 원인: 박스는 대칭인데 잉크는 아니었다
        </h2>
        <p className="mt-3 leading-relaxed">
          관점을 바꿔, 요소의 박스 좌표를 개발자 도구로 직접 측정해봤다. 결과는 완벽한 대칭이었다. 좌우 여백을 만드는 컨테이너도, 텍스트 블록도 픽셀 단위로 정확히 같았다.
        </p>
        <p className="mt-3 leading-relaxed">
          그렇다면 문제는 박스가 아니라 그 안의 텍스트 배치라는 뜻이었다. 이번엔 실제로 인쇄되는 글자의 잉크가 시작되고 끝나는 좌표를 직접 재봤다. 제목, 부제, 발급일 텍스트에서 정확히 자간(letter-spacing) 한 칸만큼의 어긋남이 나왔다. 박스는 대칭이어도 그 안에서 글자가 시각적으로 놓이는 방식은 대칭이 아닐 수 있다는 뜻이었다.
        </p>
        <p className="mt-3 leading-relaxed">
          원인을 추적해보니, 예전에 자간을 보정하려고 넣어둔 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">text-indent</code> 값이 있었는데, 이 값은 가운데 정렬 상태에서 이미 자동으로 상쇄되고 있었다. 즉 이미 상쇄된 값 위에 같은 보정을 한 번 더 얹은 셈이었고, 그 중복분이 정확히 자간 한 칸만큼의 시각적 어긋남으로 드러난 것이다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/pdf-margin-ink-coordinates/01.png"
            alt="박스는 대칭인데 잉크는 아니었다 — 측정 레이어와 자간 한 칸의 어긋남"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            박스는 대칭인데 잉크는 아니었다 — 측정 레이어와 자간 한 칸의 어긋남
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          해결
        </h2>
        <p className="mt-3 leading-relaxed">
          중복 보정용 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">text-indent</code>를 제거하자 좌우 여백 편차는 0.000mm로 떨어졌다. 하지만 여기서 끝내지 않고, 만들어진 PDF 파일을 헤드리스 크롬이 아닌 별도 엔진으로 다시 래스터화해서 좌표를 재측정했다. 같은 파일을 전혀 다른 렌더링 경로로 검증해, 파일 자체가 완벽히 대칭이라는 걸 한 번 더 확인한 것이다.
        </p>
        <p className="mt-3 leading-relaxed">
          그럼에도 이후에 편차가 보고된 경우가 있었는데, 원인은 두 가지였다. 하나는 미리보기 앱이 갱신된 파일을 자동으로 다시 읽지 않고 이전 렌더링 결과를 캐시해서 보여주는 문제, 다른 하나는 프린터 드라이버 자체가 좌우 비대칭인 인쇄 가능 영역을 갖고 있는 문제였다. 두 번째 원인은 소프트웨어로 고칠 수 없는 하드웨어·드라이버 영역이라, 대신 필요할 때 오프셋을 보정할 수 있는 옵션을 코드에 노출해두는 선에서 마무리했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프
        </h2>
        <p className="mt-3 leading-relaxed">
          &quot;느낌&quot;으로 들어오는 버그 리포트는 결국 소프트웨어 쪽 원인을 하나씩 다 제거한 뒤에야 하드웨어 책임으로 넘길 수 있었다. 만약 중간에 원인을 못 찾았다고 서둘러 &quot;프린터 문제일 것&quot;이라 단정했다면, 실제로 존재했던 소프트웨어 버그(중복 보정)를 영영 놓쳤을 것이다. 반대로 모든 편차를 소프트웨어 탓으로 돌리고 무한정 파고들었다면, 애초에 고칠 수 없는 프린터 하드웨어 특성 때문에 끝없이 시간을 썼을 것이다. 어느 쪽으로도 성급하게 단정하지 않고, 매 단계에서 측정 가능한 증거를 먼저 확보하는 순서를 지킨 것이 결국 가장 빠른 길이었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          교훈
        </h2>
        <p className="mt-3 leading-relaxed">
          레이아웃 대칭 버그는 요소의 박스 좌표만 재서는 잡히지 않을 수 있다. 폰트 렌더링, 자간, 정렬 같은 텍스트 배치 레이어가 개입하면 박스는 완벽히 대칭이어도 실제로 찍히는 잉크는 어긋난다. &quot;레이아웃이 이상하다&quot;는 보고를 받으면 CSS 박스 모델 확인에서 멈추지 말고, 한 단계 더 들어가 실제 렌더링 결과물의 좌표를 직접 재보는 습관이 필요하다.
        </p>
        <p className="mt-3 leading-relaxed">
          또 하나는 교차검증의 가치다. 최종 산출물을 원래 만든 엔진이 아닌 다른 엔진으로 다시 렌더링해서 비교하면, 렌더링 로직 자체의 버그와 뷰어·캐시 같은 주변 요인을 구분할 수 있다. 이 구분이 없으면 이미 고친 버그를 계속 다시 의심하며 같은 자리를 맴돌게 된다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'pdf-margin-ink-coordinates',
  title: '박스는 대칭인데 잉크는 삐뚤어진다: PDF 인쇄 여백 버그 추적기',
  description:
    '박스 좌표는 완벽히 대칭인데 인쇄물만 삐뚤어져 보였다. 추측으로 세 번 고치고 세 번 실패한 뒤, 잉크가 찍히는 좌표를 직접 재서 중복된 자간 보정을 찾아낸 기록.',
  publishedAt: '2026-08-12T00:00:00+09:00',
  readTime: '4분 읽기',
  tags: ['PDF', '헤드리스크롬', 'CSS', '디버깅', '인쇄'],
  faq: [
    {
      question: '화면에서는 대칭인데 인쇄물만 여백이 다른 이유는 무엇인가요?',
      answer:
        '요소의 박스 좌표가 대칭이어도 그 안에서 글자가 실제로 찍히는 위치는 다를 수 있다. letter-spacing 이 들어가면 마지막 글자 뒤에도 자간이 붙어 시각적 중심이 한 칸 밀린다. 박스를 재지 말고 잉크가 시작되고 끝나는 좌표를 재야 보인다.',
    },
    {
      question: 'text-indent 로 자간을 보정하는 게 왜 문제가 되나요?',
      answer:
        '가운데 정렬에서는 브라우저가 이미 자간 잔여분을 상쇄하고 있다. 그 위에 text-indent 로 같은 보정을 한 번 더 얹으면 상쇄가 두 번 일어나, 정확히 자간 한 칸만큼 반대로 밀린다.',
    },
    {
      question: '만들어진 PDF 가 진짜 대칭인지 어떻게 검증하나요?',
      answer:
        '만든 엔진이 아닌 다른 엔진으로 다시 래스터화해서 좌표를 재본다. 헤드리스 크롬이 만든 파일을 같은 크롬으로만 확인하면 같은 편향을 공유할 수 있어서 검증이 되지 않는다.',
    },
    {
      question: '그래도 인쇄물이 틀어지면 전부 소프트웨어 문제인가요?',
      answer:
        '아닐 수 있다. 미리보기 앱이 갱신된 파일을 캐시해 옛 렌더링을 보여주는 경우, 그리고 프린터 드라이버의 인쇄 가능 영역 자체가 좌우 비대칭인 경우가 있다. 후자는 코드로 고칠 수 없으니 오프셋 보정 옵션을 노출해 두는 선에서 마무리하는 것이 맞다.',
    },
  ],
  Content,
};
