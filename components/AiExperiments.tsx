import Link from "next/link";
import FlipClockStage from "./FlipClockStage";
import ChapterHead from "./chapters/ChapterHead";
import "./AiExperiments.css";
import type { ChapterMeta } from "@/lib/chapters";
import { builds, flipClock, gap, rules, type AiLink } from "@/content/ai-experiments";

/**
 * The chapters of /projects/ai-experiments, one component each. Their order and
 * labels live in content/projects/ai-experiments.mdx, the words in
 * content/ai-experiments.ts.
 */

function Chip({ link }: { link: AiLink }) {
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className="aiChip">
        {link.label} <span aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a href={link.href} target="_blank" rel="noreferrer" className="aiChip">
      {link.label} <span aria-hidden="true">↗</span>
    </a>
  );
}

/** The 3D clock, in the page header where other projects have a photo. */
export function AiClockHero() {
  return (
    <figure className="aiClockFigure">
      <FlipClockStage still={flipClock.image} />
    </figure>
  );
}

/** The newest test: the story behind the clock in the header. */
export function AiFlipClock({ chapter }: { chapter: ChapterMeta }) {
  return (
    <div className="aiClock">
      <ChapterHead chapter={chapter} title={flipClock.question} />
      <article className="aiCard">
        <div className="aiCardMain">
          <p className="aiClockMeta">
            <span>Latest test · {flipClock.date}</span>
            <span className="aiClockStatus">{flipClock.status}</span>
          </p>
          <h3 className="aiCardTitle">{flipClock.title}</h3>
          <div className="aiCopy">
            {flipClock.story.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
          <div className="aiFacts">
            {flipClock.facts.map((f) => (
              <div key={f.label}>
                <b>{f.value}</b>
                <span>{f.label}</span>
              </div>
            ))}
          </div>
          <div className="aiChips">
            {flipClock.links.map((l) => (
              <Chip key={l.href} link={l} />
            ))}
          </div>
        </div>
        <aside className="aiLesson" style={{ backgroundColor: flipClock.tint }}>
          <span className="aiLessonTag">What it showed</span>
          <h4 className="aiLessonTitle">{flipClock.lessonTitle}</h4>
          <p>{flipClock.lesson}</p>
        </aside>
        <div className="aiClockNote">
          <h4 className="aiLessonTag">A note from me</h4>
          <div>
            {flipClock.note.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}

export function AiBuilds({ chapter }: { chapter: ChapterMeta }) {
  return (
    <>
      <ChapterHead chapter={chapter} title={builds.heading} />
      <ul className="aiBuilds">
        {builds.items.map((b) => (
          <li key={b.title} className="aiBuild">
            <p className="aiBuildType" style={{ backgroundColor: b.tint }}>
              {b.type}
            </p>
            <div className="aiBuildBody">
              <h3>{b.title}</h3>
              <p className="aiCopy">{b.what}</p>
              <div className="aiCheck">
                <b>{builds.checkLabel}</b>
                <p>{b.check}</p>
              </div>
              <div className="aiChips">
                {b.links.map((l) => (
                  <Chip key={l.href} link={l} />
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function AiGap({ chapter }: { chapter: ChapterMeta }) {
  return (
    <>
      <ChapterHead chapter={chapter} title={gap.heading}>
        <p>{gap.intro}</p>
      </ChapterHead>
      <ol className="aiGapSteps">
        {gap.steps.map((s) => (
          <li key={s.who} className={s.right ? "aiGapRight" : "aiGapWrong"}>
            <b>{s.value}</b>
            <span className="aiGapUnit">mm</span>
            <span className="aiGapVerdict">{s.right ? "✓ Right" : "✗ Wrong"}</span>
            <span className="aiGapWho">{s.who}</span>
          </li>
        ))}
      </ol>
      <p className="aiCopy aiGapText aiGapOutro">{gap.outro}</p>
    </>
  );
}

export function AiRules({ chapter }: { chapter: ChapterMeta }) {
  return (
    <>
      <ChapterHead chapter={chapter} title={rules.heading} />
      <ol className="aiRules">
        {rules.items.map((r, i) => (
          <li key={r.title}>
            <span className="aiRuleNo">{i + 1}</span>
            <h3>{r.title}</h3>
            <p>{r.body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
