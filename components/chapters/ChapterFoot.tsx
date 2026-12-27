import ChapterLink from "./ChapterLink";
import type { ChapterMeta } from "@/lib/chapters";

function Step({ chapter, dir, noun }: { chapter: ChapterMeta; dir: "prev" | "next"; noun: string }) {
  return (
    <ChapterLink
      chapter={chapter}
      className={`chFootBtn ${dir === "next" ? "chFootNext" : ""}`}
    >
      <span>{dir === "next" ? `Next ${noun} →` : `← Previous ${noun}`}</span>
      <b>{chapter.label}</b>
    </ChapterLink>
  );
}

/** Previous / next buttons at the end of every chapter. */
export default function ChapterFoot({
  chapters,
  active,
  noun = "chapter",
}: {
  chapters: ChapterMeta[];
  active: string;
  noun?: string;
}) {
  const i = chapters.findIndex((c) => c.id === active);
  const prev = chapters[i - 1];
  const next = chapters[i + 1];
  return (
    <div className="chFoot gutter">
      {prev && <Step chapter={prev} dir="prev" noun={noun} />}
      {next && <Step chapter={next} dir="next" noun={next.href && !chapters[i].href ? "page" : noun} />}
    </div>
  );
}
