import type { ReactNode } from 'react';

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  readTime: string;
  tags: string[];
  faq?: { question: string; answer: string }[];
  Content: () => ReactNode;
}

// ── 새 글 추가 시 여기에 import 하나만 추가 ──
import { post as dateIsNotADate } from './date-is-not-a-date';
import { post as hydrationMismatch } from './hydration-mismatch';
import { post as aeoAiCitation } from './aeo-ai-citation';
import { post as monorepoVsPolyrepo } from './monorepo-vs-polyrepo';
import { post as serpAnalysisForAeo } from './serp-analysis-for-aeo';
import { post as scatteredAuthGaps } from './scattered-auth-gaps';
import { post as pdfMarginInkCoordinates } from './pdf-margin-ink-coordinates';
import { post as ciRepeatedFailureDifferentCause } from './ci-repeated-failure-different-cause';
import { post as signedUrlKillsCache } from './signed-url-kills-cache';
import { post as vercelDeployBlockedCommitAuthor } from './vercel-deploy-blocked-commit-author';
import { post as pgbouncerStaleCredential } from './pgbouncer-stale-credential';

// 등록 순서가 아니라 발행일 기준으로 정렬해서 내보낸다.
// 아래 배열은 "등록부"일 뿐이고, 순서는 publishedAt 이 정한다 —
// 새 글을 배열 어디에 끼워 넣든 목록·사이트맵 순서가 틀어지지 않는다.
const registry: BlogPost[] = [
  pgbouncerStaleCredential,
  vercelDeployBlockedCommitAuthor,
  signedUrlKillsCache,
  ciRepeatedFailureDifferentCause,
  pdfMarginInkCoordinates,
  scatteredAuthGaps,
  serpAnalysisForAeo,
  monorepoVsPolyrepo,
  aeoAiCitation,
  hydrationMismatch,
  dateIsNotADate,
  // 새 글: import 후 이 배열에 추가
];

export const posts: BlogPost[] = [...registry].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
);

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}
