/**
 * 인메모리 슬라이딩 윈도우 레이트리밋.
 *
 * 서버리스에서는 인스턴스마다 메모리가 따로라 전역적으로 정확하진 않다.
 * 목적은 정확한 쿼터가 아니라 "한 곳에서 쏟아붓는 스크립트"를 막는 것이고,
 * 그 용도로는 인스턴스 단위로도 충분히 동작한다.
 * 정확한 전역 제한이 필요해지면 Upstash Redis 같은 외부 저장소로 바꾼다.
 */

type Hit = { count: number; resetAt: number };

const buckets = new Map<string, Hit>();

// 메모리가 무한히 늘지 않도록 상한을 둔다. 넘으면 만료된 것부터 버린다.
const MAX_BUCKETS = 10_000;

function sweep(now: number) {
  for (const [key, hit] of buckets) {
    if (hit.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
};

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > MAX_BUCKETS) sweep(now);

  const hit = buckets.get(key);

  if (!hit || hit.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSec: 0 };
  }

  hit.count += 1;

  if (hit.count > limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.ceil((hit.resetAt - now) / 1000),
    };
  }

  return { ok: true, remaining: limit - hit.count, retryAfterSec: 0 };
}

/**
 * 클라이언트 IP 추정. Vercel은 x-forwarded-for 를 신뢰할 수 있게 채워준다.
 * 프록시 뒤가 아니면 위조 가능하므로, 레이트리밋 이상의 용도로는 쓰지 않는다.
 */
export function clientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}
