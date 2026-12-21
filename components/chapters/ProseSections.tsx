import Prose from "@/components/Prose";
import type { BodySection } from "@/lib/chapters";

/**
 * Write-up sections as rows: heading on the left, text on the right, so the
 * page can be skimmed down its left edge.
 */
export default function ProseSections({
  sections,
  as: Heading = "h3",
}: {
  sections: BodySection[];
  as?: "h2" | "h3";
}) {
  return (
    <div className="psRows">
      {sections.map((s) =>
        s.heading ? (
          <section key={s.heading} className="psRow">
            <Heading>{s.heading}</Heading>
            <Prose>{s.body}</Prose>
          </section>
        ) : (
          <Prose key="intro">{s.body}</Prose>
        ),
      )}
    </div>
  );
}
