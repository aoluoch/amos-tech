import { gsap } from "gsap";
import { useLayoutEffect, type RefObject } from "react";

/**
 * Builds a GSAP timeline inside `ref` and plays it once, when the element scrolls into view.
 * With reduced motion nothing runs, so markup must already show the finished state.
 */
export function useTimeline(ref: RefObject<Element>, build: (timeline: gsap.core.Timeline, root: Element) => void) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ paused: true });
      build(timeline, root);
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          timeline.play();
          observer.disconnect();
        },
        { rootMargin: "0px 0px -10% 0px" }
      );
      observer.observe(root);
      return () => observer.disconnect();
    });
    return () => media.revert();
    // Built once per mount; later renders must not restart the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
