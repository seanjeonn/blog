"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** 이보다 적게 움직이면 방향이 바뀐 것으로 보지 않는다. 손떨림에 깜빡이지 않게 한다. */
const MIN_MOVE = 8;

/** 아래로 내리면 숨고 위로 올리면 나타나는 상단 바. */
export function SiteHeader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;

    function onScroll() {
      // iOS에서 화면 끝을 넘겨 튕기는 구간은 스크롤로 세지 않는다.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, max));
      const atTop = y <= (ref.current?.offsetHeight ?? 0);
      if (!atTop && Math.abs(y - last) < MIN_MOVE) return;
      setHidden(!atTop && y > last);
      last = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={ref} className="site-header" data-hidden={hidden}>
      <div>{children}</div>
    </header>
  );
}
