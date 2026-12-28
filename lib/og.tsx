import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "./site";

export const ogSize = { width: 1200, height: 630 };

const font = (weight: "Bold" | "Medium") =>
  readFile(
    path.join(process.cwd(), `node_modules/pretendard/dist/public/static/Pretendard-${weight}.otf`),
  );

/** 링크를 공유할 때 보이는 카드 이미지. 빌드할 때 만들어진다. */
export async function ogImage({ title, label = "" }: { title: string; label?: string }) {
  const [bold, medium] = await Promise.all([font("Bold"), font("Medium")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#14181b",
          color: "#f2f4f5",
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, fontWeight: 500, color: "#7cc7f2" }}>{label}</div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 36 ? 60 : 72,
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: "-0.02em",
            wordBreak: "keep-all",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 32, fontWeight: 500, color: "#a3adb3" }}>
          {title === site.name ? "" : site.name}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Pretendard", data: bold, weight: 700 },
        { name: "Pretendard", data: medium, weight: 500 },
      ],
    },
  );
}
