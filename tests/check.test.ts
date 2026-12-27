import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { checkPost } from "@/lib/posts";

const head = (extra = "") => `---
title: 테스트로 쓰는 글 제목
description: 빌드 검사가 올바르게 동작하는지 확인하려고 만든 글입니다. 실제로 발행하지 않습니다.
summary:
  - 첫 번째 요약 문장입니다.
  - 두 번째 요약 문장입니다.
type: project
tags: [web]
date: 2026-01-02
${extra}---
`;

const section = "\n## 두 번째 질문일까요?\n\n답이 되는 문단입니다.\n";
const intro = "\n도입 문단입니다.\n";
const skeleton = `${intro}\n## 첫 번째 질문일까요?\n\n답이 되는 문단입니다.\n${section}`;

const check = (body: string, extra?: string, slug = "sample") =>
  checkPost(slug, head(extra) + body);

test("올바른 글은 통과한다", async () => {
  const body = `
도입 문단입니다.

## 질문일까요?

수식 $a^2$와 \\$5, 각주[^1]입니다. {/* 메모 */}

\`\`\`ts title="a.ts" {1}
const tag = "<div>";
\`\`\`

<Callout type="tip">
내용
</Callout>

[^1]: 각주 내용
${section}`;
  assert.deepEqual(await check(body), []);
});

for (const name of ["ai-dev", "project"]) {
  test(`${name} 틀은 초안으로 통과하고, 그대로는 발행할 수 없다`, async () => {
    const source = fs.readFileSync(`templates/${name}.mdx`, "utf8");
    assert.deepEqual(await checkPost("sample", source), []);
    const published = await checkPost("sample", source.replace("draft: true\n", ""));
    assert.match(published.join(), /작성 필요/);
  });
}

const rejected: [name: string, body: string, expected: RegExp][] = [
  ["HTML 태그", "<div>내용</div>", /<div>은 쓸 수 없습니다/],
  ["import", 'import x from "node:fs"', /import와 export/],
  ["표현식", "값은 {process.env.HOME}", /표현식/],
  ["속성 표현식", "<Callout type={1}>\n내용\n</Callout>", /문자열/],
  ["알 수 없는 속성", '<Callout type="tip" color="red">\n내용\n</Callout>', /없는 속성/],
  ["잘못된 강조 종류", '<Callout type="danger">\n내용\n</Callout>', /중 하나/],
  ["# 제목", "# 제목", /글 제목은/],
  ["건너뛴 헤더", "### 소제목", /앞에 ##/],
  ["언어 없는 코드", "```\ncode\n```", /언어를 적어야/],
  ["모르는 언어", "```nolang\ncode\n```", /모르는 코드 언어/],
  ["마크다운 이미지", "![설명](/images/a.png)", /<Figure/],
  ["없는 이미지", '<Figure src="/images/none.png" alt="설명" />', /이미지 파일이 없습니다/],
  ["images 밖의 파일", '<Figure src="/images/../../package.json" alt="설명" />', /images/],
  ["alt 없는 이미지", '<Figure src="/images/post-check-flow.svg" />', /alt/],
  ["하나뿐인 열", "<Columns>\n<Column>\n\n내용\n\n</Column>\n</Columns>", /정확히 2개/],
  ["끊어진 글 링크", "[글](/posts/none)", /없는 글/],
  ["잘못된 수식", "$$\n\\frac{1\n$$", /번째 줄/],
  ["닫지 않은 태그", '<Callout type="tip">\n내용', /번째 줄/],
];

for (const [name, body, expected] of rejected) {
  test(`${name}: 거부한다`, async () => {
    assert.match((await check(body)).join("\n"), expected);
  });
}

const layout: [name: string, body: string, expected: RegExp][] = [
  ["도입 문단 없음", skeleton.replace(intro, ""), /도입 문단/],
  ["섹션 하나", `${intro}${section}`, /2개 이상/],
  ["질문이 아닌 헤더", skeleton.replaceAll("일까요?", ""), /질문으로/],
  ["헤더 바로 다음의 표", `${skeleton}\n### 비교\n\n| a | b |\n| - | - |\n`, /답이 되는 문단/],
  ["내용 없는 헤더", `${skeleton}\n## 끝일까요?\n`, /답이 되는 문단/],
  ["앞을 가리키는 시작", `${skeleton}\n### 이유\n\n이것 때문입니다.\n`, /그 문단만/],
  ["긴 문단", `${skeleton}\n${"문장입니다. ".repeat(5)}\n`, /4문장까지/],
  ["해요체", `${skeleton}\n직접 만들었어요.\n`, /합니다체/],
  ["예고 문구", `${skeleton}\n함께 알아보겠습니다.\n`, /상투적인/],
  ["강조 박스 3개", skeleton + '\n<Callout type="tip">\n내용\n</Callout>\n'.repeat(3), /2개까지/],
  ["초안 링크", `${skeleton}\n[글](/posts/mdx-build-check)\n`, /초안인 글/],
];

test("뼈대를 지킨 글은 통과한다", async () => {
  assert.deepEqual(await check(skeleton), []);
});

for (const [name, body, expected] of layout) {
  test(`${name}: 거부하고 다른 오류는 내지 않는다`, async () => {
    const errors = await check(body);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.match(errors[0], expected);
  });
}

test("줄 번호는 원본 파일과 같고, 여러 오류를 한 번에 알려준다", async () => {
  const errors = await check(`${skeleton}\n<div />\n\n<span />\n`);
  const line = (head() + skeleton).split("\n").length + 1;
  assert.equal(errors.length, 2);
  assert.match(errors[0], new RegExp(`^${line}번째 줄`));
});

test("frontmatter 오류를 거부한다", async () => {
  const code = head().replace("첫 번째 요약", "첫 번째 `요약`") + skeleton;
  assert.match((await checkPost("sample", code)).join(), /마크다운/);
  const threeTags = head().replace("[web]", "[web, llm, rag]") + skeleton;
  assert.match((await checkPost("sample", threeTags)).join(), /2개까지만/);
  assert.match((await check("", "updated: 2025-01-01\n")).join(), /updated/);
  assert.match((await check("", "updated: 2026-02-30\n")).join(), /실제 날짜/);
  assert.match((await check("", "category: x\n")).join(), /frontmatter/);
  assert.match((await checkPost("sample", "본문만")).join(), /frontmatter가 필요/);
  assert.match((await check("", "", "한글_이름")).join(), /파일 이름/);
});
