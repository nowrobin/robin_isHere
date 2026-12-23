/**
 * 사이트의 모든 문구가 여기 한 곳에 있다 (ko / en).
 *
 * 원칙
 * - 수치·사실은 이미 검토된 자료(경력기술서, 이력서, 작업 기록)에 있는 것만 쓴다.
 * - 담백하게: 무엇을 맡았고 어떤 결과가 났는지만. 수식어·과장 없이.
 * - 기술은 프로젝트마다 핵심 3~4개만.
 * - 고객사 이름은 clients.ts 의 스위치를 거친다 — 여기에 실명을 직접 쓰지 않는다.
 */
import type { Locale } from '@/lib/locale';
import { clientName } from './clients';

type Pair<T = string> = { ko: T; en: T };

export interface Media {
  kind: 'image' | 'video';
  src: string;
  caption: string;
}

export interface Challenge {
  title: string;
  problem: string;
  approach: string;
  result: string;
  /** 같은 사이트 블로그 글 slug */
  post?: string;
}

export interface Project {
  slug: string;
  group: 'work' | 'side';
  period: string;
  year: string;
  title: string;
  kicker: string;
  summary: string;
  client?: string;
  role: string;
  team?: string;
  link?: { href: string; label: string };
  repo?: string;
  /** 목록 hover 미리보기와 상세 표지에 쓰는 대표 숫자 */
  metric: { value: string; label: string };
  cover?: Media;
  highlights: { title: string; body: string }[];
  challenges: Challenge[];
  media: Media[];
  /** 핵심 기술 3~4개 */
  stack: string[];
}

// 영상은 public/videos 에 압축본(H.264 MP4, 1440px·30fps)과 첫 프레임 포스터(.jpg)로 둔다.
// 예전엔 Supabase Storage 에서 캐시 없이 받아서 방문마다 수십 MB 의 egress 가 나갔다.

