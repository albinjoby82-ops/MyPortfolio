/** A chapter as authored in a project's frontmatter. */
export type Chapter = {
  /** URL fragment: /projects/<slug>#<id>. */
  id: string;
  /** Short tab label. */
  label: string;
  /** One line for the "In this project" list. */
  summary: string;
  /** When it happened, in the page's own words: "April 2026". */
  when?: string;
  /** Chapter headline. Only needed when the chapter has no custom component. */
  title?: string;
  /** Page colour, also the tab colour. */
  bg?: string;
  /** Optional sub-heading in the contents list. */
  group?: string;
  /** `##` headings from the MDX body to show in this chapter, in order. */
  sections?: string[];
  /** Makes this entry a link to another page instead of a chapter. */
  href?: string;
};

/** A chapter ready to render. */
export type ChapterMeta = {
  id: string;
  /** "01".."99", or an arrow for links to other pages. */
  no: string;
  label: string;
  summary: string;
  when?: string;
  bg: string;
  group?: string;
  href?: string;
  external?: boolean;
};

export type BodySection = { heading: string | null; body: string };

const PAPERS = ["#fbf8f1", "#f1ede2"];

export function chapterMeta(chapters: Chapter[]): ChapterMeta[] {
  // Links only drop their number when they sit beside real chapters;
  // a family made entirely of pages (MakerLabs) is numbered throughout.
  const mixed = chapters.some((c) => !c.href);
  return chapters.map((c, i) => ({
    id: c.id,
    no: c.href && mixed ? "→" : String(i + 1).padStart(2, "0"),
    label: c.label,
    summary: c.summary,
    when: c.when,
    bg: c.bg ?? PAPERS[i % 2],
    group: c.group,
    href: c.href,
    external: c.href?.startsWith("http"),
  }));
}

/** Splits an MDX body at its `##` headings. */
export function splitBody(body: string): BodySection[] {
  return body
    .split(/^(?=## )/m)
    .map((part) => {
      const m = /^## (.+)\n?/.exec(part);
      return m
        ? { heading: m[1].trim(), body: part.slice(m[0].length).trim() }
        : { heading: null, body: part.trim() };
    })
    .filter((s) => s.heading || s.body);
}

/**
 * Hands each chapter its body sections. Fails the build on a heading that
 * doesn't exist, or one no chapter shows, so writing can't silently vanish.
 */
export function assignSections(
  slug: string,
  chapters: Chapter[],
  body: string,
): Record<string, BodySection[]> {
  const all = splitBody(body);
  const used = new Set<string>();
  const out: Record<string, BodySection[]> = {};
  for (const c of chapters) {
    out[c.id] = (c.sections ?? []).map((h) => {
      const s = all.find((x) => x.heading === h);
      if (!s) throw new Error(`${slug}: chapter "${c.id}" wants a "## ${h}" section that isn't in the MDX.`);
      used.add(h);
      return s;
    });
  }
  if (used.size === 0) return out; // the body isn't used by this project's chapters
  const intro = all.find((s) => s.heading === null);
  if (intro) out[chapters[0].id].unshift(intro);
  const missed = all.filter((s) => s.heading && !used.has(s.heading));
  if (missed.length) {
    throw new Error(`${slug}: no chapter shows ${missed.map((s) => `"${s.heading}"`).join(", ")}.`);
  }
  return out;
}
