import { tags } from "@/content/tags";
import type { Post } from "./posts";
import { absoluteUrl, site } from "./site";

const personLd = {
  "@type": "Person",
  name: site.author.name,
  url: site.author.github,
};

export const websiteLd = {
  "@type": "WebSite",
  name: site.name,
  description: site.description,
  url: absoluteUrl("/"),
  inLanguage: site.language,
};

export function postLd(post: Post) {
  const url = absoluteUrl(`/posts/${post.slug}`);
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: site.language,
    keywords: post.tags.map((tag) => tags[tag]),
    image: `${url}/opengraph-image`,
    mainEntityOfPage: url,
    author: personLd,
  };
}
