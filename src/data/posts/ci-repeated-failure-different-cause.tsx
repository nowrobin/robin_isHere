import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <p className="mt-3 leading-relaxed">
          결론부터 말하면 이렇다. CI가 같은 에러로 계속 죽으면, 그건 십중팔구 내 코드 문제가 아니다.
        </p>
        <p className="mt-3 leading-relaxed">
          PR 하나 머지하려고 CI를 세 번 다시 돌렸는데, 세 번 다 빨간불이었다. 문제는 그 세 번의 원인이 전부 달랐다는 거다. 처음엔 &quot;내 코드가 잘못됐겠지&quot; 하고 의심했는데, 파다 보니 순서대로 마이그레이션 충돌, GitHub CLI의 캐시 문제, 러너 포트 경합이 나왔다. 셋 다 내 PR과는 무관한 것들이었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          문제 상황
        </h2>
        <p className="mt-3 leading-relaxed">
          DB에 문서를 채워 넣고 이메일 템플릿을 HTML로 바꾸는 작업을 끝낸 뒤 PR을 올렸다. 비슷한 시기에 다른 PR 두 개도 같이 머지 대기 중이었다. 내 PR의 CI만 계속 빨간불이었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 시도와 실패
        </h2>
        <p className="mt-3 leading-relaxed">
          당연히 내 코드부터 의심했다. diff를 다시 읽고, 테스트를 로컬에서 돌리고, 별 이상을 못 찾았다. 로그를 열어보니 애초에 내 테스트 코드까지 가지도 못하고 있었다 — api 컨테이너가 뜨는 단계에서부터 죽고 있었다.
        </p>
        <p className="mt-3 leading-relaxed">
          에러 메시지는 이랬다.
        </p>
        <p className="mt-3 leading-relaxed">
          Multiple head revisions are present for given argument &#39;head&#39;
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          원인 1: main에 있던 마이그레이션 충돌
        </h2>
        <p className="mt-3 leading-relaxed">
          이건 내 PR이 아니라 main 자체의 문제였다. 서로 다른 두 마이그레이션이 같은 부모에서 독립적으로 분기된 채 각자 머지돼, main에 head가 두 개 남아 있었다. 내 PR은 마이그레이션을 하나도 추가하지 않았는데도 영향을 받는 구조였다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/ci-repeated-failure-different-cause/01.png"
            alt="Alembic head 두 개(before)와 일렬 재연결(after)"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            Alembic head 두 개(before)와 일렬 재연결(after)
          </figcaption>
        </figure>
        <p className="mt-3 leading-relaxed">
          다행히 다른 PR이 이미 이 문제를 고치는 중이었다. 고치는 방법은 두 가지였다. merge 마이그레이션을 새로 만들거나, 한쪽 head의 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">down_revision</code>을 다른 head 뒤로 옮겨 체인을 다시 일렬로 잇거나. 저장소에 이미 후자 방식의 선례가 있어서 그대로 따랐다. 실제 스키마 변경 없이 순서만 바꾸는 거라 안전했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          원인 2: 재실행이 재실행이 아니었다
        </h2>
        <p className="mt-3 leading-relaxed">
          그 PR을 머지하고 다시 CI를 돌렸다. 똑같은 에러가 또 났다.
        </p>
        <p className="mt-3 leading-relaxed">
          여기서 잠깐 &quot;재부모화 자체가 틀렸나&quot; 의심했다. 로컬 테스트 DB에 적용해보니 진짜로 실패했다. 그런데 빈 DB에 처음부터 마이그레이션을 올려보니 정상이었다 — 로컬에 남아 있던 낡은 스키마 상태가 문제였지, 재부모화는 멀쩡했다.
        </p>
        <p className="mt-3 leading-relaxed">
          CI가 여전히 실패하는 진짜 이유는 따로 있었다. <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">gh run rerun</code>은 PR의 base를 다시 계산하지 않는다. 머지 전 커밋을 그대로 재사용해서 돌리기 때문에, main이 업데이트돼도 CI는 옛날 상태 기준으로 돈다. 재실행 버튼을 누른다고 최신 main을 기준으로 다시 도는 게 아니었다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/ci-repeated-failure-different-cause/02.png"
            alt="gh run rerun은 옛 머지 커밋을 재사용한다 — 빈 커밋으로 새 머지 커밋 만들기"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            gh run rerun은 옛 머지 커밋을 재사용한다 — 빈 커밋으로 새 머지 커밋 만들기
          </figcaption>
        </figure>
        <p className="mt-3 leading-relaxed">
          브랜치에 빈 커밋 하나 푸시해서 새 이벤트를 만들었다. GitHub이 새 머지 커밋을 만들면서 최신 main 기준으로 다시 돌았고, 이 문제는 넘어갔다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          원인 3: 남의 CI와 포트 싸움
        </h2>
        <p className="mt-3 leading-relaxed">
          세 번째 실패는 또 다른 원인이었다. 이번에도 컨테이너 기동 단계에서 죽었는데, 로그를 보니 postgres 컨테이너가 뜨질 못하고 있었다.
        </p>
        <p className="mt-3 leading-relaxed">
          CI 설정이 postgres를 고정 호스트 포트로 붙이고 있었다. 문제는 이 프로젝트가 self-hosted 러너를 쓴다는 거였다 — GitHub이 매번 깨끗한 VM을 주는 게 아니라, 같은 머신을 여러 워크플로우가 공유한다. 마침 다른 브랜치의 CI가 같은 포트를 먼저 잡고 있었고, 내 CI는 포트를 못 잡아서 죽었다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/ci-repeated-failure-different-cause/03.png"
            alt="self-hosted 러너에서 두 CI가 같은 고정 포트를 두고 충돌"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            self-hosted 러너에서 두 CI가 같은 고정 포트를 두고 충돌
          </figcaption>
        </figure>
        <p className="mt-3 leading-relaxed">
          러너가 빌 때까지 기다렸다가 다시 돌리니 그린이 나왔다. 근본적으로는 포트를 동적으로 할당하도록 설정을 바꿔야 하는 문제지만, 이번엔 급한 불부터 끄는 쪽을 택했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프
        </h2>
        <p className="mt-3 leading-relaxed">
          재부모화를 고른 이유는 세 가지다. 저장소 컨벤션과 맞고, 스키마 자체는 안 건드리니 안전하고, head를 하나로 유지할 수 있어서다. merge 마이그레이션을 새로 만드는 방법도 있었지만 굳이 새 리비전을 하나 더 얹을 이유가 없었다.
        </p>
        <p className="mt-3 leading-relaxed">
          포트 충돌은 임시방편으로 넘겼다. 근본 해결(동적 포트 할당)은 다음 작업으로 미뤘다 — 지금 당장 급한 건 PR을 머지하는 거였지, CI 인프라를 다시 설계하는 게 아니었으니까.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          교훈
        </h2>
        <p className="mt-3 leading-relaxed">
          같은 에러 메시지가 반복된다고 같은 원인이라고 넘겨짚으면 안 된다. 세 번의 실패는 각각 완전히 다른 계층에서 났다 — 첫 번째는 DB 마이그레이션 상태, 두 번째는 CI 재실행 메커니즘, 세 번째는 공유 인프라의 동시성 문제. 코드는 처음부터 끝까지 죄가 없었다.
        </p>
        <p className="mt-3 leading-relaxed">
          CI가 같은 에러로 계속 죽으면, 코드보다 재실행 메커니즘이나 공유 인프라 쪽 동시성 문제부터 의심하는 게 맞다. 그리고 재실행이 또 실패해도 &quot;이번에도 똑같겠지&quot; 하고 넘기지 말고, 매번 로그를 처음부터 다시 읽어야 한다. 이게 전부다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'ci-repeated-failure-different-cause',
  title: 'CI가 세 번 빨간불이었다, 원인은 매번 달랐다',
  description:
    'PR 하나에 CI를 세 번 돌렸고 세 번 다 빨간불이었다. 마이그레이션 head 분기, 재실행의 base 재사용, 러너 포트 경합 — 원인은 매번 달랐고 전부 내 코드 밖에 있었다.',
  publishedAt: '2026-08-28T00:00:00+09:00',
  readTime: '5분 읽기',
  tags: ['CI/CD', 'GitHub Actions', 'Alembic', 'PostgreSQL', 'DevOps'],
  faq: [
    {
      question: 'CI 가 계속 같은 에러로 죽으면 무엇부터 확인해야 하나요?',
      answer:
        '내 변경과 그 에러 사이에 인과가 있는지부터 끊어서 확인한다. 마이그레이션을 하나도 추가하지 않았는데 마이그레이션 에러가 난다면 원인은 내 PR 이 아니라 base 쪽이다. 로그에서 내 테스트까지 도달은 했는지를 보면 금방 갈린다.',
    },
    {
      question: 'Alembic 의 Multiple head revisions 오류는 왜 생기나요?',
      answer:
        '서로 다른 두 마이그레이션이 같은 부모에서 각자 분기된 채 따로 머지되면 head 가 두 개 남는다. merge 마이그레이션을 새로 만들거나, 한쪽의 down_revision 을 다른 head 뒤로 옮겨 체인을 일렬로 다시 잇는다. 저장소에 선례가 있으면 그 방식을 따르는 편이 안전하다.',
    },
    {
      question: 'CI 재실행 버튼을 눌렀는데 왜 옛 결과가 그대로 나오나요?',
      answer:
        'gh run rerun 은 PR 의 base 를 다시 계산하지 않고 기존 머지 커밋을 그대로 재사용한다. main 이 고쳐져도 CI 는 옛 상태 기준으로 돈다. 빈 커밋을 하나 올려 새 머지 커밋을 만들어야 최신 base 로 다시 돈다.',
    },
    {
      question: 'self-hosted 러너에서 포트 경합은 어떻게 막나요?',
      answer:
        '고정 포트를 쓰면 같은 러너에서 동시에 도는 두 CI 가 충돌한다. 포트를 동적으로 할당하거나 잡 단위로 네트워크를 격리해야 한다.',
    },
  ],
  Content,
};
