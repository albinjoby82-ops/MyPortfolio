import ChapterLink from "./ChapterLink";
import type { ChapterMeta } from "@/lib/chapters";

/**
 * "In this project": every chapter with a one-line summary, beside the hero.
 * A reader with thirty seconds gets the whole story from this list alone.
 */
export default function ChapterContents({
  chapters,
  header = "In this project",
  active,
}: {
  chapters: ChapterMeta[];
  header?: string;
  active?: string;
}) {
  return (
    <nav className="chContents" aria-label={header}>
      <div className="panel-header bg-ink px-4 py-[10px] text-paper">{header}</div>
      <ol>
        {chapters
          .filter((c) => c.id !== active)
          .map((c, i, all) => (
            <li key={c.id}>
              {c.group && c.group !== all[i - 1]?.group && (
                <span className="chContentsGroup">{c.group}</span>
              )}
              <ChapterLink chapter={c}>
                <span className="chContentsNo">{c.no}</span>
                <span>
                  {c.when && <em>{c.when}</em>}
                  <b>{c.label}</b>
                  <small>{c.summary}</small>
                </span>
                <span aria-hidden="true" className="chContentsArrow">
                  {c.external ? "↗" : c.href ? "→" : "↓"}
                </span>
              </ChapterLink>
            </li>
          ))}
      </ol>
    </nav>
  );
}
