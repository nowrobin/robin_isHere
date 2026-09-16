import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          결론부터
        </h2>
        <p className="mt-3 leading-relaxed">
          크론이 10분마다 죽고 있었다. 원인은 코드가 아니라 비밀번호를 바꾼 방식이었다. 결론부터 말하면 이렇다: <strong>커넥션 풀러가 DB 자격증명을 따로 들고 있다면, 비밀번호는 두 곳에서 동시에 바뀌어야 한다.</strong> 그리고 이 사실을 몰라도, 접근 권한 하나 없이 메트릭만으로 원인을 좁힐 수 있었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          상황: 낯선 에러 문자열
        </h2>
        <p className="mt-3 leading-relaxed">
          Production cron이 10분 주기로 실행되는 서비스였다. 어느 날부터 이 cron이 계속 실패 알림을 보내기 시작했다. 측정, 콘텐츠 생성, 예약 발행 — 크론에 걸린 작업이 전부 멈췄다.
        </p>
        <p className="mt-3 leading-relaxed">
          로그에 찍힌 에러 메시지는 이랬다.
        </p>
        <p className="mt-3 leading-relaxed">
          <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">server login has been failing... (server_login_retry)</code>
        </p>
        <p className="mt-3 leading-relaxed">
          이런 문자열, 코드베이스 어디에도 없었다. grep을 아무리 돌려도 안 나온다. 우리 코드가 만든 에러가 아니라는 뜻이다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 시도: 그럴듯한 가설 두 개, 둘 다 틀렸다
        </h2>
        <p className="mt-3 leading-relaxed">
          먼저 의심한 건 커넥션 고갈이었다. 흔한 패턴이니까. 그런데 앱의 DB 읽기 자체는 멀쩡했다 — Prisma를 직접 호출하는 페이지들이 계속 200을 뱉고 있었다. 활성 커넥션 수도 어떤 수준에서 평평하게 유지되고 있었는데, 이게 pool size 설정에 따른 정상 상태라는 걸 확인하고 이 가설은 접었다.
        </p>
        <p className="mt-3 leading-relaxed">
          다음 후보는 CPU 크레딧 소진이었다. 버스터블 VM이라 크레딧이 바닥나면 성능이 갑자기 떨어질 수 있다. 그런데 크레딧 그래프를 열어보니 거의 줄지 않고 있었다. 이것도 아니었다.
        </p>
        <p className="mt-3 leading-relaxed">
          그럴듯한 가설 두 개가 나란히 틀렸다는 것 자체가 힌트였다. 흔한 원인이 아니라는 뜻이니까.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/pgbouncer-stale-credential/01.png"
            alt="장애 원인을 좁혀간 순서 — 두 가설 기각과 15초 실패 주기"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            장애 원인을 좁혀간 순서 — 두 가설 기각과 15초 실패 주기
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          원인을 좁힌 방법: 자격증명 없이 메트릭만으로
        </h2>
        <p className="mt-3 leading-relaxed">
          이 시점에서 나한테는 DB 접근 권한이 없었다. 있는 건 Azure 메트릭뿐이었다. 그래서 숫자만 봤다.
        </p>
        <p className="mt-3 leading-relaxed">
          실패 알림이 5분당 정확히 20건씩 찍히고 있었다. 20건/5분 = 15초 간격. 이 숫자가 낯익었다 — PgBouncer의 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">server_login_retry</code> 기본값이 15초다. 우연이라기엔 너무 정확했다.
        </p>
        <p className="mt-3 leading-relaxed">
          성공 로그인 수는 장애 전후로 똑같은데, 활성 커넥션은 서서히 줄고 있었다. 이 조합을 이렇게 읽었다: 새로 들어오는 클라이언트 요청에는 문제가 없는데, PgBouncer가 백엔드(실제 DB) 쪽으로 새 커넥션을 못 열고 있다. 기존에 열려 있던 커넥션들이 하나씩 수명을 다해 닫히는데, 그 자리를 채울 새 커넥션이 안 열리니 풀이 서서히 말라가는 중이었다.
        </p>
        <p className="mt-3 leading-relaxed">
          정리하면 이렇다. 클라이언트 → PgBouncer 구간은 멀쩡하고, PgBouncer → 실제 DB 구간에서만 로그인이 계속 실패하고 있었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          진짜 원인: 비밀번호를 바꿨는데, 한 곳에서만 바꿨다
        </h2>
        <p className="mt-3 leading-relaxed">
          PgBouncer는 백엔드 DB 로그인용 자격증명을 자기 설정 파일(<code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">userlist.txt</code>)에 따로 들고 있다. DB 본체의 비밀번호와는 별개의 사본이다.
        </p>
        <p className="mt-3 leading-relaxed">
          며칠 전 DB 비밀번호를 교체했다. DB 본체에는 반영됐다. 그런데 PgBouncer의 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">userlist.txt</code>는 갱신되지 않았다. 그래서 PgBouncer는 옛 비밀번호로 계속 백엔드 로그인을 시도하고 있었고, 15초마다 실패하고 있었다. 클라이언트 입장에서 아무 문제가 없어 보인 이유가 여기 있다 — PgBouncer가 클라이언트를 받아주는 것과, PgBouncer가 실제 DB에 로그인하는 것은 완전히 다른 두 개의 인증 구간이기 때문이다.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/pgbouncer-stale-credential/02.png"
            alt="비밀번호를 한 곳에서만 바꿨을 때 — 풀러의 자격증명 사본 before/after"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            비밀번호를 한 곳에서만 바꿨을 때 — 풀러의 자격증명 사본 before/after
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          해결: SSH로 직접, 화면엔 아무것도 안 찍고
        </h2>
        <p className="mt-3 leading-relaxed">
          원래 계획은 Azure Portal의 VM 원격 명령 기능을 쓰는 거였다. 그런데 조직 정책상 자동 승인이 막혀 있었다. 그래서 사용자가 갖고 있던 SSH 키로 직접 접속하는 방식으로 바꿨다.
        </p>
        <p className="mt-3 leading-relaxed">
          <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">userlist.txt</code>를 고칠 때도 신경 쓴 게 있다. 셸 히스토리나 Azure 활동 로그에 새 비밀번호가 평문으로 남으면 안 된다. 그래서 명령줄에 비밀번호를 넣는 방식 대신 에디터로 파일을 직접 열어 수정했다. 저장하자마자 실패율이 0으로 떨어졌다.
        </p>
        <p className="mt-3 leading-relaxed">
          재발 방지용으로 사전점검·회전 스크립트도 하나 만들어 전달했다. 이 스크립트가 하는 일은 딱 하나다 — 풀러 쪽 계정 설정이 &quot;존재하는지&quot; 확인하는 것. 비밀번호 값 자체는 화면에 절대 찍지 않는다. 값을 보지 않아도 &quot;설정이 있다/없다&quot;, &quot;갱신됐다/안 됐다&quot;는 판단은 충분히 가능하다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프
        </h2>
        <p className="mt-3 leading-relaxed">
          원격 명령 대신 SSH를 선택한 건 속도보다 확실성을 택한 거다. Portal 승인 정책을 우회하려고 애쓰는 대신, 이미 있는 접근 경로로 돌아갔다.
        </p>
        <p className="mt-3 leading-relaxed">
          비밀번호를 명령줄 인자로 넘기지 않고 에디터로 직접 수정한 것도 같은 판단이다. 손은 조금 더 가지만, 로그에 값이 남을 가능성을 원천 차단한다. 진단 속도와 안전성 중 하나를 고르라면, 이런 상황에서는 안전성이 이긴다. 몇 초 아끼자고 비밀번호를 로그에 남기는 건 배보다 배꼽이 크다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          교훈
        </h2>
        <p className="mt-3 leading-relaxed">
          에러 메시지가 항상 똑같은 고정 문구였다는 게 오히려 원인 규명을 오래 끌게 만들었다. <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">server_login_retry</code>라는 메시지는 원인이 뭐든 상관없이 똑같이 찍힌다. 메시지 자체에서 얻을 수 있는 정보가 없으니, 결국 숫자 — 실패 주기, 활성 커넥션 추이 — 를 봐야 했다.
        </p>
        <p className="mt-3 leading-relaxed">
          이 경험에서 남은 원칙은 두 개다.
        </p>
        <p className="mt-3 leading-relaxed">
          <strong>커넥션 풀러가 DB 자격증명 사본을 따로 들고 있다면, 비밀번호 교체는 최소 두 곳에서 같이 일어나야 한다.</strong> DB 본체만 바꾸고 끝났다고 생각하면, 풀러 쪽은 옛 비밀번호로 계속 실패하면서도 겉으로는 &quot;커넥션 고갈&quot;처럼 보이는 애매한 증상만 남긴다.
        </p>
        <p className="mt-3 leading-relaxed">
          <strong>접근 권한이 없어도 간접 지표로 원인을 좁힐 수 있다.</strong> 실패 주기, 활성 커넥션 추이, 성공/실패 카운트 — 이런 숫자만으로도 &quot;어느 구간에서 무엇이 실패하고 있는가&quot;는 상당히 정확하게 그릴 수 있다. 값을 직접 보지 않고도 진단이 가능하다는 건, 시크릿을 다룰 때도 그대로 적용되는 원칙이다.
        </p>
        <p className="mt-3 leading-relaxed">
          비밀번호는 한 곳에서만 바꾸고 끝난 게 아니었다. 두 곳에서 같이 바뀌어야 끝난 거였다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'pgbouncer-stale-credential',
  title: '비밀번호를 바꿨는데 DB가 계속 로그인을 거부했다 — 풀러가 숨겨둔 자격증명 사본',
  description:
    '크론이 10분마다 죽는데 앱은 멀쩡했다. DB 접근 권한 하나 없이 메트릭만으로 원인을 좁혀, 커넥션 풀러가 따로 들고 있던 옛 자격증명 사본에 도달한 기록.',
  publishedAt: '2026-09-11T00:00:00+09:00',
  readTime: '6분 읽기',
  tags: ['PostgreSQL', 'PgBouncer', '장애대응', 'DevOps', '보안'],
  faq: [
    {
      question: '코드베이스에 없는 에러 문자열이 로그에 찍히면 어떻게 접근하나요?',
      answer:
        '우리 코드가 만든 에러가 아니라는 신호다. 앱과 DB 사이에 낀 컴포넌트, 즉 커넥션 풀러나 프록시가 내는 메시지일 가능성이 높다. 그 문자열이 어느 미들웨어의 것인지부터 찾으면 범위가 크게 좁아진다.',
    },
    {
      question: '앱은 멀쩡한데 크론만 죽는 건 어떤 구조인가요?',
      answer:
        '둘이 서로 다른 연결 경로를 쓰는 경우다. 앱은 DB 에 직접 붙고 크론은 풀러를 거치는 식으로 갈려 있으면, 한쪽 자격증명만 낡아도 한쪽만 죽는다.',
    },
    {
      question: 'DB 접근 권한이 없는데도 원인을 좁힐 수 있나요?',
      answer:
        '있다. 활성 커넥션 수, CPU 크레딧, 에러 발생 주기 같은 메트릭만으로도 가설을 하나씩 죽여 나갈 수 있다. 그럴듯한 가설이 연달아 틀리는 것 자체가 흔한 원인이 아니라는 정보다.',
    },
    {
      question: '커넥션 풀러를 쓸 때 DB 비밀번호는 어떻게 바꿔야 하나요?',
      answer:
        'DB 와 풀러 양쪽에서 함께 바꿔야 한다. 풀러는 인증을 위해 자격증명 사본을 따로 들고 있어서, DB 에서만 바꾸면 풀러가 옛 비밀번호로 계속 로그인을 시도하다 실패한다.',
    },
  ],
  Content,
};
