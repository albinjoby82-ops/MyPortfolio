import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Panel from "@/components/Panel";
import Prose from "@/components/Prose";
import ProjectPager from "@/components/ProjectPager";
import ChapterBar from "@/components/chapters/ChapterBar";
import ChapterBook from "@/components/chapters/ChapterBook";
import ChapterContents from "@/components/chapters/ChapterContents";
import ChapterFoot from "@/components/chapters/ChapterFoot";
import ChapterHead from "@/components/chapters/ChapterHead";
import ProseSections from "@/components/chapters/ProseSections";
import HeroFlipbook from "@/components/HeroFlipbook";
import ProjectMedia from "@/components/ProjectMedia";
import SocialPost from "@/components/SocialPost";
import CubiPortal from "@/components/CubiPortal";
import CubiLogoLab from "@/components/CubiLogoLab";
import CubiColourLab from "@/components/CubiColourLab";
import CubiWorkflow from "@/components/CubiWorkflow";
import { GaelForceIdea, GaelForceSponsorship } from "@/components/GaelForceStory";
import GaelForceCommunity from "@/components/GaelForceCommunity";
import GaelForcePrototyping from "@/components/GaelForcePrototyping";
import { GaelForceField, GaelForceRecruiting } from "@/components/GaelForceRecruiting";
import {
  OdomBrainLink,
  OdomBreadboard,
  OdomDrivetrain,
  OdomPcbV1,
  OdomPcbV2,
} from "@/components/GaelForceOdomPod";
import SnowflakePcb from "@/components/SnowflakePcb";
import RobotArmTesting from "@/components/RobotArmTesting";
import {
  AiCad,
  AiLessons,
  AiShortVersion,
  AiSkills,
  AiStudySites,
  AiTests,
} from "@/components/AiExperiments";
import {
  MicromouseFive,
  MicromouseFour,
  MicromouseOne,
  MicromouseThree,
  MicromouseTwo,
} from "@/components/MicromouseChapters";
import { assignSections, chapterMeta, splitBody, type ChapterMeta } from "@/lib/chapters";
import { getGallery, getVideos, type GalleryImage } from "@/lib/gallery";
import { getProject, getProjects, type Project } from "@/lib/projects";
import { site } from "@/content/site";

/**
 * Custom chapter bodies, by project slug and chapter id. The ids, labels and
 * order live in each project's frontmatter. A chapter with no entry here is
 * drawn from its `title` and `sections` in the MDX alone.
 */
const CHAPTERS: Record<string, Partial<Record<string, (c: ChapterMeta) => ReactNode>>> = {
  "gaelforce-ucd": {
    idea: (c) => <GaelForceIdea chapter={c} />,
    sponsorship: (c) => <GaelForceSponsorship chapter={c} />,
    "going-public": (c) => <GaelForceCommunity chapter={c} />,
    prototyping: (c) => <GaelForcePrototyping chapter={c} />,
    recruiting: (c) => <GaelForceRecruiting chapter={c} />,
    field: (c) => <GaelForceField chapter={c} />,
  },
  "pcb-embedded-builds": {
    breadboard: (c) => <OdomBreadboard chapter={c} />,
    "pcb-v1": (c) => <OdomPcbV1 chapter={c} />,
    "pcb-v2": (c) => <OdomPcbV2 chapter={c} />,
    "brain-link": (c) => <OdomBrainLink chapter={c} />,
    drivetrain: (c) => <OdomDrivetrain chapter={c} />,
    snowflake: (c) => <SnowflakePcb chapter={c} />,
  },
  "serial-bus-robot-arm": {
    testing: (c) => <RobotArmTesting chapter={c} />,
  },
  "dublin-micromouse-open": {
    idea: (c) => <MicromouseOne chapter={c} />,
    prep: (c) => <MicromouseTwo chapter={c} />,
    "the-day": (c) => <MicromouseThree chapter={c} />,
    aftermath: (c) => <MicromouseFour chapter={c} />,
    credits: (c) => <MicromouseFive chapter={c} />,
  },
  cubi: {
    "how-it-works": (c) => <CubiPortal chapter={c} />,
    "logo-converter": (c) => <CubiLogoLab chapter={c} />,
    product: (c) => <CubiColourLab chapter={c} />,
    "order-to-print": (c) => <CubiWorkflow chapter={c} />,
  },
  "ai-experiments": {
    "short-version": (c) => <AiShortVersion chapter={c} />,
    "each-test": (c) => <AiTests chapter={c} />,
    "study-sites": (c) => <AiStudySites chapter={c} />,
    skills: (c) => <AiSkills chapter={c} />,
    cad: (c) => <AiCad chapter={c} />,
    lessons: (c) => <AiLessons chapter={c} />,
  },
};

