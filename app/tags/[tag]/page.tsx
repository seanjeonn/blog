import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostList } from "@/components/post-list";
import { isTag, tags } from "@/content/tags";
import { getPosts, getUsedTags } from "@/lib/posts";
import { alternates } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getUsedTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({ params }: PageProps<"/tags/[tag]">): Promise<Metadata> {
  const { tag } = await params;
  if (!isTag(tag)) return {};
  return {
    title: tags[tag],
    description: `${tags[tag]}에 관한 글 모음입니다.`,
    alternates: alternates(`/tags/${tag}`),
  };
}

export default async function TagPage({ params }: PageProps<"/tags/[tag]">) {
  const { tag } = await params;
  if (!isTag(tag)) notFound();
  return (
    <>
      <div className="page-head">
        <h1>{tags[tag]}</h1>
      </div>
      <PostList posts={getPosts().filter((post) => post.tags.includes(tag))} />
    </>
  );
}
