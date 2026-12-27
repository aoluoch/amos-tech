import { useRef } from "react";
import { useTimeline } from "../../hooks/useTimeline";

const TEAL = "#75d7cf";
const BLUE = "#4a9ad4";

const lines = [
  { d: "M0 60H150L190 100H330", x: 330, y: 100, color: TEAL },
  { d: "M0 130H90L130 170H250", x: 250, y: 170, color: BLUE },
  { d: "M400 30V140L350 190V260", x: 350, y: 260, color: TEAL },
  { d: "M400 200V300L330 330H170", x: 170, y: 330, color: BLUE },
  { d: "M60 400V300L100 260H210", x: 210, y: 260, color: TEAL }
];

/** Line art taken from the traces around the ATS logo: draws itself, then a signal runs through. Decorative. */
export function CircuitTrace({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useTimeline(ref, (timeline) => {
    timeline
      .from(".trace-line", { strokeDashoffset: 1, duration: 1.1, stagger: 0.1, ease: "power2.inOut" })
      .from(".trace-node", { scale: 0, transformOrigin: "center", duration: 0.35, stagger: 0.1, ease: "back.out(2)" }, 0.9)
      // Two passes, then still: motion that never stops would distract from reading.
      .fromTo(
        ".trace-pulse",
        { strokeDashoffset: 0.12, opacity: 1 },
        { strokeDashoffset: -1, duration: 1.3, stagger: 0.18, ease: "none", repeat: 1, immediateRender: false },
        1.4
      );
  });

  return (
    <svg ref={ref} className={className} viewBox="0 0 410 400" fill="none" aria-hidden="true">
      {lines.map((line) => (
        <g key={line.d} strokeWidth="4">
          <path className="trace-line" d={line.d} pathLength="1" strokeDasharray="1" stroke={line.color} strokeOpacity="0.75" />
          <path
            className="trace-pulse"
            d={line.d}
            pathLength="1"
            strokeDasharray="0.12 2"
            stroke="#ffffff"
            strokeLinecap="round"
            opacity="0"
          />
          <circle className="trace-node" cx={line.x} cy={line.y} r="8" fill="#061826" stroke={line.color} />
        </g>
      ))}
    </svg>
  );
}
