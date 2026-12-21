"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import ChapterBar from "./ChapterBar";
import ChapterFoot from "./ChapterFoot";
import type { ChapterMeta } from "@/lib/chapters";

/**
 * A long project told one chapter at a time.
 *
 * - Every chapter is in the HTML, so search engines and Ctrl+F reach all of it.
 * - Each chapter has its own URL (#sponsorship), so it can be linked to and the
 *   browser's Back button steps back through chapters.
 * - Any link on the page to a chapter's #id opens that chapter, wherever the
 *   link is. A link to an element inside a chapter opens the chapter first.
 *
 * `children` are the chapter bodies, in the same order as the chapters that
 * live on this page (chapters with an `href` are links elsewhere).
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
  const bodies = Children.toArray(children);
  const [active, setActive] = useState(onPage[0].id);

  const activeRef = useRef(active);
  const bookRef = useRef<HTMLDivElement>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  /** Which chapter a #hash belongs to, and the element inside it if any. */
  const resolve = useCallback(
    (hash: string): { id: string; target?: HTMLElement } | null => {
      const key = decodeURIComponent(hash.replace(/^#/, ""));
      if (!key) return null;
      if (onPage.some((c) => c.id === key)) return { id: key };
      // Old links: #ch3 is the third chapter.
      const nth = /^ch(\d+)$/.exec(key);
      if (nth && onPage[Number(nth[1]) - 1]) return { id: onPage[Number(nth[1]) - 1].id };
      const target = document.getElementById(key);
      const id = target?.closest<HTMLElement>("[data-chapter]")?.dataset.chapter;
      return target && id ? { id, target } : null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const turnPage = useCallback((from: string, to: string) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = onPage.findIndex((c) => c.id === from);
    const b = onPage.findIndex((c) => c.id === to);
    const forward = b > a;
    const leaf = leafRef.current;
    if (!leaf?.animate) return;
    leaf.style.background = onPage[forward ? a : b].bg;
    leaf.animate(
      forward
        ? [
            { transform: "rotateY(0deg)", opacity: 1 },
            { transform: "rotateY(-95deg)", opacity: 1, boxShadow: "-30px 0 60px rgba(0,0,0,.25)" },
          ]
        : [
            { transform: "rotateY(-95deg)", opacity: 1 },
            { transform: "rotateY(0deg)", opacity: 1, offset: 0.9 },
            { transform: "rotateY(0deg)", opacity: 0 },
          ],
      { duration: 560, easing: "cubic-bezier(.45,.05,.25,1)" },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = useCallback(
    (to: { id: string; target?: HTMLElement }, { focus = false } = {}) => {
      const from = activeRef.current;
      const changed = from !== to.id;
      if (changed) {
        bookRef.current
          ?.querySelectorAll<HTMLVideoElement>(`[data-chapter="${from}"] video`)
          .forEach((v) => v.pause());
        activeRef.current = to.id;
        setActive(to.id);
      }
      // Once the new chapter has been laid out, bring its start into view.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const book = bookRef.current;
          if (!book) return;
          if (to.target) {
            to.target.scrollIntoView();
          } else {
            const nav = document.querySelector<HTMLElement>("[data-site-nav]")?.offsetHeight ?? 0;
            window.scrollTo({ top: book.getBoundingClientRect().top + window.scrollY - nav + 2 });
          }
          if (changed) turnPage(from, to.id);
          if (focus) {
            book
              .querySelector<HTMLElement>(`[data-chapter="${to.id}"] h2`)
              ?.focus({ preventScroll: true });
          }
        }),
      );
    },
    [turnPage],
  );

  useEffect(() => {
    const read = () => {
      if (!window.location.hash) {
        activeRef.current = onPage[0].id;
        setActive(onPage[0].id);
        return;
      }
      const to = resolve(window.location.hash);
      if (to) open(to);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !a.hash || a.target === "_blank") return;
      if (a.origin !== location.origin) return;
      if (a.pathname.replace(/\/$/, "") !== location.pathname.replace(/\/$/, "")) return;
      const to = resolve(a.hash);
      if (!to) return;
      e.preventDefault();
      if (a.hash !== location.hash) history.pushState(null, "", a.hash);
      open(to, { focus: true });
    };

    if (window.location.hash) read();
    window.addEventListener("hashchange", read);
    // Capture, so this runs before Next's own link handling.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", read);
      document.removeEventListener("click", onClick, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, resolve]);

  // Let the browser's find-in-page open closed chapters (hidden="until-found").
  useEffect(() => {
    const panels = stageRef.current?.querySelectorAll<HTMLElement>("[data-chapter]") ?? [];
    panels.forEach((p) => {
      if (p.dataset.chapter !== active) p.setAttribute("hidden", "until-found");
    });
    const onFound = (e: Event) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-chapter]")?.dataset.chapter;
      if (!id) return;
      activeRef.current = id;
      setActive(id);
      history.replaceState(null, "", `#${id}`);
    };
    const stage = stageRef.current;
    stage?.addEventListener("beforematch", onFound);
    return () => stage?.removeEventListener("beforematch", onFound);
  }, [active]);

  return (
    <div ref={bookRef}>
      <ChapterBar label={title} chapters={chapters} active={active} />
      <div ref={stageRef} className="chStage">
        <div ref={leafRef} className="chLeaf" aria-hidden="true" />
        {onPage.map((c, i) => (
          <section
            key={c.id}
            data-chapter={c.id}
            aria-label={`Chapter ${c.no}: ${c.label}`}
            hidden={c.id !== active}
          >
            <div className="chPanel gutter" style={{ backgroundColor: c.bg }}>
              {bodies[i]}
            </div>
          </section>
        ))}
      </div>
      <ChapterFoot chapters={chapters} active={active} />
    </div>
  );
}