// Social posts shown at the top of an event page, under the intro.
const TOP_POSTS: Record<string, { network: "instagram" | "linkedin"; url: string }[]> = {
  "robo-expo": [
    { network: "instagram", url: "https://www.instagram.com/reel/DXM2VrEjPCj/" },
    { network: "instagram", url: "https://www.instagram.com/p/DXUlCELjBl-/" },
    { network: "instagram", url: "https://www.instagram.com/p/DXXOJ9-DFSW/" },
  ],
  "patch-makerthon": [
    { network: "instagram", url: "https://www.instagram.com/p/DVikE8DDIZl/" },
    {
      network: "linkedin",
      url: "https://www.linkedin.com/posts/ucdelecsoc_its-a-wrap-elecsocs-first-makerthon-activity-7433104397410304000-pTO5",
    },
  ],
};

const ROBO_EXPO_ALTS = [
  "The four presenters with their arms round each other behind the sand art machine and a small robot",
  "Two presenters leaning over a small robot, one pointing at it and laughing",
  "Someone playing a game on a laptop with a hand-built controller wired to an Arduino",
  "A close-up of a hand holding a custom controller board with two thumb joysticks",
];

const SIDE_FLIPBOOK = ["cars-go-burr", "robo-expo", "patch-makerthon"];

const PATCH_MAKERTHON_ALTS = [
  "The room mid-sprint, with teams spread across the tables",
  "A wide view of the room with teams working at every table",
  "A round table set out with a kit at every seat",
  "Three people holding up a Makerthon poster",
];

const CARS_GO_BURR_ALTS = [
  "A crowd gathered round the race table as the cars go head to head",
  "Someone talking through the setup at the whiteboard, laptop in hand",
  "Two decorated cars on a lab bench",
  "A blue car with red lights driving across the carpet",
  "A car on the race track, seen from the side",
];

