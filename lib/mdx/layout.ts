import type { Node, Paragraph, Root, RootContent } from "mdast";
import { visitParents } from "unist-util-visit-parents";

const MAX_SENTENCES = 4;
const MAX_CALLOUTS = 2;

/** 예고나 상투적인 맺음말. 본문에 필요한 내용이 아니다. */
const filler = /이번 (글|포스트|포스팅)에서는|(알아|살펴)\s?보(겠습니다|도록 하겠습니다)|긴 글 읽어/;

/** 앞 문단이 없으면 뜻이 통하지 않는 시작. 검색과 AI 답변은 문단만 떼어 인용한다. */
const danglingStart = /^(이것|이는|이를|이 방법|위의|위에서|앞서|앞에서)/;

/** 문장을 셀 때 방해되지 않도록 코드와 수식은 한 글자로 바꾼다. */
function plainText(node: Node): string {
  if ("children" in node) return (node.children as Node[]).map(plainText).join("");
  if (node.type === "text") return (node as Node & { value: string }).value;
  return node.type === "inlineCode" || node.type === "inlineMath" ? "x" : " ";
}

const lineOf = (node: Node | undefined) => node?.position?.start.line ?? "?";

/** 모든 글이 같은 뼈대를 갖게 한다: 도입 문단, 질문형 ## 섹션, 헤더 바로 아래의 답. */
export function remarkLayout({ errors }: { errors: string[] }) {
  return (tree: Root) => {
    const report = (node: Node | undefined, message: string) =>
      errors.push(`${lineOf(node)}번째 줄: ${message}`);

    // 주석은 화면에 나오지 않으므로 뼈대를 볼 때 뺀다.
    const blocks = tree.children.filter((node) => node.type !== "mdxFlowExpression");
    checkSections(blocks, report);

    let callouts = 0;
    visitParents(tree, (node, ancestors) => {
      if (node.type === "mdxJsxFlowElement" && node.name === "Callout") {
        callouts += 1;
        if (callouts > MAX_CALLOUTS) report(node, `<Callout>은 글 하나에 ${MAX_CALLOUTS}개까지입니다`);
      }
      if (node.type === "paragraph" && !ancestors.some((parent) => parent.type === "blockquote")) {
        checkParagraph(node, report);
      }
    });
  };
}

function checkSections(blocks: RootContent[], report: (node: Node | undefined, message: string) => void) {
  if (blocks[0]?.type !== "paragraph") {
    report(blocks[0], "첫 ## 앞에 글의 대상과 상황을 알려주는 도입 문단이 필요합니다");
  }

  const sections = blocks.filter((node) => node.type === "heading" && node.depth === 2);
  if (sections.length < 2) report(blocks[0], "## 섹션이 2개 이상 필요합니다");

  const questions = sections.filter((node) => /\?\]?$/.test(plainText(node).trim()));
  if (questions.length * 2 <= sections.length && sections.length > 0) {
    report(sections[0], `## 헤더의 절반 넘게 질문으로 써야 합니다 (지금 ${sections.length}개 중 ${questions.length}개)`);
  }

  blocks.forEach((node, index) => {
    if (node.type !== "heading") return;
    const next = blocks[index + 1];
    if (next?.type !== "paragraph") {
      report(node, "헤더 바로 다음에는 답이 되는 문단이 와야 합니다");
    } else if (danglingStart.test(plainText(next).trim())) {
      report(next, "헤더 다음 문단은 그 문단만 읽어도 뜻이 통하게 시작해야 합니다");
    }
  });
}

function checkParagraph(node: Paragraph, report: (node: Node, message: string) => void) {
  const text = plainText(node).trim();
  const sentences = text.match(/[.?!](?=\s|$)/g)?.length ?? 0;
  if (sentences > MAX_SENTENCES) {
    report(node, `한 문단은 ${MAX_SENTENCES}문장까지입니다 (지금 ${sentences}문장)`);
  }
  if (/요[.!](?=\s|$)/.test(text)) report(node, "해요체 문장이 있습니다. 합니다체로 써야 합니다");
  const phrase = filler.exec(text)?.[0];
  if (phrase) report(node, `예고나 상투적인 문구는 쓰지 않습니다: "${phrase}"`);
}
