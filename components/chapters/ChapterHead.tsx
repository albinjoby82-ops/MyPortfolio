import type { ReactNode } from "react";
import type { ChapterMeta } from "@/lib/chapters";

/** The opening of every chapter: kicker, headline, big numeral, intro copy. */
export default function ChapterHead({
  chapter,
  title,
  status,
  children,
}: {
  chapter: ChapterMeta;
  title: string;
  status?: string;
  children?: ReactNode;
}) {
  return (
    <header className="chHead">
      <div className="chHeadTop">
        <div>
          <span className="chKicker">
            Chapter {chapter.no} · {chapter.label}
          </span>
          {chapter.when && <span className="chWhen">{chapter.when}</span>}
          {status && <span className="chStatus">{status}</span>}
          <h2>{title}</h2>
        </div>
        <span className="chNumeral" aria-hidden="true">
          {chapter.no}
        </span>
      </div>
      {children && <div className="chCopy">{children}</div>}
    </header>
  );
}
