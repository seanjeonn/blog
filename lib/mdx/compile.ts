import { evaluate } from "@mdx-js/mdx";
import rehypeShikiFromHighlighter from "@shikijs/rehype";
import { transformerMetaHighlight } from "@shikijs/transformers";
import type { Element, Root } from "hast";
import type { MDXContent } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { ShikiTransformer } from "shiki";
import { visit } from "unist-util-visit";
import { VFile } from "vfile";
import { codeColorReplacements, codeThemes } from "./code-theme";
import { remarkLayout } from "./layout";
import { remarkRules } from "./rules";

export type TocItem = { id: string; text: string; depth: 2 | 3 };

export type Compiled =
  | { ok: true; Content: MDXContent; toc: TocItem[] }
  | { ok: false; errors: string[] };

/** ```ts title="파일명" 의 title과 언어를 <pre>에 넘겨 CodeBlock이 읽게 한다. */
const codeMeta: ShikiTransformer = {
  name: "code-meta",
  pre(node) {
    const title = /title="([^"]+)"/.exec(this.options.meta?.__raw ?? "")?.[1];
    if (title) node.properties["data-title"] = title;
    node.properties["data-language"] = this.options.lang;
  },
};

const textOf = (node: Element): string =>
  node.children
    .map((child) =>
      child.type === "text" ? child.value : child.type === "element" ? textOf(child) : "",
    )
    .join("");

function rehypeToc({ toc }: { toc: TocItem[] }) {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = node.properties.id;
      if (typeof id !== "string" || id.endsWith("footnote-label")) return;
      toc.push({ id, text: textOf(node), depth: node.tagName === "h2" ? 2 : 3 });
    });
  };
}

export async function compileMdx(body: string): Promise<Compiled> {
  const errors: string[] = [];
  const toc: TocItem[] = [];
  const file = new VFile(body);

  try {
    const { default: Content } = await evaluate(file, {
      ...runtime,
      remarkPlugins: [remarkGfm, remarkMath, [remarkRules, { errors }], [remarkLayout, { errors }]],
      remarkRehypeOptions: { footnoteLabel: "각주", footnoteBackLabel: "본문으로 돌아가기" },
      rehypePlugins: [
        rehypeSlug,
        // 헤더 안 수식이 KaTeX 마크업으로 바뀌기 전에 목차를 만든다.
        [rehypeToc, { toc }],
        rehypeKatex,
        [
          rehypeShikiFromHighlighter,
          {
            themes: codeThemes,
            colorReplacements: codeColorReplacements,
            defaultColor: "light-dark()",
            transformers: [transformerMetaHighlight(), codeMeta],
          },
        ],
      ],
    });
    // rehype-katex는 잘못된 수식을 던지지 않고 메시지로만 남긴다.
    for (const message of file.messages) {
      errors.push(`${message.line ?? "?"}번째 줄: ${message.reason} ${message.cause ?? ""}`.trim());
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, Content, toc };
  } catch (error) {
    // 규칙 위반을 먼저 찾았다면 그 때문에 뒤 단계가 실패했을 수 있으니 둘 다 보여준다.
    const { line, reason, message } = error as { line?: number; reason?: string; message: string };
    errors.push(`${line ?? "?"}번째 줄: ${reason ?? message}`);
    return { ok: false, errors };
  }
}
