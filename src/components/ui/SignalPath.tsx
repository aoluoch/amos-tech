import { useRef, type ReactNode } from "react";
import { useTimeline } from "../../hooks/useTimeline";

/** Steps wired together: the line runs down and each node lights up as the signal reaches it. */
export function SignalPath({ steps, dark = false, ordered = false }: { steps: ReactNode[]; dark?: boolean; ordered?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const List = ordered ? "ol" : "ul";

  useTimeline(ref, (timeline, root) => {
    const count = root.querySelectorAll(".signal-node").length;
    const duration = Math.max(0.9, count * 0.35);
    timeline
      .from(".signal-line", { scaleY: 0, transformOrigin: "top", duration, ease: "none" })
      .from(".signal-node", { scale: 0.4, opacity: 0.25, duration: 0.3, stagger: duration / count, ease: "back.out(2.5)" }, 0)
      .from(".signal-body", { opacity: 0.2, x: 10, duration: 0.4, stagger: duration / count, ease: "power2.out" }, 0);
  });

  return (
    <div ref={ref} className="relative">
      <span className="signal-line absolute bottom-6 left-[17px] top-4 w-0.5 bg-teal" aria-hidden="true" />
      <List className="grid gap-9">
        {steps.map((step, index) => (
          <li key={index} className="relative flex gap-6">
            <span
              className={`signal-node relative grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-teal font-mono text-sm font-semibold ${
                dark ? "bg-ink text-teal" : "bg-surface text-brand"
              }`}
              aria-hidden="true"
            >
              {ordered ? index + 1 : <span className="h-2.5 w-2.5 rounded-full bg-teal" />}
            </span>
            <div className="signal-body min-w-0 flex-1 pt-1">{step}</div>
          </li>
        ))}
      </List>
    </div>
  );
}
