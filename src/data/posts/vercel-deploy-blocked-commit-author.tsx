import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <p className="mt-3 leading-relaxed">
          결론부터 말하면 이렇다. Vercel의 배포 차단은 &quot;누가 배포 버튼을 눌렀는지&quot;를 안 본다. &quot;배포 대상 커밋을 누가 만들었는지&quot;를 본다. 이 한 문장을 몰라서 몇 시간을 재배포 시도로 날렸다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          상황
        </h2>
        <p className="mt-3 leading-relaxed">
          특정 브랜치의 PR이 Vercel 프리뷰 배포에서 계속 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">Blocked</code>로 떠 있었다. 딱 한 번, 지금 코드가 반영된 프리뷰만 있으면 되는 단발성 작업이었다. 워크플로 자동화를 새로 만들 필요는 없고, 가장 빠르고 안전한 우회 방법만 찾으면 됐다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 짚은 원인, 그리고 틀렸다
        </h2>
        <p className="mt-3 leading-relaxed">
          처음엔 &quot;브랜치가 조직에 멤버로 연결이 안 되어 있다&quot;는 얘기를 그대로 받아들였다. 그럴듯했다. 근데 다른 PR들의 성공·실패 패턴을 나란히 놓고 보니 얘기가 달랐다. 같은 사람이 쓴 다른 PR도 전부 Blocked였고, 다른 사람이 쓴 PR은 전부 성공이었다. 브랜치 문제가 아니라 <strong>PR을 쓴 사람, 정확히는 커밋 author가 조직 멤버가 아니라는 것</strong>이 실제 원인이었다.
        </p>
        <p className="mt-3 leading-relaxed">
          원인을 찾았으니 우회도 쉬울 줄 알았다. 1차 시도는 &quot;권한 있는 멤버 계정으로 대시보드에서 Create Deployment를 수동 생성하면 author 검사를 피할 수 있을 것&quot;이었다. 시도해봤다. 새로 만든 배포도 똑같이 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">Deployment was blocked</code>가 찍혔다.
        </p>
        <p className="mt-3 leading-relaxed">
          여기서 가설이 틀렸다는 걸 실측으로 확인했다. 배포를 만드는 사람을 바꾸는 건 의미가 없었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          진짜 원인
        </h2>
        <p className="mt-3 leading-relaxed">
          검사 기준을 다시 정리하면 이렇다. Vercel의 조직 멤버십 기반 배포 차단은 <strong>배포를 생성한 사람이 아니라, 배포 대상이 되는 커밋의 author</strong>를 본다. 그래서 대시보드에서 다른 계정으로 재배포를 걸어도, 그 배포가 참조하는 커밋의 author가 그대로면 결과도 그대로다. Git 연동을 거치는 배포는 어떤 경로로 만들든 이 검사를 통과 못 한다.
        </p>
        <p className="mt-3 leading-relaxed">
          그럼 남는 선택지는 하나다. Git 참조 자체를 쓰지 않는 배포 경로.
        </p>
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/blog/vercel-deploy-blocked-commit-author/01.png"
            alt="배포 경로별 author 검사 — Git 연동·대시보드 재배포는 Blocked, CLI 소스 업로드는 Preview"
            className="w-full rounded-xl border border-tertiary"
            loading="lazy"
          />
          <figcaption className="mt-2 text-sm text-primaryColor/70">
            배포 경로별 author 검사 — Git 연동·대시보드 재배포는 Blocked, CLI 소스 업로드는 Preview
          </figcaption>
        </figure>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          해결
        </h2>
        <p className="mt-3 leading-relaxed">
          Vercel CLI로 로컬 소스를 직접 업로드해서 빌드하는 배포(<code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">vercel deploy</code>)를 썼다. 이 경로는 커밋 정보를 넘기지 않고 로컬 파일을 그대로 올리기 때문에 author 검사가 애초에 발동하지 않는다.
        </p>
        <p className="mt-3 leading-relaxed">
          실행은 이렇게 정리했다.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed">
            <li>별도 git worktree를 만들어 대상 브랜치를 깨끗하게 체크아웃</li>
            <li>PR 헤드 커밋과 diff를 대조해서 올릴 소스가 맞는지 확인</li>
            <li>CLI 로그인처럼 브라우저 인터랙션이 필요한 단계는 사용자가 직접 실행</li>
        </ol>
        <p className="mt-3 leading-relaxed">
          3번을 넣은 이유는 단순하다. 로그인 세션 같은 건 대신 해줄 수 없는 영역이고, 억지로 우회하려 들면 오히려 사고가 난다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프 — 명령어를 넘기기 전에 확인한 것들
        </h2>
        <p className="mt-3 leading-relaxed">
          우회 경로를 찾았다고 바로 명령어를 던지지 않았다. 실행 전에 코드 근거로 안전성을 다시 확인했다.
        </p>
        <ul className="mt-4 space-y-2 leading-relaxed">
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primaryColor" />
              <span><code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">vercel deploy</code>는 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">--prod</code>를 명시하지 않으면 기본이 preview다.</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primaryColor" />
              <span>이 프로젝트의 크론 작업들은 production 배포 URL로만 트리거된다 — preview 배포가 크론에 영향을 줄 수 없다.</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primaryColor" />
              <span>build 스크립트는 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">prisma generate &amp;&amp; next build</code>뿐이고 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">migrate deploy</code>가 없다 — 즉 DB 스키마 변경이 끼어들 여지가 없다.</span>
            </li>
        </ul>
        <p className="mt-3 leading-relaxed">
          이 세 가지를 실제 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">vercel.json</code>과 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">package.json</code>을 읽어서 확인한 뒤에야 명령어를 사용자에게 넘겼다. &quot;안전할 것이다&quot;는 기억이 아니라 파일에서 나와야 한다.
        </p>
        <p className="mt-3 leading-relaxed">
          그리고 하나 더. &quot;단발성 우회&quot;인지 재차 확인했다. 확인 없이 진행했으면 GitHub Actions 같은 반복 자동화를 만들 뻔했다. 필요한 건 딱 한 번의 프리뷰였지, 상시 파이프라인이 아니었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          교훈
        </h2>
        <p className="mt-3 leading-relaxed">
          Vercel의 조직 멤버십 기반 배포 차단은 배포 생성 주체가 아니라 커밋 author를 검사 대상으로 삼는다. 이걸 모르면 &quot;권한 있는 계정으로 재배포&quot;를 반복하며 시간을 낭비하게 된다. 우회가 필요하면 Git 연동이 아니라 CLI 소스 업로드 배포를 쓰면 된다.
        </p>
        <p className="mt-3 leading-relaxed">
          그리고 하나 더. 안전성 주장은 문서 기억이 아니라 실제 설정 파일과 스크립트를 읽어서 검증하는 편이 낫다.
        </p>
        <p className="mt-3 leading-relaxed">
          <strong>배포 차단의 검사 대상은 사람이 아니라 커밋이다.</strong> 이게 전부다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'vercel-deploy-blocked-commit-author',
  title: 'Vercel 배포 Blocked, 범인은 배포자가 아니라 커밋이었다',
  description:
    'Vercel 프리뷰가 계속 Blocked였다. 배포를 만드는 계정을 바꿔도 소용없었던 이유와, 검사 기준이 배포자가 아니라 커밋 author라는 걸 실측으로 확인한 과정.',
  publishedAt: '2026-09-07T00:00:00+09:00',
  readTime: '4분 읽기',
  tags: ['Vercel', 'DevOps', 'CICD', 'GitHub', '배포'],
  faq: [
    {
      question: 'Vercel 배포가 Blocked 되는 기준은 무엇인가요?',
      answer:
        '조직 멤버십 기반 차단은 배포를 생성한 사람이 아니라 배포 대상이 되는 커밋의 author 를 본다. 그래서 권한 있는 계정으로 대시보드에서 재배포해도 커밋 author 가 그대로면 똑같이 막힌다.',
    },
    {
      question: '같은 사람의 PR 만 전부 막힐 때 원인은 무엇인가요?',
      answer:
        '브랜치나 저장소 설정이 아니라, 그 사람의 커밋 author 가 조직 멤버 계정으로 연결돼 있지 않은 것이다. 성공한 PR 과 막힌 PR 을 사람 기준으로 나란히 놓으면 패턴이 바로 보인다.',
    },
    {
      question: '급할 때 우회할 방법이 있나요?',
      answer:
        'Git 참조를 쓰지 않는 배포 경로를 쓴다. vercel deploy 로 로컬 소스를 직접 업로드하면 커밋 정보를 넘기지 않기 때문에 author 검사가 애초에 발동하지 않는다. 단발성 프리뷰가 필요할 때 쓰는 우회다.',
    },
    {
      question: '근본 해결은 무엇인가요?',
      answer:
        '커밋 author 이메일을 조직에 연결된 계정으로 맞추는 것이다. 우회는 그때그때 프리뷰를 얻을 뿐, 다음 PR 에서 또 막힌다.',
    },
  ],
  Content,
};