function build(locale: Locale) {
  const t = <T,>(p: Pair<T>): T => p[locale];

  const projects: Project[] = [
    // ─────────────────────────────── 회사 ───────────────────────────────
    {
      slug: 'geo-monitoring',
      group: 'work',
      period: '2026.04 — ',
      year: '2026',
      title: t({ ko: 'GEO 모니터링 SaaS', en: 'GEO Monitoring SaaS' }),
      kicker: t({ ko: '자사 B2B SaaS', en: 'In-house B2B SaaS' }),
      summary: t({
        ko: 'AI 답변(ChatGPT, 네이버 AI 등)에서 브랜드가 언급되는 빈도와 맥락을 측정하고, 개선 콘텐츠를 생성하는 B2B SaaS입니다. 결제·권한·데이터 수집과 제품 범용화를 맡았습니다.',
        en: 'A B2B SaaS that measures how often and in what context AI answer engines (ChatGPT, Naver AI and others) mention a brand, and generates content to improve it. I owned billing, access control, data collection and productization.',
      }),
      client: t({
        ko: `${clientName('electronics', 'ko')} 외`,
        en: `${clientName('electronics', 'en')} and others`,
      }),
      role: t({ ko: '풀스택 개발 · 고객 운영 대응', en: 'Full-stack development, customer support' }),
      metric: { value: '10.6s → 21ms', label: t({ ko: '대시보드 답변 조회 시간', en: 'dashboard answer-query time' }) },
      highlights: [
        {
          title: t({ ko: '결제·요금제 구축', en: 'Billing and plans' }),
          body: t({
            ko: '결제 기능이 없던 제품에 카드 결제(토스페이먼츠), 요금제별 기능 제한, 추가 구매, 기업 맞춤 견적을 구현했습니다. 측정 크레딧은 예약·정산 방식으로 바꿔 동시 실행 시 한도 초과를 막았습니다.',
            en: 'Implemented card payments (Toss Payments), plan-based feature gating, add-ons and custom enterprise quotes for a product with no billing. Measurement credits use reserve-and-settle so concurrent runs cannot exceed a plan’s limit.',
          }),
        },
        {
          title: t({ ko: '단일 고객용 구조의 범용화', en: 'Generalizing a single-customer build' }),
          body: t({
            ko: '특정 고객사 기준으로 작성된 코드·테이블·라우트를 브랜드 엔티티 기반으로 재구성하고 운영 데이터를 손실 없이 이관했습니다. 영업 미팅에도 참여해 신규 고객사 2곳 확보에 참여했습니다.',
            en: 'Restructured code, tables and routes written around one customer into a brand-entity model and migrated production data without loss. I also joined sales meetings and helped win two new customers.',
          }),
        },
        {
          title: t({ ko: '대시보드 조회 성능 개선', en: 'Dashboard performance' }),
          body: t({
            ko: '핵심 대시보드의 답변 조회 시간을 10.6초에서 21ms로 줄였습니다.',
            en: 'Cut the core dashboard’s answer-query time from 10.6 s to 21 ms.',
          }),
        },
        {
          title: t({ ko: 'AI 답변 수집 자동화', en: 'Automated answer collection' }),
          body: t({
            ko: '네이버 AI 브리핑·검색 AI 탭과 주요 LLM의 답변을 주기적으로 수집하고, 실패 시 재시도와 Slack 알림을 적용했습니다.',
            en: 'Scheduled collection of answers from Naver AI Briefing, Naver’s AI search tab and major LLMs, with retries and Slack alerts on failure.',
          }),
        },
      ],
      challenges: [],
      media: [],
      stack: ['Next.js', 'PostgreSQL · Prisma', 'LLM APIs', 'Azure'],
    },
    {
      slug: 'open-innovation',
      group: 'work',
      period: '2026.06 — ',
      year: '2026',
      title: t({ ko: '오픈이노베이션 플랫폼', en: 'Open-Innovation Platform' }),
      kicker: t({ ko: '고객사 플랫폼 구축·운영', en: 'Client platform' }),
      summary: t({
        ko: `스타트업이 ${clientName('construction', 'ko')}의 공모·지원사업에 지원하고, 기업이 협업 스타트업을 관리하는 플랫폼입니다. 일정에 맞춰 오픈했고 현재 운영을 맡고 있습니다.`,
        en: `A platform where startups apply to ${clientName('construction', 'en')}’s open calls and support programs, and the company manages its startup partners. Launched on schedule; I currently run it.`,
      }),
      client: clientName('construction', locale),
      role: t({ ko: '웹·API 개발 · 보안 대응 · 운영', en: 'Web and API development, security, operations' }),
      metric: { value: '511', label: t({ ko: '매일 동기화되는 지원사업 공고', en: 'program notices synced daily' }) },
      highlights: [
        {
          title: t({ ko: '플랫폼 구축', en: 'Platform build' }),
          body: t({
            ko: '공개 사이트와 회원·공모·지원사업·관리자 기능을 개발해 일정대로 오픈했습니다. 정부 지원사업 공고 511건과 K-Startup 공고는 매일 자동 동기화됩니다.',
            en: 'Built the public site plus membership, open calls, support programs and admin tools, and launched on schedule. 511 government program notices and K-Startup listings sync daily.',
          }),
        },
        {
          title: t({ ko: '보안·개인정보 대응', en: 'Security and privacy review' }),
          body: t({
            ko: '고객사 보안성 검토에 맞춰 관리자 2단계 인증, WAF, 수신동의 주기적 재확인, 쿠키 동의를 적용했습니다.',
            en: 'Added admin two-factor authentication, a WAF, periodic consent re-confirmation and cookie consent to meet the client’s security review.',
          }),
        },
        {
          title: t({ ko: '운영 도구', en: 'Operations tooling' }),
          body: t({
            ko: '스타트업 접점 이력, 정회원 승급, 이메일 캠페인 관리 기능을 관리자 화면에 구현했습니다.',
            en: 'Admin tools for startup contact history, member upgrades and email campaigns.',
          }),
        },
      ],
      challenges: [
        {
          title: t({ ko: '목록 페이지 이미지 전송량', en: 'Image transfer on a list page' }),
          problem: t({
            ko: '뉴스레터 목록 페이지가 느리다는 문의가 있었습니다.',
            en: 'The newsletter list page was reported as slow.',
          }),
          approach: t({
            ko: '요청별 전송량과 URL을 비교해, 요청마다 바뀌는 서명 URL 때문에 브라우저 캐시가 동작하지 않는 것을 확인했습니다.',
            en: 'Compared transfer sizes and URLs across requests and found that signed URLs changed per request, so the browser never cached images.',
          }),
          result: t({
            ko: '전송량을 75.6MB에서 2.86MB로 줄였습니다.',
            en: 'Reduced transfer from 75.6 MB to 2.86 MB.',
          }),
        },
      ],
      media: [],
      stack: ['Next.js', 'Python FastAPI', 'PostgreSQL', 'Azure'],
    },
    {
      slug: 'remodeling-web',
      group: 'work',
      period: '2026.06 — ',
      year: '2026',
      title: t({ ko: '리모델링 기업 웹사이트', en: 'Remodeling Company Website' }),
      kicker: t({ ko: '용역 · 단독 수행', en: 'Client work · Solo' }),
      summary: t({
        ko: '고객이 콘텐츠를 직접 관리하고, 상담 문의를 리드로 관리하는 기업 웹사이트입니다. 기획부터 Azure 배포까지 단독으로 수행했습니다.',
        en: 'A company website with a content CMS and lead management for consultation requests. I handled it alone, from planning to Azure deployment.',
      }),
      client: clientName('remodeling', locale),
      role: t({ ko: '기획 · 개발 · 배포', en: 'Planning, development, deployment' }),
      metric: { value: 'CMS', label: t({ ko: '인계 후 고객이 직접 운영', en: 'run by the client after hand-off' }) },
      highlights: [
        {
          title: t({ ko: '콘텐츠 관리 CMS', en: 'Content CMS' }),
          body: t({
            ko: '포트폴리오·회사 정보·상담 문구를 고객이 직접 수정할 수 있도록 CMS를 구축해 인계했습니다.',
            en: 'Built and handed over a CMS so the client edits portfolio, company and consultation content themselves.',
          }),
        },
        {
          title: t({ ko: '상담 리드 관리', en: 'Lead management' }),
          body: t({
            ko: '견적 계산기와 상담 신청 폼을 구현하고, 리드를 유형별로 저장하며 GA4 전환 이벤트를 분리했습니다.',
            en: 'Implemented a quote calculator and consultation form, stored leads by type and set up separate GA4 conversion events.',
          }),
        },
      ],
      challenges: [],
      media: [],
      stack: ['Next.js', 'Azure', 'GA4'],
    },
    {
      slug: 'ad-console',
      group: 'work',
      period: '2026.10 — ',
      year: '2026',
      title: t({ ko: '검색광고 데이터 콘솔', en: 'Search-Ad Data Console' }),
      kicker: t({ ko: '고객사 프로젝트', en: 'Client project' }),
      summary: t({
        ko: '분산된 검색광고 성과 데이터를 하나의 DB로 통합하고, 업체별 광고 현황과 입찰 실험 결과를 확인하는 콘솔입니다.',
        en: 'A console that consolidates search-ad performance data into one database and shows each vendor’s campaigns and bidding experiments.',
      }),
      client: clientName('electronics', locale),
      role: t({ ko: '데이터 구조 설계 · 화면 개발', en: 'Data architecture, UI development' }),
      metric: { value: 'DB', label: t({ ko: '분산된 광고 데이터를 하나로 통합', en: 'scattered ad data, one database' }) },
      highlights: [
        {
          title: t({ ko: '데이터 저장 구조 전환', en: 'Storage migration' }),
          body: t({
            ko: '파일 기반 저장소를 PostgreSQL로 옮기고, 웹(조회·요청)과 Python(계산·적재)이 DB로만 연결되도록 경계를 정했습니다.',
            en: 'Moved file-based storage to PostgreSQL, with the web app (reads, requests) and Python jobs (computation, loading) connected only through the database.',
          }),
        },
        {
          title: t({ ko: '배포 전 검증', en: 'Pre-release checks' }),
          body: t({
            ko: 'DB 스키마 검사를 CI에 포함해 운영 배포 전에 오류를 확인합니다.',
            en: 'Database schema checks run in CI before release.',
          }),
        },
      ],
      challenges: [],
      media: [],
      stack: ['Next.js', 'Python', 'PostgreSQL'],
    },
    {
      slug: 'ax-education',
      group: 'work',
      period: '2026.06 — ',
      year: '2026',
      title: t({ ko: 'AI 코딩 기업 교육', en: 'AI Coding Workshops' }),
      kicker: t({ ko: '기업 교육 지원', en: 'Corporate training' }),
      summary: t({
        ko: `${clientName('education', 'ko')}의 비개발 직군 직원이 Claude Code로 업무 도구를 만들어 보는 교육 과정입니다. 실습 지원과 교육 자료 제작을 맡았습니다.`,
        en: `Non-developer staff at ${clientName('education', 'en')} build work tools with Claude Code. I supported the hands-on sessions and built teaching materials.`,
      }),
      client: clientName('education', locale),
      role: t({ ko: '실습 지원 · 교육 자료 제작', en: 'Hands-on support, teaching materials' }),
      metric: { value: '166', label: t({ ko: '수강생용 용어사전 항목', en: 'glossary entries for participants' }) },
      highlights: [
        {
          title: t({ ko: '실습 지원', en: 'Hands-on support' }),
          body: t({
            ko: '수강생의 환경 설정과 오류를 현장에서 해결하고, 고객사 업무에 맞게 실습 과제를 조정했습니다.',
            en: 'Resolved setup issues and errors on site and adapted exercises to each company’s work.',
          }),
        },
        {
          title: t({ ko: '교육 자료', en: 'Teaching materials' }),
          body: t({
            ko: '웹 보안 취약점 4종을 시연하는 실습 페이지와, 강의 자료에서 추린 용어 166개의 검색형 용어사전을 만들었습니다.',
            en: 'A lab demonstrating four common web vulnerabilities, and a searchable glossary of 166 terms drawn from the course materials.',
          }),
        },
      ],
      challenges: [],
      media: [],
      stack: ['Claude Code', 'Next.js'],
    },

    // ─────────────────────────────── 개인·팀 ───────────────────────────────
    {
      slug: 'hobbsly',
      group: 'side',
      period: '2026.12',
      year: '2026',
      title: 'Hobbsly',
      kicker: t({ ko: '개인 프로젝트 · SaaS', en: 'Personal project · SaaS' }),
      summary: t({
        ko: '미국 비행학교·비행클럽을 위한 항공기·교관 예약 관리 서비스입니다. 기획부터 출시까지 혼자 진행했습니다.',
        en: 'Aircraft and instructor scheduling for US flight schools and clubs. Built and launched solo.',
      }),
      role: t({ ko: '1인 개발', en: 'Solo' }),
      link: { href: 'https://hobbsly.app', label: 'hobbsly.app' },
      cover: { kind: 'image', src: '/projectAssets/hobbsly/landing.jpg', caption: '' },
      metric: { value: '50 → 1', label: t({ ko: '동일 시간대 동시 예약 50건 중 1건만 확정', en: '50 concurrent requests, one booking' }) },
      highlights: [
        {
          title: t({ ko: '이중 예약 방지', en: 'No double-booking' }),
          body: t({
            ko: '항공기와 교관이 서로 다른 시간만큼 점유되는 예약을 PostgreSQL 제약 조건으로 검증합니다. 동일 슬롯에 50건을 동시에 요청해도 1건만 확정되는 것을 테스트로 확인합니다.',
            en: 'Bookings hold the aircraft and the instructor for different durations; a PostgreSQL constraint rejects any overlap. A test sends 50 concurrent requests for one slot and confirms exactly one succeeds.',
          }),
        },
      ],
      challenges: [],
      media: [{ kind: 'image', src: '/projectAssets/hobbsly/landing.jpg', caption: t({ ko: '서비스 첫 화면', en: 'Landing page' }) }],
      stack: ['Next.js', 'Supabase'],
    },
    {
      slug: 'hmh',
      group: 'side',
      period: '2025.07 — 09',
      year: '2025',
      title: 'HMH',
      kicker: t({ ko: '해커톤 · 프론트엔드', en: 'Hackathon · Front end' }),
      summary: t({
        ko: '소상공인이 예산·기간·위치를 선택하면 업종에 맞는 옥외광고 매체 추천과 예산 배분, AI 광고 영상 제작까지 진행하는 서비스입니다. 신한 스퀘어브릿지 해커톤 기업과제로 개발했습니다.',
        en: 'An outdoor-advertising service for small businesses: choose a budget, dates and location to get placement recommendations, budget allocation and an AI-generated video ad. Built for a corporate challenge at the Shinhan Square Bridge hackathon.',
      }),
      role: t({ ko: '프론트엔드 · 예산 배분 · 매체 추천', en: 'Front end, budget allocation, recommendations' }),
      team: t({ ko: '3인 (프론트엔드·백엔드·디자인)', en: '3 (front end, back end, design)' }),
      link: { href: 'https://frontend-five-sepia-55.vercel.app/', label: t({ ko: '데모', en: 'Demo' }) },
      repo: 'https://github.com/Shinhan-Hackaton-Team-HMH/frontend',
      metric: { value: t({ ko: '3인', en: '3-person' }), label: t({ ko: '팀 · 프론트엔드 담당', en: 'team · front end' }) },
      cover: { kind: 'video', src: '/videos/HMH_Regerate.mp4', caption: '' },
      highlights: [],
      challenges: [
        {
          title: t({ ko: '광고 소재 가이드라인 검사', en: 'Ad guideline checks' }),
          problem: t({
            ko: 'PDF로 제공되는 소재 가이드라인을 사용자가 직접 확인하기 어려웠습니다.',
            en: 'Users had to check PDF guidelines by hand.',
          }),
          approach: t({
            ko: 'ffmpeg로 규격·용량을, Google Cloud Video AI로 객체·텍스트·유해성을 검사했습니다.',
            en: 'ffmpeg checks format and size; Google Cloud Video AI checks objects, text and safety.',
          }),
          result: t({ ko: '업로드 시점에 적합 여부를 안내합니다.', en: 'Uploads are validated immediately.' }),
        },
      ],
      media: [
        { kind: 'video', src: '/videos/HMH_businessUpload.mp4', caption: t({ ko: '사업자등록증으로 사업자 확인', en: 'Business verification' }) },
        { kind: 'video', src: '/videos/HMH_deviceSelection.mp4', caption: t({ ko: '업종별 광고 매체 추천', en: 'Placement recommendations' }) },
        { kind: 'video', src: '/videos/HMH_AutoBudgetDistribution.mp4', caption: t({ ko: '예산 배분', en: 'Budget allocation' }) },
        { kind: 'video', src: '/videos/HMH_Regerate.mp4', caption: t({ ko: '광고 소재 규격·가이드라인 검사', en: 'Format and guideline checks' }) },
      ],
      stack: ['React', 'TypeScript', 'Zustand'],
    },
    {
      slug: 'woogyeol',
      group: 'side',
      period: '2024 — 2025',
      year: '2025',
      title: 'Woogyeol',
      kicker: t({ ko: '팀 프로젝트 · 프론트엔드', en: 'Team project · Front end' }),
      summary: t({
        ko: '모바일 청첩장 제작·공유 서비스입니다. 참석 여부 조사와 실시간 포토월 기능을 제공합니다. 프로그래머스 데브코스 팀 프로젝트입니다.',
        en: 'A mobile wedding-invitation builder with RSVP tracking and a live photo wall. A team project from the Programmers dev course.',
      }),
      role: t({ ko: 'API 연동 · 상태 관리 · 성능 개선', en: 'API integration, state management, performance' }),
      team: t({ ko: '7인 (프론트엔드 4 · 백엔드 3)', en: '7 (4 front end, 3 back end)' }),
      link: { href: 'https://woogyeol.site/', label: 'woogyeol.site' },
      repo: 'https://github.com/team-wedding',
      metric: { value: t({ ko: '7인', en: '7-person' }), label: t({ ko: '팀 · 프론트엔드 담당', en: 'team · front end' }) },
      cover: { kind: 'video', src: '/videos/invitationResult.mp4', caption: '' },
      highlights: [],
      challenges: [
        {
          title: t({ ko: '입력 시 과도한 렌더링', en: 'Excess re-rendering on input' }),
          problem: t({
            ko: '입력값을 미리보기에 즉시 반영하는 과정에서 불필요한 렌더링과 깜빡임이 발생했습니다.',
            en: 'Mirroring input into the live preview caused unnecessary renders and flicker.',
          }),
          approach: t({ ko: '스토어 구독 범위를 좁히고 디바운싱을 적용했습니다.', en: 'Narrowed store subscriptions and debounced updates.' }),
          result: t({ ko: '렌더링 횟수와 깜빡임이 줄었습니다.', en: 'Fewer renders, no flicker.' }),
        },
      ],
      media: [
        { kind: 'video', src: '/videos/invitationCreate.mp4', caption: t({ ko: '청첩장 편집', en: 'Invitation editor' }) },
        { kind: 'video', src: '/videos/rsvpStat.mp4', caption: t({ ko: '참석 여부 집계', en: 'RSVP tracking' }) },
        { kind: 'video', src: '/videos/photoTalk.mp4', caption: t({ ko: '실시간 포토월', en: 'Live photo wall' }) },
      ],
      stack: ['React', 'TypeScript', 'React Query'],
    },
    {
      slug: 'sulsul',
      group: 'side',
      period: '2024',
      year: '2024',
      title: 'SULSUL',
      kicker: t({ ko: '팀 프로젝트 · 프론트엔드', en: 'Team project · Front end' }),
      summary: t({
        ko: '자기소개서 기반 질문으로 면접을 연습하고 AI 피드백을 받는 서비스입니다.',
        en: 'Interview practice with questions generated from your cover letter and AI feedback on answers.',
      }),
      role: t({ ko: 'UI 개발 · API 연동', en: 'UI development, API integration' }),
      team: t({ ko: '7인 (프론트엔드 4 · 백엔드 2 · PM/디자인 1)', en: '7 (4 front end, 2 back end, 1 PM/design)' }),
      link: { href: 'https://www.sulsul-interview.kr/', label: 'sulsul-interview.kr' },
      repo: 'https://github.com/sulsulsulsul/sulsul',
      metric: { value: '12s → 5s', label: t({ ko: '초기 빈 화면 시간', en: 'initial blank-screen time' }) },
      cover: { kind: 'video', src: '/videos/sulsulHero.mp4', caption: '' },
      highlights: [],
      challenges: [
        {
          title: t({ ko: '서버 이전 후 로딩 지연', en: 'Slow loading after a server move' }),
          problem: t({
            ko: '서버 이전 후 데이터를 받는 화면이 12초간 비어 있었습니다.',
            en: 'After a server move, data-driven screens stayed blank for 12 seconds.',
          }),
          approach: t({
            ko: '전체 데이터를 한 번에 받지 않고 질문 단위로 미리 불러오도록 바꿨습니다.',
            en: 'Prefetched per question instead of loading everything at once.',
          }),
          result: t({ ko: '빈 화면 시간을 12초에서 5초로 줄였습니다.', en: 'Blank time fell from 12 s to 5 s.' }),
        },
      ],
      media: [
        { kind: 'image', src: '/projectAssets/sulsul/practiceMainPage.png', caption: t({ ko: '면접 연습', en: 'Practice session' }) },
        { kind: 'image', src: '/projectAssets/sulsul/practiceModal.png', caption: t({ ko: '자기소개서 기반 질문 선택', en: 'Questions from your cover letter' }) },
        { kind: 'image', src: '/projectAssets/sulsul/feedBackPage.png', caption: t({ ko: 'AI 피드백', en: 'AI feedback' }) },
      ],
      stack: ['Next.js', 'React Query', 'Storybook'],
    },
    {
      slug: 'skylogix',
      group: 'side',
      period: '2025.03 — 04',
      year: '2025',
      title: 'SkyLogix Aviation',
      kicker: t({ ko: '개인 프로젝트', en: 'Personal project' }),
      summary: t({
        ko: '항공기 대여와 조종사 교육을 제공하는 항공 아카데미의 웹사이트입니다. 기획·디자인·개발·배포를 1개월간 단독으로 진행했습니다.',
        en: 'Website for a flight academy offering aircraft rental and pilot training. Planned, designed, built and deployed solo in one month.',
      }),
      role: t({ ko: '기획 · 디자인 · 개발', en: 'Planning, design, development' }),
      link: { href: 'https://www.skylogixaviation.com/', label: 'skylogixaviation.com' },
      repo: 'https://github.com/nowrobin/SkyLogixAviation',
      metric: { value: t({ ko: '1개월', en: '1 month' }), label: t({ ko: '단독 개발 후 운영 중', en: 'solo build, in production' }) },
      cover: { kind: 'video', src: '/videos/skyLogixHero.mp4', caption: '' },
      highlights: [],
      challenges: [],
      media: [
        { kind: 'image', src: '/projectAssets/skyLogix/skyLogixPlanes.png', caption: t({ ko: '항공기 대여', en: 'Aircraft rental' }) },
        { kind: 'image', src: '/projectAssets/skyLogix/skyLogixSteps.png', caption: t({ ko: '교육 과정', en: 'Training pathway' }) },
        { kind: 'image', src: '/projectAssets/skyLogix/skyLogixContact.png', caption: t({ ko: '문의 양식', en: 'Contact form' }) },
      ],
      stack: ['Next.js', 'TypeScript'],
    },
  ];

  return {
    locale,
    meta: {
      name: t({ ko: '한정욱', en: 'Jungwook Han' }),
      altName: t({ ko: 'Jungwook Han', en: '한정욱' }),
      role: t({ ko: '풀스택 개발자', en: 'Full-stack Engineer' }),
      title: t({ ko: '한정욱 — 풀스택 개발자', en: 'Jungwook Han — Full-stack Engineer' }),
      description: t({
        ko: '풀스택 개발자 한정욱의 포트폴리오. AI 검색 최적화(GEO) SaaS와 기업 플랫폼의 개발·운영 경험.',
        en: 'Portfolio of Jungwook Han, a full-stack engineer building and operating a GEO SaaS and enterprise platforms.',
      }),
    },
    nav: {
      work: t({ ko: '작업', en: 'Work' }),
      about: t({ ko: '소개', en: 'About' }),
      writing: t({ ko: '글', en: 'Writing' }),
      contact: t({ ko: '연락', en: 'Contact' }),
    },
    hero: {
      eyebrow: t({ ko: '서울 · 풀스택 개발자', en: 'Seoul · Full-stack engineer' }),
      // [텍스트, 각주 번호?] — 각주는 아래 footnotes 와 짝을 이룬다.
      statement: t<[string, number?][]>({
        ko: [
          ['AI 검색 최적화(GEO) SaaS와 기업 플랫폼을 개발하고 운영합니다. '],
          ['결제·권한', 1],
          [', '],
          ['데이터 수집과 성능', 2],
          [', '],
          ['고객사 플랫폼 구축', 3],
          ['을 주로 맡고 있습니다.'],
        ],
        en: [
          ['I build and operate a GEO SaaS and enterprise platforms, mainly '],
          ['billing and access control', 1],
          [', '],
          ['data collection and performance', 2],
          [', and '],
          ['client platform delivery', 3],
          ['.'],
        ],
      }),
      footnotes: [
        {
          n: 1,
          text: t({ ko: '결제 기능이 없던 SaaS에 결제·요금제 구축', en: 'Billing and plans for a SaaS with no billing' }),
          href: '/project/geo-monitoring',
        },
        {
          n: 2,
          text: t({ ko: '대시보드 조회 10.6초 → 21ms', en: 'Dashboard query: 10.6 s → 21 ms' }),
          href: '/project/geo-monitoring',
        },
        {
          n: 3,
          text: t({ ko: '오픈이노베이션 플랫폼 일정 내 오픈·운영', en: 'Open-innovation platform, launched on schedule' }),
          href: '/project/open-innovation',
        },
      ],
      cta: t({ ko: '작업 보기', en: 'View work' }),
    },
    stats: [
      { value: '10.6s→21ms', label: t({ ko: '대시보드 조회 시간', en: 'dashboard query time' }) },
      { value: '511', label: t({ ko: '매일 동기화되는 공고', en: 'notices synced daily' }) },
      { value: '75.6→2.86MB', label: t({ ko: '목록 페이지 이미지 전송량', en: 'list-page image transfer' }) },
    ],
    work: {
      label: t({ ko: '작업', en: 'Work' }),
      company: t({ ko: '도슨티', en: 'Docenty' }),
      companyNote: t({
        ko: 'AI 검색 최적화(GEO)·AX 솔루션 · 풀스택 개발자 · 2026.04 — 현재',
        en: 'AI search optimization (GEO) & AX solutions · Full-stack engineer · Apr 2026 — present',
      }),
      side: t({ ko: '개인 · 팀 프로젝트', en: 'Personal & team projects' }),
      view: t({ ko: '보기', en: 'View' }),
    },
    about: {
      label: t({ ko: '소개', en: 'About' }),
      photoAlt: t({ ko: '한정욱 프로필 사진', en: 'Portrait of Jungwook Han' }),
      lead: t({
        ko: '기계공학을 전공하다 소프트웨어로 전향했습니다. 현재 도슨티에서 자사 SaaS 개발, 고객사 플랫폼 구축·운영, 기업 교육 지원을 맡고 있습니다.',
        en: 'I studied mechanical engineering before moving into software. At Docenty I develop our SaaS, build and run client platforms, and support corporate training.',
      }),
      principles: [
        {
          title: t({ ko: '측정 후 개선', en: 'Measure first' }),
          body: t({
            ko: '성능이나 장애 문제는 추정보다 실측(전송량, 실행 계획, 실제 요청)으로 원인을 확인한 뒤 수정합니다.',
            en: 'For performance issues and incidents, I confirm the cause with measurements — transfer sizes, query plans, real requests — before changing code.',
          }),
        },
        {
          title: t({ ko: '사업에 필요한 기능 우선', en: 'Business needs first' }),
          body: t({
            ko: '결제, 리드 수집, 제품 범용화처럼 서비스 운영과 판매에 직접 필요한 기반 작업을 우선합니다.',
            en: 'I prioritize groundwork the business depends on — billing, lead capture, productization.',
          }),
        },
        {
          title: t({ ko: '실패를 드러내는 처리', en: 'Visible failures' }),
          body: t({
            ko: '성공처럼 보이는 실패(본문 확인 없는 200 응답, 오류를 빈 목록으로 처리하는 화면)를 찾아 수정하고 테스트로 남깁니다.',
            en: 'I look for failures that look like success — a 200 with nothing saved, an error shown as an empty list — and fix them with tests.',
          }),
        },
      ],
      timelineLabel: t({ ko: '경력 · 학력 · 활동', en: 'Experience, education, activities' }),
      timeline: [
        { period: '2026.04 —', title: t({ ko: '도슨티 · 풀스택 개발자', en: 'Docenty · Full-stack engineer' }), note: '' },
        { period: '2025.07 — 09', title: t({ ko: '신한 스퀘어브릿지 해커톤', en: 'Shinhan Square Bridge Hackathon' }), note: '' },
        { period: '2024.08 — 2025.02', title: t({ ko: '프로그래머스 풀스택 데브코스 4기', en: 'Programmers Full-stack Dev Course, cohort 4' }), note: '' },
        { period: '2023.11 — 2024.05', title: t({ ko: '글또 9기 (개발자 글쓰기 커뮤니티)', en: 'Geultto 9 (developer writing community)' }), note: '' },
        { period: '2022.03 — 2024.02', title: t({ ko: '한국공학대학교 컴퓨터공학 (소프트웨어)', en: 'Tech University of Korea — Computer Engineering' }), note: '' },
        { period: '2016.08 — 2020.12', title: t({ ko: 'Oregon State University 기계공학', en: 'Oregon State University — Mechanical Engineering' }), note: '' },
      ],
      languages: [
        { name: 'TOEIC', score: '965', date: '2025.11' },
        { name: 'OPIc', score: 'AL', date: '2026.03' },
      ],
    },
    writing: {
      label: t({ ko: '글', en: 'Writing' }),
      note: t({ ko: '작업 중 겪은 문제와 해결 과정을 기록합니다.', en: 'Notes on problems from my work and how I solved them (in Korean).' }),
      all: t({ ko: '전체 보기', en: 'All posts' }),
    },
    contact: {
      label: t({ ko: '연락', en: 'Contact' }),
      headline: t({ ko: '연락처', en: 'Get in touch' }),
      sub: t({
        ko: '채용 및 협업 문의는 이메일이나 아래 양식으로 보내 주세요.',
        en: 'For hiring or collaboration, email me or use the form below.',
      }),
      emailReveal: t({ ko: '이메일 주소 보기', en: 'Show email address' }),
      form: {
        name: t({ ko: '이름', en: 'Name' }),
        email: t({ ko: '이메일', en: 'Email' }),
        phone: t({ ko: '전화번호', en: 'Phone' }),
        message: t({ ko: '메시지', en: 'Message' }),
        messagePlaceholder: t({ ko: '문의 내용을 적어 주세요. (10자 이상)', en: 'Your message (10+ characters).' }),
        send: t({ ko: '보내기', en: 'Send' }),
        sending: t({ ko: '보내는 중…', en: 'Sending…' }),
        success: t({ ko: '전송되었습니다. 확인 후 회신드리겠습니다.', en: 'Sent. I’ll get back to you soon.' }),
        fail: t({ ko: '전송에 실패했습니다. 잠시 후 다시 시도하거나 이메일로 보내 주세요.', en: 'Sending failed. Please try again or email me directly.' }),
        tooMany: t({ ko: '요청이 많습니다. 잠시 후 다시 시도해 주세요.', en: 'Too many requests. Please try again shortly.' }),
      },
    },
    project: {
      back: t({ ko: '전체 작업', en: 'All work' }),
      client: t({ ko: '고객', en: 'Client' }),
      role: t({ ko: '역할', en: 'Role' }),
      team: t({ ko: '팀', en: 'Team' }),
      period: t({ ko: '기간', en: 'Period' }),
      stack: t({ ko: '주요 기술', en: 'Tech' }),
      present: t({ ko: '현재', en: 'present' }),
      highlights: t({ ko: '주요 작업', en: 'Key work' }),
      challenges: t({ ko: '문제 해결', en: 'Problem solving' }),
      problem: t({ ko: '문제', en: 'Problem' }),
      approach: t({ ko: '접근', en: 'Approach' }),
      result: t({ ko: '결과', en: 'Result' }),
      readPost: t({ ko: '관련 글', en: 'Related post' }),
      gallery: t({ ko: '화면', en: 'Screens' }),
      next: t({ ko: '다음 작업', en: 'Next' }),
      nda: t({ ko: '고객사 프로젝트로 화면은 공개하지 않습니다.', en: 'Client work; screens are not shown.' }),
    },
    projects,
  };
}

export type SiteContent = ReturnType<typeof build>;

const cache = new Map<Locale, SiteContent>();
export function getContent(locale: Locale): SiteContent {
  let c = cache.get(locale);
  if (!c) {
    c = build(locale);
    cache.set(locale, c);
  }
  return c;
}

export const ALL_SLUGS = getContent('ko').projects.map((p) => p.slug);
