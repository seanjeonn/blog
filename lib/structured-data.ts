import { tags } from "@/content/tags";
import type { Post } from "./posts";
import { absoluteUrl, site } from "./site";

const personId = absoluteUrl("/about#person");

export const personLd = {
  "@type": "Person",
  "@id": personId,
  name: site.author.name,
  url: absoluteUrl("/about"),
  sameAs: [site.author.github],
};

export const websiteLd = {
  "@type": "WebSite",
  name: site.name,
  description: site.description,
  url: absoluteUrl("/"),
  inLanguage: site.language,
};

export const profileLd = { "@type": "ProfilePage", mainEntity: personLd };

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
