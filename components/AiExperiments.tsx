import Link from "next/link";
import FlipClockStage from "./FlipClockStage";
import "./AiExperiments.css";
import { builds, flipClock, gap, rules, type AiLink } from "@/content/ai-experiments";

/**
 * The layout for /projects/ai-experiments. Server component, no client JS.
 * Three parts: what I made, one failure, how I work.
 * All the words live in content/ai-experiments.ts.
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

/** The newest test. It takes the hero photo's place on the project page. */
export function FlipClock() {
  return (
    <section id="flip-clock" className="aiSection aiClock gutter">
      <article className="aiCard">
        <figure className="aiClockFigure">
          <FlipClockStage still={flipClock.image} />
        </figure>
        <div className="aiCardMain">
          <p className="aiClockMeta">
            <span>Latest test · {flipClock.date}</span>
            <span className="aiClockStatus">{flipClock.status}</span>
          </p>
          <p className="aiQuestion">{flipClock.question}</p>
          <h2 className="aiCardTitle">{flipClock.title}</h2>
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
        <aside className="aiLesson aiClockLesson" style={{ backgroundColor: flipClock.tint }}>
          <span className="aiLessonTag">What it showed</span>
          <h3 className="aiLessonTitle">{flipClock.lessonTitle}</h3>
          <p>{flipClock.lesson}</p>
        </aside>
        <div className="aiClockNote">
          <h3 className="aiLessonTag">A note from me</h3>
          <div>
            {flipClock.note.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}

export default function AiExperiments() {
  return (
    <div>
      <section className="aiSection gutter">
        <h2 className="aiH2">{builds.heading}</h2>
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
      </section>

      <section className="aiSection aiGroundBlue gutter">
        <h2 className="aiH2">{gap.heading}</h2>
        <p className="aiCopy aiGapText">{gap.intro}</p>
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
      </section>

      <section className="aiSection aiGroundInk gutter">
        <h2 className="aiH2">{rules.heading}</h2>
        <ol className="aiRules">
          {rules.items.map((r, i) => (
            <li key={r.title}>
              <span className="aiRuleNo">{i + 1}</span>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
