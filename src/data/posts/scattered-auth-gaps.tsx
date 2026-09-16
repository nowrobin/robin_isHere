import type { BlogPost } from './index';

function Content() {
  return (
    <>
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          문제 상황
        </h2>
        <p className="mt-3 leading-relaxed">
          최근 몇 주 사이 서로 다른 두 프로젝트에서 겉보기엔 전혀 다른 버그를 하나씩 만졌다. 하나는 &quot;준회원→정회원 승급 승인&quot; 워크플로, 다른 하나는 &quot;브랜드 콘텐츠 발행·삭제&quot; 액션. 처음엔 둘 다 독립된 버그로 취급했는데, 원인을 따라가 보니 같은 모양이 반복되고 있었다.
        </p>
        <p className="mt-3 leading-relaxed">
          첫 번째 사례는 사용자가 운영 지침 문서를 검토하다가 &quot;자료·로고 없으면 승급 신청 자체가 막히는 것 아니냐&quot;고 질문하면서 시작됐다. 조사해보니 신청 폼과 서버 스키마는 이미 필수 항목을 프론트·서버 양쪽에서 강제하고 있었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          처음 시도와 실패
        </h2>
        <p className="mt-3 leading-relaxed">
          처음엔 &quot;회사 소개&quot; 섹션에 잘못 붙은 &quot;(선택)&quot; 라벨만 고치면 끝나는 문제로 보였다. 그런데 더 파고드니 관리자 승인 엔드포인트는 이메일 인증 여부만 확인할 뿐, 실제 승급 신청(필수 서류 제출)이 완료됐는지는 전혀 검사하지 않았다. 신청한 적 없는 준회원도 승인 버튼 하나로 정회원이 될 수 있었고, 승계할 값이 없어 회사명만 있는 빈 레코드가 만들어졌다.
        </p>
        <p className="mt-3 leading-relaxed">
          비슷한 시기 다른 프로젝트에서는 콘텐츠 파이프라인 피드백 3건을 처리하다가 &quot;완고 라우트가 지점 스코프 체크를 안 타서 다른 지점 초안도 완고화할 수 있다&quot;는 제보를 받았다. 관련 액션 7개를 열어보니 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">requireBrandWrite(brandId)</code>로 &quot;이 브랜드에 쓸 권한이 있는가&quot;는 확인하고 있었다. 처음엔 &quot;권한 체크가 있으니 안전하다&quot;고 넘어갈 뻔했다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          원인
        </h2>
        <p className="mt-3 leading-relaxed">
          그 권한 체크는 &quot;이 브랜드에 쓸 수 있는가&quot;만 물을 뿐, &quot;이 콘텐츠가 정말 이 브랜드 것인가&quot;는 묻지 않았다. <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">where: &#123; id &#125;</code>로 바로 조회해 수정·발행·게시중단했으니, 자기 브랜드 권한과 남의 콘텐츠 id 조합이면 조직 경계를 넘는 쓰기가 가능했다. 삭제 액션 하나는 <code className="rounded bg-quaternary px-1.5 py-0.5 text-[0.9em]">findFirst(&#123; where: &#123; id, brandId &#125; &#125;)</code>로 소유권까지 조회는 했는데, 그 결과를 실제로 분기(null 체크)에 쓰지 않고 무조건 삭제를 실행하고 있었다. 조회만 하고 쓰지 않은 코드였다.
        </p>
        <p className="mt-3 leading-relaxed">
          두 사례를 나란히 놓고 보면 원인이 같다. 승급 워크플로는 &quot;신청(제출)&quot;과 &quot;승인&quot;이 서로 다른 엔드포인트였고, 검증 로직이 자연스럽게 신청 쪽에만 구현됐다. 콘텐츠 워크플로는 &quot;권한 있나&quot;와 &quot;내 것인가&quot;가 서로 다른 축의 질문인데, 액션마다 하나만 구현돼 있었다. 둘 다 &quot;상태를 바꾸는 지점이 여러 곳으로 흩어지면, 그중 하나는 반드시 가드를 빠뜨린다&quot;는 같은 함정이었다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          해결
        </h2>
        <p className="mt-3 leading-relaxed">
          승급 워크플로에서는 필수 항목 판정 로직을 프론트·서버가 공유하는 단일 모듈로 뽑아내고, 승인 엔드포인트에 완결성 게이트를 추가했다. 필수 항목이 하나라도 빠지면 승인 자체가 막히고, 어떤 항목이 빠졌는지 구조화된 응답으로 돌려준다. 관리자 화면의 인라인 승인 버튼도 같은 조건으로 비활성화했다.
        </p>
        <p className="mt-3 leading-relaxed">
          콘텐츠 워크플로에서는 7개 액션 전부에 소유권 가드를 추가했다. 조회 결과가 없으면(다른 브랜드 소속이면) 즉시 막도록 고쳤다. 원래 하려던 기능 수정과 이 보안 가드는 별도 PR로 분리해 올렸다 — 리뷰 범위와 롤백 단위를 다르게 가져가기 위해서였다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          트레이드오프
        </h2>
        <p className="mt-3 leading-relaxed">
          콘텐츠 접근을 제한하는 변경은 되돌리기 어려운 영향을 줄 수 있어서, &quot;이론적으로 맞다&quot;에 그치지 않고 실제 DB 쿼리로 영향받는 사용자가 있는지 먼저 확인했다. 배정된 지점 전부에 콘텐츠가 있었고, 지점 미지정 콘텐츠도 이미 화면에 안 보이고 있어 제한을 걸어도 실질적 변화가 없다는 걸 확인한 뒤에야 적용했다. 승급 워크플로 쪽은 게이트 도입으로 전제가 깨진 기존 테스트를 먼저 고치고, 신규 게이트 테스트를 추가한 뒤에야 병합했다 — 속도보다 회귀 방지를 우선한 선택이다.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-primaryColor">
          교훈
        </h2>
        <p className="mt-3 leading-relaxed">
          &quot;권한 체크가 있다&quot;와 &quot;안전하다&quot;는 다른 말이다. 리소스 타입에 대한 권한과, 그 리소스가 행위자 소속인지에 대한 소유권은 서로 다른 축의 질문이고, 하나만 확인하면 id를 바꿔치기하는 것만으로 경계를 넘을 수 있다. 소유권을 조회하는 코드가 있다는 것만으로 안심해선 안 된다 — 그 결과를 실제로 분기에 쓰고 있는지까지 확인해야 한다.
        </p>
        <p className="mt-3 leading-relaxed">
          더 구조적으로는, 워크플로에 &quot;제출&quot;과 &quot;승인·실행&quot;처럼 상태를 바꾸는 진입점이 여러 개라면 검증·인가 로직을 각 진입점에 따로 구현하지 말아야 한다. 새 진입점이 생길 때마다 기존 로직을 복사해 넣는 대신 판정 자체를 공용 모듈로 뽑아 모든 진입점이 그걸 참조하게 만들면, 이후 필드가 추가되거나 액션이 늘어나도 한쪽만 고치는 실수를 구조적으로 막을 수 있다.
        </p>
      </section>
    </>
  );
}

