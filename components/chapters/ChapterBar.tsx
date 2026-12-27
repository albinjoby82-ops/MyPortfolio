"use client";

import { useEffect, useRef } from "react";
import ChapterLink from "./ChapterLink";
import type { ChapterMeta } from "@/lib/chapters";
import "./chapters.css";

/**
 * The folder-tab bar that sticks under the site nav. It is the one piece of
 * in-project navigation on the site: chapters on a page (GaelForce, Cubi…)
 * and pages in a family (MakerLabs) both use it.
 */
export default function ChapterBar({
  label,
  chapters,
  active,
}: {
  label: string;
  chapters: ChapterMeta[];
  active: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  // On narrow screens the tabs scroll sideways, so keep the open one in view.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>("[data-active='true']");
    if (!list || !tab) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2 });
  }, [active]);

  return (
    <nav className="chBar" aria-label={`${label} chapters`}>
      <span className="chBarLabel">{label}</span>
      <div ref={listRef} className="chTabs">
        {chapters.map((c) => {
          const on = c.id === active;
          return (
            <ChapterLink
              key={c.id}
              chapter={c}
              className="chTab"
              data-active={on}
              aria-current={on ? (c.href ? "page" : "true") : undefined}
              style={{ background: c.bg }}
            >
              <span className="chTabNo">{c.no}</span>
              {c.label}
              {c.external && <span aria-hidden="true">↗</span>}
            </ChapterLink>
          );
        })}
      </div>
    </nav>
  );
}
