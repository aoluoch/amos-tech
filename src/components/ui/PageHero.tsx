import { useRef, type ReactNode } from "react";
import { useTimeline } from "../../hooks/useTimeline";
import { CircuitTrace } from "./CircuitTrace";

export function PageHero({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useTimeline(ref, (timeline, root) => {
    timeline.from(root.children, { opacity: 0, y: 18, duration: 0.5, stagger: 0.08, ease: "power3.out", clearProps: "all" });
  });

  return (
    <section className="board relative overflow-hidden">
      <CircuitTrace className="absolute -right-6 top-1/2 hidden h-[118%] -translate-y-1/2 xl:block" />
      <div className="container relative py-14 md:py-20">
        <div ref={ref} className="max-w-3xl">
          <h1 className="page-title">{title}</h1>
          {description ? <p className="lede mt-5">{description}</p> : null}
          {children ? <div className="board-actions mt-7 flex flex-wrap items-center gap-3 text-white/75">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
