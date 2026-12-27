/**
 * 사이트 주소. 도메인이 정해지면 Vercel 환경 변수 SITE_URL 하나만 설정하면 된다.
 * 설정하지 않으면 Vercel이 알려주는 프로덕션 주소를 쓴다.
 */
function resolveUrl(): string {
  const explicit = process.env.SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  url: resolveUrl(),
  name: "개발 블로그",
  /** 화면에는 보이지 않는다. 검색 결과와 RSS에만 쓴다. */
  description: "AI 개발과 프로젝트에 관한 수현의 개발 블로그",
  locale: "ko_KR",
  language: "ko",
  author: {
    name: "수현",
    github: "https://github.com/seanjeonn",
  },
} as const;

export const absoluteUrl = (path: string) => new URL(path, site.url).toString();