/** The project's main photo, video or cover, under its title. */
function Hero({ project, gallery }: { project: Project; gallery: GalleryImage[] }) {
  const { media } = project;
  if (!media.src) return null;
  const alt = media.caption ?? project.title;

  return (
    <div className="mt-8">
      {project.slug === "cubi" ? (
          <div className="grid overflow-hidden rounded-[16px] border-2 border-ink bg-[#111525] shadow-[var(--shadow-hard)] md:grid-cols-[46%_54%]">
            <div className="relative min-h-[360px] overflow-hidden md:min-h-[500px]">
              <img
                src={project.media.src}
                alt="Finished Cubi Base beside the Bambu Lab printer used to manufacture it"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <span className="absolute bottom-5 left-5 rounded-full border border-white/25 bg-black/55 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                Built in Dublin
              </span>
            </div>

            <div className="flex flex-col justify-between bg-sun p-7 text-ink md:p-8">
              <div className="flex items-center justify-between border-b-2 border-ink/20 pb-5 text-[11px] font-extrabold uppercase tracking-[0.14em]">
                <span>From pixels to plastic</span>
                <span>2025 to Present</span>
              </div>

              <div className="py-9">
                <p className="mb-5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink/65">
                  One connected workflow
                </p>
                <p className="font-display text-[clamp(38px,4.4vw,60px)] font-extrabold leading-[0.88] tracking-[-0.065em] text-ink">
                  DESIGN IT.<br />PAY FOR IT.<br />PRINT IT.
                </p>
              </div>

              <div className="grid grid-cols-3 border-t-2 border-ink/20 pt-6">
                {[
                  ["01", "Upload"],
                  ["02", "Customise"],
                  ["03", "Manufacture"],
                ].map(([no, label]) => (
                  <div key={no} className="border-l-2 border-ink/20 pl-3 first:border-l-0 first:pl-0">
                    <span className="block text-[11px] font-extrabold text-ink/55">{no}</span>
                    <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.02em] sm:text-[12px]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
      ) : media.type === "video" ? (
        <video controls playsInline poster={media.poster} className="aspect-video w-full rounded-[16px] border-2 border-ink object-cover">
          <source src={media.src} />
        </video>
      ) : media.portrait ? (
        // Portrait photos sit beside a flipbook of the gallery instead of being blown up across the page.
        <div className="grid grid-cols-1 items-start gap-7 sm:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.src}
            alt={alt}
            className="aspect-[4/5] w-full rounded-[16px] border-2 border-ink object-cover shadow-[var(--shadow-hard)]"
            style={{ objectPosition: media.position }}
          />
          {gallery.length > 0 && (
            <div className="min-w-0 [&_.hfb]:mt-0">
              <HeroFlipbook pages={gallery} />
            </div>
          )}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.src}
          alt={alt}
          className="aspect-[16/9] w-full rounded-[16px] border-2 border-ink object-cover shadow-[var(--shadow-hard)]"
          style={{ objectPosition: media.position, backgroundColor: project.tint }}
        />
      )}
      {media.caption && (
        <p className="mt-3 text-[13.5px] font-semibold text-[#6b675d]">{media.caption}</p>
      )}
    </div>
  );
}

export function generateStaticParams() {
  return getProjects({ includeHidden: true }).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Not found" };

  const title = `${project.title} | ${site.name}`;
  // Link previews need a still image: the cover photo, a video's poster,
  // or the site-wide fallback when the project has neither yet.
  const still =
    (project.media.type === "video"
      ? project.media.poster
      : project.media.src) ?? site.shareImage;
  // LinkedIn can't build a preview from a WebP, so a WebP cover is swapped
  // for the JPG copy saved beside it (cover.webp -> cover.jpg).
  const jpg = still.replace(/\.webp$/i, ".jpg");
  const image =
    jpg !== still && fs.existsSync(path.join(process.cwd(), "public", jpg))
      ? jpg
      : still;

  return {
    title,
    description: project.blurb,
    openGraph: {
      type: "article",
      siteName: site.name,
      title,
      description: project.blurb,
      url: `/projects/${project.slug}/`,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.blurb,
      images: [image],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const gallery = getGallery(project.slug);
  const listed = getProjects();

  // MakerLabs and its events are one family: they share the parent's tabs.
  const parent = project.parent ? getProject(project.parent) : undefined;
  const chapters = chapterMeta((parent ?? project).chapters);
  const isBook = chapters.some((c) => !c.href);
  const isFamily = chapters.length > 0 && !isBook;
  const sections = isBook ? assignSections(project.slug, project.chapters, project.body) : {};

  const at = listed.findIndex((p) => p.slug === (parent ?? project).slug);

  return (
    <>
      <header className="projectHeader gutter">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-[13px] font-bold text-[#6b675d]">
          <Link href="/#projects" className="transition-colors duration-[120ms] hover:text-ink">
            ← All projects
          </Link>
          {parent && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={`/projects/${parent.slug}`} className="transition-colors duration-[120ms] hover:text-ink">
                {parent.title}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-ink">{project.title}</span>
        </nav>

        {/* Every project opens the same way: the story on the left, the facts
            and the contents list on the right. */}
        <div className="projectHeaderGrid">
          <div className="min-w-0">
            <div className="mb-[18px] flex flex-wrap items-center gap-[10px]">
              <span
                className="inline-block rounded-[6px] px-3 py-[5px] text-[12px] font-bold uppercase tracking-[0.1em] text-ink"
                style={{ backgroundColor: project.tint }}
              >
                {project.no ? `${project.no} · ` : ""}{project.kind}
              </span>
              {project.status && (
                <span className="inline-block rounded-full border border-rust/40 bg-rust/10 px-3 py-[5px] text-[12px] font-bold uppercase tracking-[0.1em] text-rust">
                  {project.status}
                </span>
              )}
            </div>

            <h1 className="text-[clamp(34px,6.5vw,68px)] font-extrabold leading-[0.96] tracking-[-0.035em]">
              {project.title}
            </h1>

            <p className="pretty mt-[22px] max-w-[62ch] text-[18px] leading-[1.6]">
              {project.lede}
            </p>

            {project.links.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.links.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className={
                      "rounded-[10px] border-2 px-[20px] py-[10px] text-[15px] font-bold transition-colors duration-[120ms] " +
                      (i === 0
                        ? "border-rust bg-rust text-white hover:border-rust-hover hover:bg-rust-hover"
                        : "border-ink text-ink hover:bg-ink hover:text-paper")
                    }
                  >
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}

            <Hero project={project} gallery={gallery} />
          </div>

          <aside className="projectAside">
            {project.specs.length > 0 && (
              <Panel header="The numbers" rows={project.specs} rowGap={11} />
            )}
            {chapters.length > 0 && !parent && (
              <ChapterContents
                chapters={chapters}
                header={isBook ? "The story, chapter by chapter" : "The events"}
                active={isFamily ? project.slug : undefined}
              />
            )}
          </aside>
        </div>
      </header>

      {isFamily && (
        <ChapterBar label={(parent ?? project).title} chapters={chapters} active={project.slug} />
      )}

      {isBook && (
        <ChapterBook title={project.title} chapters={chapters}>
          {project.chapters.map((raw, i) => {
            if (raw.href) return null;
            const custom = CHAPTERS[project.slug]?.[raw.id];
            const own = sections[raw.id] ?? [];
            return (
              <div key={raw.id}>
                {custom ? custom(chapters[i]) : <ChapterHead chapter={chapters[i]} title={raw.title ?? raw.label} />}
                {own.length > 0 && (
                  <div className={custom ? "psAfter" : undefined}>
                    <ProseSections sections={own} />
                  </div>
                )}
              </div>
            );
          })}
        </ChapterBook>
      )}

      {TOP_POSTS[project.slug] && (
        <section className="pt-13 gutter">
          <h2 className="eyebrow mb-[18px] block">From the day</h2>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-3 [&_.socialWindow]:m-0">
            {TOP_POSTS[project.slug].map((p) => (
              <SocialPost key={p.url} network={p.network} post={p.url} height={640} />
            ))}
          </div>
        </section>
      )}

      {project.body && !isBook && (
        <section className="py-13 gutter">
          {SIDE_FLIPBOOK.includes(project.slug) && gallery.length > 0 ? (
            // Event pages: the text sits beside a flipbook of the event's photos instead of leaving the right half empty.
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_440px]">
              <Prose>{project.body}</Prose>
              <div className="w-full max-w-[440px] lg:sticky lg:top-[150px] [&_.hfb]:mt-0">
                <HeroFlipbook pages={gallery} />
              </div>
            </div>
          ) : (
            <ProseSections sections={splitBody(project.body)} as="h2" />
          )}
        </section>
      )}

      {project.slug === "robo-expo" && (
        <ProjectMedia
          photos={gallery.map((g, i) => ({ ...g, alt: ROBO_EXPO_ALTS[i] ?? "A photo from the Robo Expo" }))}
          videos={getVideos(project.slug)}
          photosTitle="On the day"
        />
      )}

      {project.slug === "patch-makerthon" && (
        <ProjectMedia
          photos={gallery.map((g, i) => ({ ...g, alt: PATCH_MAKERTHON_ALTS[i] ?? "A photo from the Makerthon" }))}
          videos={getVideos(project.slug)}
          photosTitle="On the night"
        />
      )}

      {project.slug === "cars-go-burr" && (
        <ProjectMedia
          photos={gallery.map((g, i) => ({ ...g, alt: CARS_GO_BURR_ALTS[i] ?? "A photo from Cars Go Burr" }))}
          videos={getVideos(project.slug)}
          photosTitle="On the night"
          videosTitle="The cars"
        />
      )}

      {project.photos.length > 0 && (
        <section className="pb-14 gutter">
          <h2 className="eyebrow mb-[18px] block">Build photos</h2>
          <div className="grid grid-cols-2 gap-[14px] md:grid-cols-4">
            {project.photos.map((src) => (
              <div
                key={src}
                className="aspect-square rounded-[12px] border-2 border-ink bg-chip-bg bg-cover bg-center"
                style={{ backgroundImage: `url(${src})` }}
              />
            ))}
          </div>
        </section>
      )}

      {project.notes.length > 0 && (
        <section className="grid grid-cols-1 gap-[18px] pb-14 gutter md:grid-cols-2">
          {project.notes.map((n) => (
            <div
              key={n.heading}
              className="rounded-[16px] border-2 border-ink bg-card p-7 shadow-[var(--shadow-hard)]"
            >
              <h2 className="mb-3 text-[26px] font-bold tracking-[-0.02em]">
                {n.heading}
              </h2>
              <p className="pretty text-[16px] leading-[1.65]">{n.body}</p>
            </div>
          ))}
        </section>
      )}

      {isFamily && <ChapterFoot chapters={chapters} active={project.slug} noun="page" />}

      <ProjectPager
        prev={at > 0 ? listed[at - 1] : undefined}
        next={at >= 0 ? listed[at + 1] : undefined}
      />
    </>
  );
}
