import fs from "node:fs";
import path from "node:path";
import { tags, type Tag } from "@/content/tags";
import { parsePost, type Frontmatter } from "./frontmatter";
import { compileMdx, type Compiled } from "./mdx/compile";

const postsDir = path.join(process.cwd(), "content/posts");

/** 사람이 채워야 할 자리를 나타내는 표시. 남아 있으면 발행할 수 없다. */
export const PLACEHOLDER = "[작성 필요";

export type Post = Frontmatter & { slug: string; body: string };

/** 초안은 로컬 개발 서버와 Vercel 미리보기에만 보인다. */
const showDrafts =
  process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export function listPostFiles(): string[] {
  return fs
    .readdirSync(postsDir)
    .filter((name) => name.endsWith(".mdx"))
    .sort();
}

function readPost(fileName: string): Post {
  const slug = fileName.replace(/\.mdx$/, "");
  const { data, body, errors } = parsePost(fs.readFileSync(path.join(postsDir, fileName), "utf8"));
  if (!data) throw new Error(`content/posts/${fileName}\n${errors.join("\n")}`);
  return { ...data, slug, body };
}

/** 공개할 글을 최신순으로 돌려준다. */
export function getPosts(): Post[] {
  return listPostFiles()
    .map(readPost)
    .filter((post) => showDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export const getPost = (slug: string) => getPosts().find((post) => post.slug === slug);

/** 글이 하나라도 있는 태그와 글 수. */
export function getUsedTags(): { tag: Tag; label: string; count: number }[] {
  const posts = getPosts();
  return (Object.keys(tags) as Tag[])
    .map((tag) => ({
      tag,
      label: tags[tag],
      count: posts.filter((post) => post.tags.includes(tag)).length,
    }))
    .filter(({ count }) => count > 0);
}

/** 컴파일하고, 규칙을 어겼으면 빌드를 멈춘다. */
export async function render(body: string, name: string): Promise<Extract<Compiled, { ok: true }>> {
  const result = await compileMdx(body);
  if (!result.ok) throw new Error(`${name}\n${result.errors.join("\n")}`);
  return result;
}

/** 초안은 배포되지 않으므로, 발행하는 글이 초안을 링크하면 404가 된다. */
function findDraftLinks(body: string): string[] {
  const slugs = [...body.matchAll(/\]\(\/posts\/([a-z0-9-]+)/g)].map((match) => match[1]);
  return [...new Set(slugs)]
    .filter((slug) => {
      const file = path.join(postsDir, `${slug}.mdx`);
      return fs.existsSync(file) && parsePost(fs.readFileSync(file, "utf8")).data?.draft;
    })
    .map((slug) => `초안인 글로 가는 링크입니다: /posts/${slug}`);
}

/** 글 하나의 문제를 모두 찾는다. scripts/check.ts와 테스트가 쓴다. */
export async function checkPost(slug: string, source: string): Promise<string[]> {
  const errors: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    errors.push("파일 이름은 영문 소문자, 숫자, 하이픈만 쓸 수 있습니다");
  }
  const parsed = parsePost(source);
  errors.push(...parsed.errors);
  if (parsed.data && !parsed.data.draft && source.includes(PLACEHOLDER)) {
    errors.push(`"${PLACEHOLDER}" 표시가 남아 있습니다. 채우거나 draft: true로 두세요`);
  }
  if (parsed.data && !parsed.data.draft) errors.push(...findDraftLinks(parsed.body));
  const compiled = await compileMdx(parsed.body);
  if (!compiled.ok) errors.push(...compiled.errors);
  return errors;
}
