import { parse } from "yaml";
import { z } from "zod";
import { tags, type Tag } from "@/content/tags";

export const postTypes = {
  "ai-dev": "AI 개발",
  project: "프로젝트",
} as const;

const isoDate = z.string().refine(
  (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  },
  { error: "YYYY-MM-DD 형식의 실제 날짜여야 합니다" },
);

const schema = z
  .strictObject({
    title: z.string().trim().min(5).max(70),
    /** 검색 결과와 공유 카드에 나오는 한두 문장. */
    description: z.string().trim().min(40).max(160),
    /** 글 첫머리에 보이는 결론 요약. */
    summary: z.array(z.string().trim().min(10).max(200)).min(2).max(4),
    type: z.enum(Object.keys(postTypes) as [keyof typeof postTypes]),
    tags: z
      .array(z.enum(Object.keys(tags) as [Tag, ...Tag[]]))
      .min(1)
      .max(4)
      .refine((list) => new Set(list).size === list.length, { error: "태그가 중복됐습니다" }),
    date: isoDate,
    updated: isoDate.optional(),
    draft: z.boolean().default(false),
  })
  .refine((data) => !data.updated || data.updated >= data.date, {
    error: "updated는 date보다 빠를 수 없습니다",
    path: ["updated"],
  });

export type Frontmatter = z.infer<typeof schema>;

export type ParsedFile = {
  data: Frontmatter | null;
  /** frontmatter를 빈 줄로 바꾼 본문. 오류의 줄 번호가 원본 파일과 같게 유지된다. */
  body: string;
  errors: string[];
};

export function splitFrontmatter(source: string): { yaml: string | null; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  if (!match) return { yaml: null, body: source };
  const lines = match[0].split("\n").length - 1;
  return { yaml: match[1], body: "\n".repeat(lines) + source.slice(match[0].length) };
}

export function parsePost(source: string): ParsedFile {
  const { yaml, body } = splitFrontmatter(source);
  if (yaml === null) {
    return { data: null, body, errors: ["파일 맨 위에 --- 로 감싼 frontmatter가 필요합니다"] };
  }

  let raw: unknown;
  try {
    raw = parse(yaml);
  } catch (error) {
    return { data: null, body, errors: [`frontmatter YAML 오류: ${(error as Error).message}`] };
  }

  const result = schema.safeParse(raw);
  if (result.success) return { data: result.data, body, errors: [] };
  return {
    data: null,
    body,
    errors: result.error.issues.map(
      (issue) => `frontmatter ${issue.path.join(".") || "전체"}: ${issue.message}`,
    ),
  };
}
