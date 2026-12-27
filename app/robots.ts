import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** 일반 검색과 AI 검색 크롤러를 모두 허용한다. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absoluteUrl("/sitemap.xml") };
}
