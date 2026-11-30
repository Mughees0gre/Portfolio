import { useEffect, useState } from "react";

/**
 * Scroll progress through the workspace spacer, shared by every layer that
 * needs it (the 3D stage, the chrome, and the DOM hand-off).
 *
 * The spacer is measured by id so this hook works from any component in the
 * tree. Progress is NOT clamped at 1: the hand-off overlap lives slightly past
 * the end of the spacer, so callers need to know when the sheet has covered
 * the viewport.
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
      if (!raf) raf = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const el = document.getElementById("workspace-spacer");
    const ro = el ? new ResizeObserver(onScroll) : null;
    if (el && ro) ro.observe(el);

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
