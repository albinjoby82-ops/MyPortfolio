import Link from "next/link";
import type { Project } from "@/lib/projects";

/** Last thing on every project page: the way to the next one. */
export default function ProjectPager({ prev, next }: { prev?: Project; next?: Project }) {
  return (
    <nav aria-label="More projects" className="pager gutter">
      {prev ? (
        <Link href={`/projects/${prev.slug}`}>
          <small>← Previous project</small>
          <b>{prev.title}</b>
        </Link>
      ) : (
        <span />
      )}
      <Link href="/#projects" className="pagerAll">
        All projects
      </Link>
      {next ? (
        <Link href={`/projects/${next.slug}`} className="text-right">
          <small>Next project →</small>
          <b>{next.title}</b>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
