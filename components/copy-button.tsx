"use client";

import { useRef, useState } from "react";

export function CopyButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy(button: HTMLButtonElement) {
    const code = button.closest("figure")?.querySelector("code")?.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // 권한이 없으면 버튼 문구를 그대로 둔다.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button type="button" onClick={(event) => copy(event.currentTarget)}>
      <span aria-live="polite">{copied ? "복사됨" : "복사"}</span>
    </button>
  );
}
