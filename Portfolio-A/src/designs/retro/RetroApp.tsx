import { FooterBar } from "@/components/Chrome";
import { Certifications, Contact, Hero, Journey, Projects } from "@/components/Sections";
import Workspace from "./workspace/Workspace";
import { WORKSPACE } from "./workspace/config";
import { useEffect, useState } from "react";

/**
 * PORTFOLIO-A — Retro CRT.
 *
 * Two layers:
 *  1. an immersive, scroll-driven 3D workspace (monitor → computer → table →
 *     project files → certifications),
 *  2. the same content as plain DOM sections underneath, so it stays readable,
 *     searchable and accessible.
 *
 * With `prefers-reduced-motion` or no WebGL the 3D layer is skipped entirely
 * and the stacked DOM layout is all that renders.
 */
export default function RetroApp() {
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);

    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }

    return () => mq.removeEventListener("change", on);
  }, []);

  const staticOnly = reduced || !webgl;

  /* ---------------- static / reduced-motion layout ---------------- */
  if (staticOnly) {
    return (
      <div className="relative bg-screen text-mist">
        <div className="mx-auto max-w-6xl px-6 pt-10">
          <p className="tracked text-[10px] text-amber">
            Static view — motion reduced or WebGL unavailable
          </p>
        </div>
        <main>
          <Hero />
          <Journey />
          <Projects />
          <Certifications />
          <Contact />
        </main>
        <FooterBar />
      </div>
    );
  }

  /* ---------------- immersive layout ---------------- */
  return (
    <div className="relative bg-screen text-mist">
      <Workspace />

      {/* Pulled up over the scroll spacer so the hand-off sheet starts rising
          into the viewport while the camera is still moving — the canvas and
          this layer therefore overlap instead of cutting hard. */}
      <div
        className="relative z-20"
        style={{ marginTop: `-${WORKSPACE.handoff.overlapVh}vh` }}
      >
        {/* the peach → black handoff described in the brief */}
        <div
          id="handoff"
          aria-hidden="true"
          className="relative h-[55vh] w-full"
          style={{ background: "linear-gradient(to bottom, #f6d4b1 0%, #c79a72 38%, #4a382b 72%, #0a0a0a 100%)" }}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h2
              className="font-display text-[clamp(2.5rem,10vw,6rem)] leading-none tracking-tight"
              style={{ color: "#2a1a12", textShadow: "0 3px 0 rgba(246,212,177,0.55)" }}
            >
              HI THERE
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#3a2a20]/90">
              Software Engineering student at COMSATS University (Lahore). Keep scrolling for
              the full record — experience, projects and credentials.
            </p>
          </div>
        </div>

        <div className="bg-screen">
          <main>
            <Journey />
            <Projects />
            <Certifications />
            <Contact />
          </main>
          <FooterBar />
        </div>
      </div>
    </div>
  );
}
