import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { calloutTypes } from "@/lib/mdx/rules";
import { CopyButton } from "./copy-button";

function Heading({ as: Tag, id, children }: { as: "h2" | "h3"; id?: string; children?: ReactNode }) {
  return (
    <Tag id={id}>
      {children}
      {id && (
        <a className="heading-anchor" href={`#${id}`} aria-label="이 부분으로 가는 링크">
          #
        </a>
      )}
    </Tag>
  );
}

type PreProps = ComponentProps<"pre"> & { "data-title"?: string; "data-language"?: string };

function CodeBlock({ "data-title": title, "data-language": language, ...props }: PreProps) {
  return (
    <figure className="code-block">
      <figcaption>
        <span>{title ?? language}</span>
        <CopyButton />
      </figcaption>
      <pre {...props} />
    </figure>
  );
}

function Columns({ children }: { children: ReactNode }) {
  return <div className="columns">{children}</div>;
}

function Column({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="column">
      {title && <p className="column-title">{title}</p>}
      {children}
    </div>
  );
}

function Figure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const { width, height } = imageSize(fs.readFileSync(path.join(process.cwd(), "public", src)));
  return (
    <figure className="figure">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 44rem) 100vw, 44rem"
        unoptimized={src.endsWith(".svg")}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const calloutLabels: Record<(typeof calloutTypes)[number], string> = {
  info: "참고",
  tip: "팁",
  warning: "주의",
};

function Callout({
  type,
  title,
  children,
}: {
  type: keyof typeof calloutLabels;
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="callout" data-type={type} role="note">
      <p className="callout-title">{title ?? calloutLabels[type]}</p>
      {children}
    </div>
  );
}

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  return <a href={href} {...props} />;
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="표">
      <table {...props} />
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  h2: (props) => <Heading as="h2" {...props} />,
  h3: (props) => <Heading as="h3" {...props} />,
  pre: CodeBlock,
  a: Anchor,
  table: Table,
  Columns,
  Column,
  Figure,
  Callout,
};
