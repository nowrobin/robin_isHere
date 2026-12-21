import type { Locale } from '@/lib/locale';

/**
 * 고객사 표기 — 공개 사이트는 익명으로만 쓴다.
 *
 * 이 저장소는 공개 저장소다. 실명을 코드에 두면 화면에 안 보여도 GitHub 에서 읽힌다.
 * 그래서 실명은 이 파일에도 두지 않는다(실명은 이력서 문서에만).
 * 이미 공개된 서비스 주소(링크)는 site.ts 에서 그대로 노출한다.
 */
const CLIENTS = {
  electronics: { ko: '글로벌 가전 대기업', en: 'a global electronics brand' },
  construction: { ko: '대형 건설그룹', en: 'a major construction group' },
  remodeling: { ko: '리모델링 전문 기업', en: 'a home-remodeling company' },
  education: { ko: '건설·제조·에너지 기업 3곳', en: 'three companies in construction, manufacturing and energy' },
} satisfies Record<string, { ko: string; en: string }>;

export type ClientKey = keyof typeof CLIENTS;

export function clientName(key: ClientKey, locale: Locale): string {
  return CLIENTS[key][locale];
}
