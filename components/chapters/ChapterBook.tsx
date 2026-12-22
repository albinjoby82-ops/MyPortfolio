"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import ChapterBar from "./ChapterBar";
import ChapterLink from "./ChapterLink";
import type { ChapterMeta } from "@/lib/chapters";

/**
 * A long project told in chapters, one after another down a single page.
 *
 * Nothing is hidden: the reader can simply scroll the whole story. The bar that
 * sticks to the top shows which chapter they are in and jumps between them, and
 * each chapter has its own URL (#sponsorship).
 *
 * `children` are the chapter bodies, in the same order as the chapters that
 * live on this page. Chapters with an `href` live elsewhere; they get a card at
 * the end that says where the story continues.
 */
export default function ChapterBook({
  title,
  chapters,
  children,
}: {
  title: string;
  chapters: ChapterMeta[];
  children: ReactNode;
}) {
  const onPage = chapters.filter((c) => !c.href);
  const elsewhere = chapters.filter((c) => c.href);
  const bodies = Children.toArray(children);
  const [active, setActive] = useState(onPage[0].id);
  const stageRef = useRef<HTMLDivElement>(null);

  // The current chapter is the last one whose top has passed under the bar.
  useEffect(() => {
    const sections = [...(stageRef.current?.querySelectorAll<HTMLElement>("[data-chapter]") ?? [])];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const current = sections.findLast((s) => s.getBoundingClientRect().top <= line) ?? sections[0];
      if (current) setActive(current.id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Links shared before chapters had names: #ch3 is the third chapter.
  useEffect(() => {
    const nth = /^#ch(\d+)$/.exec(window.location.hash);
    const id = nth && onPage[Number(nth[1]) - 1]?.id;
    if (!id) return;
    history.replaceState(history.state, "", `#${id}`);
    document.getElementById(id)?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <ChapterBar label={title} chapters={chapters} active={active} />
      <div ref={stageRef} className="chStage">
        {onPage.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            data-chapter
            aria-label={`Chapter ${c.no}: ${c.label}`}
            className="chPanel gutter"
            style={{ backgroundColor: c.bg }}
          >
            {bodies[i]}
          </section>
        ))}
      </div>
      {elsewhere.map((c) => (
        <div key={c.id} className="chNext gutter">
          <ChapterLink chapter={c} className="chNextCard" style={{ background: c.bg }}>
            <span>The story continues</span>
            <b>{c.label} {c.external ? "↗" : "→"}</b>
            <small>{c.summary}</small>
          </ChapterLink>
        </div>
      ))}
    </div>
  );
}
