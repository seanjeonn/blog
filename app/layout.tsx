import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";
import { themeScript } from "@/lib/theme-script";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "katex/dist/katex.min.css";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.author.name, url: site.author.github }],
  openGraph: { siteName: site.name, locale: site.locale, type: "website" },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={site.language} className={mono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#content">
          본문으로 건너뛰기
        </a>
        <SiteHeader>
          <Link href="/" className="site-name">
            {site.name}
          </Link>
          <nav aria-label="주요 메뉴">
            <Link href="/tags">태그</Link>
            <ThemeToggle />
          </nav>
        </SiteHeader>
        <main id="content">{children}</main>
        <footer className="site-footer">
          <span>© {site.author.name}</span>
          <a href={site.author.github}>GitHub</a>
          <a href="/rss.xml">RSS</a>
        </footer>
      </body>
    </html>
  );
}
