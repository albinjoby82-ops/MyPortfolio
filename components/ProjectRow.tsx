import Link from "next/link";
import { chapterMeta } from "@/lib/chapters";
import type { Project } from "@/lib/projects";

const cubiBadgeIcons: Record<string, string> = {
  Claude: "/brands/claude.svg",
  Codex: "/brands/codex.svg",
  Stripe: "/brands/stripe.svg",
  "Bambu Studio": "/brands/bambu-studio.svg",
  Cloudflare: "/brands/cloudflare.svg",
  GitHub: "/brands/github.svg",
  "VS Code": "/brands/vs-code.svg",
  React: "/brands/react.svg",
  TypeScript: "/brands/typescript.svg",
  Firebase: "/brands/firebase.svg",
  WebAssembly: "/brands/webassembly.svg",
  Fusion: "/brands/fusion.svg",
  Obsidian: "/brands/obsidian.svg",
};

/** Real image when supplied, tinted placeholder until then. */
function Cover({ project, lead }: { project: Project; lead: boolean }) {
  const { media } = project;
  return (
    <div
      className={
        "relative flex items-center justify-center overflow-hidden rounded-[10px] text-[13px] font-bold text-[rgba(22,24,29,0.45)] " +
        (lead ? "aspect-[4/3]" : "aspect-[16/9]")
      }
      style={{ backgroundColor: project.tint }}
    >
      {project.slug === "cubi" && media.src ? (
        <div className="absolute inset-0 grid grid-cols-[64%_36%] grid-rows-[100%] bg-[#111525]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.src}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="flex flex-col justify-between bg-sun p-4 text-ink">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em]">
              Built end to end
            </span>
            <div>
              <span className="block font-display text-[34px] font-extrabold leading-[0.82] tracking-[-0.06em]">
                CUBI
              </span>
              <span className="mt-2 block text-[10px] font-bold uppercase leading-[1.35] tracking-[0.08em]">
                Browser<br />to Bambu<br />to product
              </span>
            </div>
          </div>
        </div>
      ) : media.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.type === "video" ? media.poster : media.src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: media.position }}
        />
      ) : media.type === "video" ? (
        "video ▶"
      ) : (
        "photo"
      )}
    </div>
  );
}

/**
 * One project card. The title's link is stretched over the whole card, and the
 * chapter chips sit above it, so a reader can open the project or go straight
 * to a chapter. `lead` is the wide version used for the first project.
 */
export default function ProjectRow({ project, lead = false }: { project: Project; lead?: boolean }) {
  const href = `/projects/${project.slug}`;
  const chapters = chapterMeta(project.chapters);

  return (
    <article
      className={
        "relative rounded-[16px] border-2 border-ink bg-card p-[18px] shadow-[var(--shadow-hard)] transition-[transform,box-shadow] duration-[120ms] ease-out hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[var(--shadow-hard-lifted)] " +
        (lead
          ? "grid grid-cols-1 items-center gap-7 md:col-span-2 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10"
          : "flex flex-col gap-5")
      }
    >
      <Cover project={project} lead={lead} />

      <div className={lead ? "lg:py-3 lg:pr-4" : "flex flex-1 flex-col"}>
        <div className="mb-2 flex flex-wrap items-center gap-x-[10px] gap-y-1">
          <span className="font-display text-[13px] font-bold text-rust">{project.no}</span>
          <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#6b675d]">
            {project.kind}
          </span>
          {project.status && (
            <span className="whitespace-nowrap rounded-full border border-rust/40 bg-rust/10 px-[9px] py-[2px] text-[10px] font-bold uppercase tracking-[0.08em] text-rust">
              {project.status}
            </span>
          )}
          <span className="font-display ml-auto text-[13px] font-bold text-ink">{project.year}</span>
        </div>

        <h3
          className={
            "font-display font-bold leading-none tracking-[-0.03em] " +
            (lead ? "text-[clamp(36px,4.6vw,60px)]" : "text-[clamp(28px,2.6vw,34px)]")
          }
        >
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[14px] after:content-['']">
            {project.title}
          </Link>
        </h3>

        <p
          className={
            "pretty mb-4 mt-3 max-w-[60ch] leading-[1.55] " + (lead ? "text-[17px]" : "text-[15.5px]")
          }
        >
          {project.blurb}
        </p>

        <ul className={"flex flex-wrap gap-2 " + (lead ? "" : "mt-auto")} aria-label="Skills and tools">
          {project.tags.map((t) =>
            project.slug === "cubi" && cubiBadgeIcons[t] ? (
              <li
                key={t}
                title={t}
                className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-hairline bg-chip-bg"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cubiBadgeIcons[t]} alt={t} className="h-[18px] w-[18px] object-contain" />
              </li>
            ) : (
              <li key={t} className="rounded-[6px] bg-chip-bg px-[10px] py-[4px] text-[13px] font-semibold text-sub-text">
                {t}
              </li>
            ),
          )}
        </ul>

        {lead && chapters.length > 0 && (
          <div className="relative z-10 mt-6 border-t-2 border-ink pt-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#6b675d]">
              Jump into a chapter
            </span>
            <ul className="mt-3 flex flex-wrap gap-2">
              {chapters.map((c) => (
                <li key={c.id}>
                  <Link
                    href={c.href ?? `${href}#${c.id}`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-3 py-[5px] text-[13px] font-bold text-ink transition-colors duration-[120ms] hover:bg-sun"
                  >
                    <span className="font-display text-rust">{c.no}</span>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!lead && chapters.length > 0 && (
          <p className="mt-4 border-t border-hairline pt-3 text-[13px] font-bold text-ink">
            {chapters.length} {chapters.some((c) => !c.href) ? "chapters" : "pages"}{" "}
            <span aria-hidden="true">→</span>
          </p>
        )}
      </div>
    </article>
  );
}
