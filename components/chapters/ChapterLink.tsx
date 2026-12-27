import Link from "next/link";
import type { ComponentProps } from "react";
import type { ChapterMeta } from "@/lib/chapters";

/** A link to a chapter: on this page, on another page, or on another site. */
export default function ChapterLink({
  chapter,
  ...props
}: { chapter: ChapterMeta } & Omit<ComponentProps<"a">, "href" | "ref">) {
  if (!chapter.href) return <a href={`#${chapter.id}`} {...props} />;
  if (chapter.external) {
    return <a href={chapter.href} target="_blank" rel="noopener noreferrer" {...props} />;
  }
  return <Link href={chapter.href} {...props} />;
}
