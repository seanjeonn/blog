# 개발 블로그

Next.js와 MDX로 만든 정적 블로그입니다. 글은 파일 하나이고, main에 합치면 Vercel이 다시 빌드해 배포합니다.

## 글 쓰기

1. Claude Code에 글감과 자료를 주고 글을 써 달라고 합니다. 작성 지침은 [CLAUDE.md](CLAUDE.md)에 있습니다.
2. PR의 Vercel 미리보기에서 읽어 봅니다. 초안(`draft: true`)도 미리보기에는 보입니다.
3. `draft: true`를 지우고 main에 합치면 발행됩니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 로컬에서 보기 (초안 포함) |
| `npm run check` | 모든 글의 형식 검사 |
| `npm run build` | 형식 검사 후 정적 페이지 생성 |
| `npm test` | 검사 규칙 테스트 |

## 바꾸고 싶을 때

| 바꿀 것 | 파일 |
| --- | --- |
| 블로그 이름, 소개, 작성자 | `lib/site.ts` |
| 소개 페이지 | `content/about.mdx` |
| 태그 | `content/tags.ts` |
| 색, 글꼴, 글자 크기 | `app/globals.css` 맨 위 |
| 코드 글꼴 | `app/layout.tsx`의 `JetBrains_Mono` |
| 글 형식 규칙 | `lib/frontmatter.ts`, `lib/mdx/rules.ts` |

## 배포

Vercel에서 이 저장소를 불러오면 추가 설정 없이 배포됩니다. 도메인을 연결한 뒤에는 환경 변수 `SITE_URL`에 `https://`로 시작하는 주소를 넣고 다시 배포합니다. 검색엔진용 주소, 사이트맵, RSS가 모두 이 값을 씁니다. 설정하기 전에는 Vercel의 기본 주소를 씁니다.
