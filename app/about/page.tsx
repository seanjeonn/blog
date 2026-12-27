import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { mdxComponents } from "@/components/mdx";
import { getAbout, render } from "@/lib/posts";
import { site } from "@/lib/site";
import { profileLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "소개",
  description: `${site.name}를 쓰는 ${site.author.name}을 소개합니다.`,
  alternates: { canonical: "/about" },
  // 채우지 않은 소개는 검색에 노출하지 않는다.
  robots: getAbout().isComplete ? undefined : { index: false },
};

export default async function AboutPage() {
  const { Content } = await render(getAbout().body, "content/about.mdx");
  return (
    <>
      <JsonLd data={profileLd} />
      <div className="page-head">
        <h1>{site.author.name}</h1>
      </div>
      <div className="prose">
        <Content components={mdxComponents} />
      </div>
    </>
  );
}
