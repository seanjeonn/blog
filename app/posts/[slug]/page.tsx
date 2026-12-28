import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { mdxComponents } from "@/components/mdx";
import { PostDate } from "@/components/post-date";
import { tags } from "@/content/tags";
import { postTypes } from "@/lib/frontmatter";
import { getPost, getPosts, render } from "@/lib/posts";
import { alternates, site } from "@/lib/site";
import { postLd } from "@/lib/structured-data";

// 빌드할 때 만든 글 말고는 모두 404로 둔다.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: alternates(url),
    robots: post.draft ? { index: false } : undefined,
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      siteName: site.name,
      locale: site.locale,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [site.author.github],
      tags: post.tags.map((tag) => tags[tag]),
    },
  };
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const posts = getPosts();
  const { slug } = await params;
  const position = posts.findIndex((item) => item.slug === slug);
  if (position === -1) notFound();
  const post = posts[position];
  const { Content, toc } = await render(post.body, `content/posts/${slug}.mdx`);
  const newer = posts[position - 1];
  const older = posts[position + 1];

  return (
    <article className="post">
      <JsonLd data={postLd(post)} />
      <header className="post-head">
        <p className="post-meta">
          <span>{postTypes[post.type]}</span>
          {post.draft && <span className="draft">초안</span>}
        </p>
        <h1>{post.title}</h1>
        <p className="post-meta">
          <a href={site.author.github} rel="author">
            {site.author.name}
          </a>
          <PostDate date={post.date} />
          {post.updated && (
            <span>
              <PostDate date={post.updated} /> 수정
            </span>
          )}
        </p>
      </header>

      <section className="summary" aria-labelledby="summary-title">
        <h2 id="summary-title">요약</h2>
        <ul>
          {post.summary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      {toc.length > 1 && (
        <nav className="toc" aria-labelledby="toc-title">
          <div>
            <p id="toc-title">목차</p>
            <ol>
              {toc.map((item) => (
                <li key={item.id} data-depth={item.depth}>
                  <a href={`#${item.id}`}>{item.text}</a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}

      <div className="prose">
        <Content components={mdxComponents} />
      </div>

      <footer className="post-foot">
        <ul className="tag-list" aria-label="태그">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link href={`/tags/${tag}`}>{tags[tag]}</Link>
            </li>
          ))}
        </ul>
        {(newer || older) && (
          <nav className="post-nav" aria-label="이전 글과 다음 글">
            {older && (
              <Link href={`/posts/${older.slug}`} rel="prev">
                <span>이전 글</span>
                {older.title}
              </Link>
            )}
            {newer && (
              <Link href={`/posts/${newer.slug}`} rel="next" className="next">
                <span>다음 글</span>
                {newer.title}
              </Link>
            )}
          </nav>
        )}
      </footer>
    </article>
  );
}
