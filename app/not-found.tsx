import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-head">
      <h1>페이지를 찾을 수 없습니다</h1>
      <p>
        주소가 바뀌었거나 없는 글입니다. <Link href="/">글 목록</Link>에서 찾아보세요.
      </p>
    </div>
  );
}
