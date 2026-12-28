import Link from "next/link";
import { tags, type Tag } from "@/content/tags";

export function TagList({ tags: items }: { tags: Tag[] }) {
  return (
    <ul className="tag-list" aria-label="태그">
      {items.map((tag) => (
        <li key={tag}>
          <Link href={`/tags/${tag}`}>{tags[tag]}</Link>
        </li>
      ))}
    </ul>
  );
}
