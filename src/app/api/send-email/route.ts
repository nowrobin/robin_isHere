// app/api/send-email/route.ts
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { clientIp, rateLimit } from '@/lib/rate-limit';

// 시크릿은 NEXT_PUBLIC_ 접두사를 쓰지 않는다.
// NEXT_PUBLIC_ 은 참조되는 자리마다 빌드 타임에 값이 그대로 인라인되므로,
// 클라이언트 컴포넌트에서 한 번만 참조돼도 앱 비밀번호가 브라우저로 나간다.
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const CONTACT_TO = process.env.CONTACT_TO ?? GMAIL_USER;

// 분당 3회, 시간당 10회 — 사람의 문의 속도로는 충분하고 스크립트는 걸린다.
const PER_MINUTE = 3;
const PER_HOUR = 10;

const MAX_BODY_BYTES = 16 * 1024;

const ContactSchema = z.object({
  name: z.string().trim().min(1, 'name required').max(100),
  email: z.email('invalid email').max(254),
  phone: z
    .string()
    .trim()
    .min(1, 'phone required')
    .max(30)
    .regex(/^[0-9+\-\s()]+$/, 'invalid phone'),
  message: z.string().trim().min(10, 'message too short').max(5000),
  // 허니팟: 사람에게는 보이지 않는 필드. 채워져 있으면 봇이다.
  // (폼 필드 이름은 hp_extra) 여기서 반려하면 400 응답이 "이 필드가 함정"이라고 알려주는 셈이라,
  // 스키마는 통과시키고 아래에서 조용히 버린다.
  company: z.string().max(200).optional(),
});

/** HTML 메일 본문에 사용자 입력을 넣기 전 이스케이프한다. */
function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 헤더에 들어가는 값에서 CR/LF 를 제거한다 (헤더 인젝션 차단). */
function stripCrlf(input: string): string {
  return input.replace(/[\r\n]/g, ' ').trim();
}

function json(body: unknown, status: number, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function POST(req: Request) {
  // 같은 출처에서 온 폼 제출만 받는다.
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return json({ message: 'Forbidden' }, 403);
      }
    } catch {
      return json({ message: 'Forbidden' }, 403);
    }
  }

  const ip = clientIp(req);
  const perMin = rateLimit(`mail:m:${ip}`, PER_MINUTE, 60_000);
  const perHour = rateLimit(`mail:h:${ip}`, PER_HOUR, 60 * 60_000);
  if (!perMin.ok || !perHour.ok) {
    const retry = Math.max(perMin.retryAfterSec, perHour.retryAfterSec);
    return json({ message: 'Too many requests' }, 429, {
      'Retry-After': String(retry),
    });
  }

  // 설정 누락은 500 이지만, 어떤 변수가 비었는지는 응답에 싣지 않는다.
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !CONTACT_TO) {
    console.error('send-email: mail transport env not configured');
    return json({ message: 'Mail service unavailable' }, 503);
  }

  const declared = Number(req.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) {
    return json({ message: 'Payload too large' }, 413);
  }

  let parsed;
  try {
    const formData = await req.formData();
    parsed = ContactSchema.safeParse({
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      message: formData.get('message'),
      company: formData.get('hp_extra') ?? '',
    });
  } catch {
    return json({ message: 'Invalid request body' }, 400);
  }

  if (!parsed.success) {
    // 어떤 필드가 왜 틀렸는지까지는 알려주되, 내부 정보는 싣지 않는다.
    return json(
      {
        message: 'Validation failed',
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      },
      400,
    );
  }

  const { name, email, phone, message, company } = parsed.data;

  // 허니팟이 채워졌으면 봇이다. 성공처럼 보이게 응답하고 아무것도 보내지 않는다.
  if (company) {
    return json({ message: 'Email sent successfully!' }, 200);
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
  });

  try {
    await transporter.sendMail({
      // From 은 반드시 인증된 자기 주소여야 한다. 사용자 입력을 넣으면
      // SPF/DKIM 이 깨지고 헤더 인젝션 경로가 열린다. 답장은 replyTo 로 간다.
      from: `"포트폴리오 문의" <${GMAIL_USER}>`,
      to: CONTACT_TO,
      // 문자열로 조립하면 이름에 쉼표·<주소> 를 넣어 Reply-To 를 여러 개로 만들 수 있다.
      replyTo: { name: stripCrlf(name), address: stripCrlf(email) },
      subject: `[포트폴리오 문의] ${stripCrlf(name)}`,
      html: `
        <p><strong>이름:</strong> ${escapeHtml(name)}</p>
        <p><strong>이메일:</strong> ${escapeHtml(email)}</p>
        <p><strong>전화번호:</strong> ${escapeHtml(phone)}</p>
        <p><strong>메시지:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `,
      text: [
        `이름: ${name}`,
        `이메일: ${email}`,
        `전화번호: ${phone}`,
        '',
        message,
      ].join('\n'),
    });

    return json({ message: 'Email sent successfully!' }, 200);
  } catch (error) {
    // 에러 객체를 응답에 실으면 SMTP 내부 정보가 샌다. 서버 로그에만 남긴다.
    console.error('send-email: sendMail failed', error);
    return json({ message: 'Failed to send email' }, 500);
  }
}
