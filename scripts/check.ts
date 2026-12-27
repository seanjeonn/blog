import fs from "node:fs";
import path from "node:path";
import { checkPost, listPostFiles } from "@/lib/posts";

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

  if (failed > 0) {
    console.error(`\n${failed}개 파일을 고쳐야 합니다`);
    process.exit(1);
  }
  console.log(`✓ 글 ${files.length}개 확인 완료`);
}

main();
