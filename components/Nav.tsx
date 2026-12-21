"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

export type NavProject = { slug: string; no: string; title: string; kind: string; tint: string };

/**
 * Sticky on every page. One button opens the full list of projects, so any
 * project is two clicks from anywhere; contact and the résumé are always one.
 * Below 900px the same menu also holds the outbound links.
 */
export default function Nav({ projects }: { projects: NavProject[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);
  const inProjects = pathname === "/" || pathname.startsWith("/projects");
  const outline =
    "rounded-[10px] border-2 border-ink px-4 py-[7px] font-bold text-ink transition-colors duration-[120ms] hover:bg-ink hover:text-paper";

  return (
    <nav
      ref={ref}
      data-site-nav
      aria-label="Main"
      className="sticky top-0 z-[60] flex h-[var(--nav-h)] items-center justify-between gap-4 border-b-2 border-ink bg-paper gutter"
    >
      <Link
        href="/"
        onClick={close}
        className="font-display text-[21px] font-extrabold tracking-[-0.02em] text-ink"
      >
        {site.wordmark}
      </Link>

      <div className="flex items-center gap-3 text-[15px] font-semibold text-sub-text lg:gap-6">
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
          className="flex cursor-pointer items-center gap-[7px] py-2 text-ink"
        >
          <span className={inProjects ? "border-b-2 border-rust pb-[2px]" : "pb-[2px]"}>
            Projects
          </span>
          <span aria-hidden="true" className={"text-[10px] transition-transform duration-[120ms] " + (open ? "rotate-180" : "")}>
            ▼
          </span>
        </button>

        <a href="#contact" className="hidden transition-colors duration-[120ms] hover:text-ink lg:block">
          Contact
        </a>

        <a
          href={site.forgeire.href}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden flex-col items-center leading-tight transition-colors duration-[120ms] hover:text-ink lg:flex"
        >
          {site.forgeire.label}
          <span className="whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.1em] text-rust">
            {site.forgeire.note}
          </span>
        </a>

        <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer" className={outline + " hidden lg:block"}>
          {site.linkedin.label}
        </a>

        <a href={site.resume.href} className={outline + " bg-sun"}>
          {site.resume.label}
        </a>
      </div>

      <div id="site-menu" hidden={!open} className="navMenu">
        <ul>
          {projects.map((p) => {
            const here = pathname.startsWith(`/projects/${p.slug}`);
            return (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  onClick={close}
                  aria-current={here ? "page" : undefined}
                  className="navMenuItem"
                >
                  <span className="navMenuNo" style={{ backgroundColor: p.tint }}>{p.no}</span>
                  <span>
                    <b>{p.title}</b>
                    <small>{here ? "You are here" : p.kind}</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="navMenuFoot">
          <Link href="/#projects" onClick={close}>See all projects →</Link>
          <a href="#contact" onClick={close} className="lg:hidden">Contact</a>
          <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer" className="lg:hidden">{site.linkedin.label}</a>
          <a href={site.forgeire.href} target="_blank" rel="noopener noreferrer" className="lg:hidden">
            {site.forgeire.label} <small>{site.forgeire.note}</small>
          </a>
        </div>
      </div>
    </nav>
  );
}
