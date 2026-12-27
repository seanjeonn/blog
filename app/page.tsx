import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PostList } from "@/components/post-list";
import { getPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { websiteLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={websiteLd} />
      <h1 className="sr-only">{site.name}</h1>
      <PostList posts={getPosts()} />
    </>
  );
}
