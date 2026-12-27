import { useRef, type ReactNode } from "react";
import { useTimeline } from "../../hooks/useTimeline";

/** Brings its direct children in one after another the first time they are seen. */
export function Reveal({ as: Tag = "div", className, children }: { as?: "div" | "ul"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement & HTMLUListElement>(null);

  useTimeline(ref, (timeline, root) => {
    timeline.from(root.children, { opacity: 0, y: 22, duration: 0.5, stagger: 0.07, ease: "power3.out", clearProps: "all" });
  });

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
