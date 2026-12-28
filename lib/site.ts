export const site = {
  /** 검색엔진용 주소, 사이트맵, RSS, 공유 이미지가 모두 이 값을 쓴다. 끝에 `/`를 붙이지 않는다. */
  url: "https://blog.seanlabs.kr",
  name: "SeanLabs",
  /** 화면에는 보이지 않는다. 검색 결과와 RSS에만 쓴다. */
  description: "AI 개발과 프로젝트에 관한 seanjeonn의 개발 블로그",
  locale: "ko_KR",
  language: "ko",
  author: {
    name: "seanjeonn",
    github: "https://github.com/seanjeonn",
  },
} as const;

export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

/** 페이지의 대표 주소와 RSS 위치. 페이지에서 alternates를 쓰면 레이아웃의 값이 통째로 바뀌므로 함께 적는다. */
export const alternates = (path: string) => ({
  canonical: path,
  types: { "application/rss+xml": "/rss.xml" },
});
