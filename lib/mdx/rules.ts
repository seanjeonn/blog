import fs from "node:fs";
import path from "node:path";
import type { Root } from "mdast";
import type { MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx";
import { bundledLanguages, bundledLanguagesAlias } from "shiki";
import { visitParents } from "unist-util-visit-parents";

type JsxElement = MdxJsxFlowElement | MdxJsxTextElement;

/** 글에서 쓸 수 있는 컴포넌트와 속성. 여기에 없는 것은 빌드가 실패한다. */
const components: Record<string, { required: string[]; optional: string[] }> = {
  Columns: { required: [], optional: [] },
  Column: { required: [], optional: ["title"] },
  Figure: { required: ["src", "alt"], optional: ["caption"] },
  Callout: { required: ["type"], optional: ["title"] },
};

export const calloutTypes = ["info", "tip", "warning"] as const;

const plainLanguages = new Set(["text", "txt", "plain"]);
const isKnownLanguage = (lang: string) =>
  plainLanguages.has(lang) || lang in bundledLanguages || lang in bundledLanguagesAlias;

const isCommentOnly = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").trim() === "";

/** 작성 규칙을 어긴 곳을 모두 모은다. 하나만 보고 멈추지 않아야 한 번에 고칠 수 있다. */
export function remarkRules({ errors }: { errors: string[] }) {
  return (tree: Root) => {
    let hasSection = false;

    visitParents(tree, (node, ancestors) => {
      const report = (message: string) =>
        errors.push(`${node.position?.start.line ?? "?"}번째 줄: ${message}`);

      switch (node.type) {
        case "mdxjsEsm":
          report("import와 export는 쓸 수 없습니다");
          break;

        case "mdxFlowExpression":
        case "mdxTextExpression":
          if (!isCommentOnly(node.value)) {
            report("{ } 표현식은 쓸 수 없습니다. 중괄호 글자는 \\{ 로 쓰거나 `코드`로 감싸세요");
          }
          break;

        case "heading":
          if (node.depth === 1) report("# 제목은 쓸 수 없습니다. 글 제목은 frontmatter의 title입니다");
          else if (node.depth > 3) report("헤더는 ##와 ###만 쓸 수 있습니다");
          else if (node.depth === 3 && !hasSection) report("### 앞에 ## 헤더가 필요합니다");
          if (node.depth === 2) hasSection = true;
          break;

        case "code":
          if (!node.lang) report("코드블록에 언어를 적어야 합니다. 일반 텍스트는 ```text 입니다");
          else if (!isKnownLanguage(node.lang)) report(`모르는 코드 언어입니다: ${node.lang}`);
          break;

        case "image":
        case "imageReference":
          report('이미지는 <Figure src="/images/…" alt="…" />로 넣어야 합니다');
          break;

        case "link": {
          const slug = /^\/posts\/([^/#?]+)/.exec(node.url)?.[1];
          if (slug && !fs.existsSync(path.join(process.cwd(), "content/posts", `${slug}.mdx`))) {
            report(`없는 글로 가는 링크입니다: ${node.url}`);
          }
          break;
        }

        case "mdxJsxFlowElement":
        case "mdxJsxTextElement":
          checkComponent(node, ancestors.at(-1), report);
          break;
      }
    });
  };
}

function checkComponent(
  node: JsxElement,
  parent: { type: string; name?: string | null } | undefined,
  report: (message: string) => void,
) {
  const name = node.name ?? "";
  if (!Object.hasOwn(components, name)) {
    report(
      `<${name}>은 쓸 수 없습니다. 가능한 컴포넌트: ${Object.keys(components).join(", ")}`,
    );
    return;
  }

  const spec = components[name];
  const values = new Map<string, string>();
  for (const attribute of node.attributes) {
    if (attribute.type !== "mdxJsxAttribute" || typeof attribute.value !== "string") {
      report(`<${name}>의 속성은 이름="문자열" 형태여야 합니다`);
      continue;
    }
    if (![...spec.required, ...spec.optional].includes(attribute.name)) {
      report(`<${name}>에 없는 속성입니다: ${attribute.name}`);
    }
    values.set(attribute.name, attribute.value);
  }
  for (const required of spec.required) {
    if (!values.get(required)?.trim()) report(`<${name}>에 ${required} 속성이 필요합니다`);
  }

  if (name === "Columns") {
    const valid =
      node.children.length === 2 &&
      node.children.every((child) => child.type === "mdxJsxFlowElement" && child.name === "Column");
    if (!valid) report("<Columns> 안에는 <Column>이 정확히 2개 있어야 합니다");
  }
  if (name === "Column" && parent?.name !== "Columns") {
    report("<Column>은 <Columns> 바로 안에서만 쓸 수 있습니다");
  }
  if (name === "Callout") {
    const type = values.get("type");
    if (type && !(calloutTypes as readonly string[]).includes(type)) {
      report(`<Callout>의 type은 ${calloutTypes.join(", ")} 중 하나여야 합니다`);
    }
  }
  if (name === "Figure") {
    const src = values.get("src");
    if (src && (!src.startsWith("/images/") || src.includes(".."))) {
      report("<Figure>의 src는 /images/로 시작해야 합니다");
    } else if (src && !fs.existsSync(path.join(process.cwd(), "public", src))) {
      report(`이미지 파일이 없습니다: public${src}`);
    }
  }
}
