/**
 * <script type="application/ld+json"> 에 넣을 문자열.
 * `<` 를 이스케이프해서 데이터 안의 `</script>` 가 태그를 닫지 못하게 한다 (Next 공식 문서 권고).
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
