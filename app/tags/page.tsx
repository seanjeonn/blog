import type { Metadata } from "next";
import Link from "next/link";
import { getUsedTags } from "@/lib/posts";
import { alternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "태그",
  alternates: alternates("/tags"),
};

export default function TagsPage() {
  const used = getUsedTags();
  return (
    <>
      <div className="page-head">
        <h1>태그</h1>
      </div>
      {used.length === 0 ? (
        <p className="empty">아직 올린 글이 없습니다.</p>
      ) : (
        <ul className="tag-index">
          {used.map(({ tag, label, count }) => (
            <li key={tag}>
              <Link href={`/tags/${tag}`}>{label}</Link>
              <span>{count}개</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
