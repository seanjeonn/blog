import { notFound } from "next/navigation";
import { postTypes } from "@/lib/frontmatter";
import { ogImage, ogSize } from "@/lib/og";
import { getPost, getPosts } from "@/lib/posts";

export const dynamicParams = false;
export const alt = "글 제목이 적힌 공유 이미지";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return ogImage({ title: post.title, label: postTypes[post.type] });
}
