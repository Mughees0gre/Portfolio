import { useEffect, useState } from "react";

/**
 * Scroll progress through the workspace spacer, shared by every layer that
 * needs it (the 3D stage, the chrome, and the DOM hand-off).
 *
 * The spacer is measured by id so this hook works from any component in the
 * tree. Progress is NOT clamped at 1: the hand-off overlap lives slightly past
 * the end of the spacer, so callers need to know when the sheet has covered
 * the viewport.
 *
 * FIX (scroll-jerk): the scroll handler used a throttle (`if (!raf)`) that only
 * scheduled one rAF frame per *scroll event batch*. During fast scrolling the
 * `window.scrollY` captured at the frame time lagged the actual scroll position,
 * so the progress — and therefore the camera — advanced in discrete steps,
 * producing visible "stall then catch-up" jerks at every segment boundary.
 *
 * The pattern is changed to a continuous-run loop: every scroll/resize event
 * cancels any pending frame and schedules a new one. `measure()` now runs at
 * the rAF cadence with the latest scroll position, so the progress tracks the
 * native scroll smoothly and the camera never "falls behind and jumps forward."
 */
export function useWorkspaceProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;

    const measure = () => {
      raf = 0;
      const el = document.getElementById("workspace-spacer");
      const total = el ? el.offsetHeight - window.innerHeight : 0;
      const p = total > 0 ? window.scrollY / total : 0;
      setProgress(Math.min(1.6, Math.max(0, p)));
    };

    const onScroll = () => {
      // Cancel any pending frame, then schedule a fresh one. This replaces the
      // old `if (!raf) raf = requestAnimationFrame(measure)` throttle that
      // throttled progress updates, causing the camera to jump between frames.
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const el2 = document.getElementById("workspace-spacer");
    const ro = el2 ? new ResizeObserver(onScroll) : null;
    if (el2 && ro) ro.observe(el2);

    measure();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return progress;
}
