import type { MetadataRoute } from "next";
import { getAbout, getPosts, getUsedTags } from "@/lib/posts";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts().filter((post) => !post.draft);
  return [
    { url: absoluteUrl("/") },
    ...(getAbout().isComplete ? [{ url: absoluteUrl("/about") }] : []),
    ...posts.map((post) => ({
      url: absoluteUrl(`/posts/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
    ...getUsedTags().map(({ tag }) => ({ url: absoluteUrl(`/tags/${tag}`) })),
  ];
}