export const post: BlogPost = {
  slug: 'scattered-auth-gaps',
  title: '권한 체크는 있었는데 소유권 체크가 없었다 — 진입점이 흩어질 때 생기는 구멍',
  description:
    '권한 체크는 있는데 소유권 체크가 없어 조직 경계를 넘는 쓰기가 가능했던 두 사례를 정리한다. 상태를 바꾸는 진입점이 여러 곳으로 흩어질 때 가드가 빠지는 구조와, 그걸 구조적으로 막는 방법.',
  publishedAt: '2026-09-04T00:00:00+09:00',
  readTime: '4분 읽기',
  tags: ['보안', '인가', 'IDOR', '백엔드', '코드리뷰'],
  faq: [
    {
      question: '권한 체크와 소유권 체크는 어떻게 다른가요?',
      answer:
        '권한 체크는 "이 사용자가 이 종류의 작업을 할 수 있는가"를 묻고, 소유권 체크는 "지금 건드리는 이 레코드가 그 사용자의 범위에 속하는가"를 묻는다. 서로 다른 축의 질문이라 하나만 있으면 다른 조직의 레코드 id 를 넣는 것만으로 경계를 넘을 수 있다. 둘 다 있어야 한다.',
    },
    {
      question: 'IDOR 취약점은 코드 리뷰에서 어떻게 발견하나요?',
      answer:
        '레코드를 id 만으로 조회하는 쿼리를 찾는 것이 가장 빠르다. where 절에 소유자·조직·테넌트 조건이 없이 id 만 들어가 있으면 후보다. 조회는 제대로 했는데 그 결과의 null 여부를 분기에 쓰지 않는 경우도 같은 구멍이니, 조회문만 보지 말고 결과를 쓰는 곳까지 따라가야 한다.',
    },
    {
      question: '상태를 바꾸는 진입점이 여러 곳일 때 가드 누락을 막으려면?',
      answer:
        '가드를 각 핸들러에 흩어 쓰는 대신 하나의 함수나 미들웨어로 뽑아 모든 진입점이 그것을 거치게 만든다. 판정 로직이 한 곳에 있으면 새 진입점이 생겨도 같은 검사를 지나가고, 빠뜨렸을 때도 한 곳만 보면 된다.',
    },
    {
      question: '접근을 제한하는 변경은 배포 전에 무엇을 확인해야 하나요?',
      answer:
        '되돌리기 어려운 영향이 있으므로 "이론적으로 맞다"에서 멈추지 말고 실제 데이터로 영향 범위를 먼저 센다. 새 조건 때문에 화면에서 사라지거나 접근이 막히는 레코드가 몇 건인지 쿼리로 확인하고, 0 이거나 이미 보이지 않던 것들뿐이라는 게 확인된 뒤에 적용하는 것이 안전하다.',
    },
    {
      question: '보안 수정과 기능 수정을 같은 PR 에 넣어도 되나요?',
      answer:
        '나누는 편이 낫다. 리뷰에서 봐야 할 것이 다르고, 문제가 생겼을 때 롤백 단위도 다르기 때문이다. 보안 가드만 따로 올리면 급할 때 그것만 먼저 병합하거나 그것만 되돌릴 수 있다.',
    },
  ],
  Content,
};
