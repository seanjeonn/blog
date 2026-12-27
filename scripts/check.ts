import fs from "node:fs";
import path from "node:path";
import { compileMdx } from "@/lib/mdx/compile";
import { checkPost, getAbout, listPostFiles } from "@/lib/posts";

async function main() {
  const files = listPostFiles();
  let failed = 0;

  const report = (name: string, errors: string[]) => {
    if (errors.length === 0) return;
    failed += 1;
    console.error(`\n✗ ${name}`);
    for (const error of errors) console.error(`  - ${error}`);
  };

  for (const file of files) {
    const source = fs.readFileSync(path.join("content/posts", file), "utf8");
    report(`content/posts/${file}`, await checkPost(file.replace(/\.mdx$/, ""), source));
  }

  const about = getAbout();
  const compiled = await compileMdx(about.body);
  report("content/about.mdx", compiled.ok ? [] : compiled.errors);
  if (!about.isComplete) {
    console.warn("! content/about.mdx에 채울 곳이 남아 있어 검색 노출에서 제외됩니다");
  }

  if (failed > 0) {
    console.error(`\n${failed}개 파일을 고쳐야 합니다`);
    process.exit(1);
  }
  console.log(`✓ 글 ${files.length}개 확인 완료`);
}

main();
