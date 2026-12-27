/**
 * 글에 쓸 수 있는 태그. 왼쪽은 주소(/tags/llm)와 frontmatter에, 오른쪽은 화면에 쓴다.
 * 비슷한 태그가 늘어나지 않도록, 새 태그는 여기에 먼저 추가해야 한다.
 */
export const tags = {
  llm: "LLM",
  agent: "에이전트",
  rag: "RAG",
  prompt: "프롬프트",
  evaluation: "평가",
  mlops: "MLOps",
  nextjs: "Next.js",
  web: "웹",
  infra: "인프라",
  retrospective: "회고",
} as const;

export type Tag = keyof typeof tags;

export const isTag = (value: string): value is Tag => Object.hasOwn(tags, value);
