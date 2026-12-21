"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Mounts its children the first time they scroll (or a chapter opens) into
 * view. Used for the WebGL viewers, which need a real size to start with and
 * shouldn't load for someone who never opens their chapter.
 */
export default function WhenVisible({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setSeen(true),
      { rootMargin: "200px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);

  return seen ? <>{children}</> : <div ref={ref} className={className} />;
}
