/**
 * 연락처 이메일을 한 곳에서만 정의한다.
 *
 * 주소를 조각으로 들고 있다가 런타임에 합치는 이유는, 서버가 내려주는 HTML 에
 * `a@b.com` 형태의 문자열이 그대로 남지 않게 하기 위해서다. 수집 봇 대부분은
 * 정적 HTML 을 정규식으로 훑기 때문에 이 정도로도 대부분 걸러진다.
 *
 * 완전한 차단은 아니다 — JS 를 실행하는 수집기는 번들에서 조각을 찾아 붙일 수 있다.
 * 진짜로 주소를 숨기고 싶으면 문의 폼만 남기고 노출을 빼야 한다.
 */
const EMAIL_PARTS = ['nowrobin3', 'gmail.com'] as const;

export function getContactEmail(): string {
  return EMAIL_PARTS.join('@');
}

export function getContactMailto(): string {
  return `mailto:${getContactEmail()}`;
}
