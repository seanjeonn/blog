import Link from "next/link";
import type { Post } from "@/lib/posts";
import { PostDate } from "./post-date";
import { TagList } from "./tag-list";

export function PostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return <p className="empty">아직 올린 글이 없습니다.</p>;

  return (
    <ol className="post-list">
      {posts.map((post) => (
        <li key={post.slug}>
          <article>
            <div className="post-meta">
              <PostDate date={post.date} />
              {post.draft && <span className="draft">초안</span>}
              <TagList tags={post.tags} />
            </div>
            <h2>
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.description}</p>
          </article>
        </li>
      ))}
    </ol>
  );
}
