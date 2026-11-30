import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { certifications, links, projects } from "@/content/profile";
import { Modal } from "./Modal";
import {
  initialState,
  runCommand,
  PROMPT,
  type TerminalState,
} from "./terminal";
import { WORKSPACE, handoffCoveredAt, handoffStartsAt, sceneAt } from "./config";
import { useWorkspaceProgress } from "./useProgress";
import { loadMutedPreference, playKey, toggleMuted, unlockAudio } from "./sound";

const Stage = lazy(() => import("./Stage"));

/**
 * A href is only navigable when it is a real http(s)/mailto target. Everything
 * else is placeholder copy and must render inert instead of pushing the page
 * to a bogus relative URL.
 */
function isRealLink(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(href) && !/PLACEHOLDER/i.test(href);
}

/* Speaker glyph for the sound toggle (inline SVG, no external assets). */
function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="M11.5 6l3.5 4M15 6l-3.5 4" />
      ) : (
        <>
          <path d="M11.5 5.5c1 1.4 1 3.6 0 5" />
          <path d="M13.5 4c1.7 2.2 1.7 5.8 0 8" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    setMobile(mq.matches);
    const on = () => setMobile(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return mobile;
}

/* ------------------------------------------------------------------ */

export default function Workspace() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const [webgl] = useState(hasWebGL);

  const [terminal, setTerminal] = useState<TerminalState>(initialState);
  const [inputFocused, setInputFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openProject, setOpenProject] = useState<number | null>(null);
  const [openCert, setOpenCert] = useState<number | null>(null);
  const [muted, setMutedState] = useState(false);
  /** dev-only counter used to prove one Enter runs exactly one command */
  const submitCount = useRef(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<TerminalState>(terminal);
  terminalRef.current = terminal;

  const scrollHeights = useMemo(
    () => (mobile ? WORKSPACE.mobileScrollHeightVh : WORKSPACE.scrollHeightVh),
    [mobile],
  );

  /* --- scroll → progress (shared with the DOM hand-off layer) ------ */
  const progress = useWorkspaceProgress();

  /* --- sound: restore preference, unlock the context on first gesture -- */
  useEffect(() => {
    setMutedState(loadMutedPreference());

    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const onToggleSound = useCallback(() => {
    unlockAudio();
    setMutedState(toggleMuted());
  }, []);

  /* --- run a command, honouring the scroll hand-off --------------- */
  const submit = useCallback((raw: string) => {
    submitCount.current += 1;
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__wsSubmits = submitCount.current;
    }

    const result = runCommand(terminalRef.current, raw);
    terminalRef.current = result.state;
    setTerminal(result.state);

    if (result.scrollTo != null) {
      const el = spacerRef.current;
      const total = el ? el.offsetHeight - window.innerHeight : 1;
      window.scrollTo({ top: total * result.scrollTo, behavior: "smooth" });
    }

    return result.ok !== false;
  }, []);

  /*
   * Global keyboard capture. Active for the whole immersive range — from
   * progress 0 until the hand-off sheet starts covering the screen — so typing
   * works while the camera is pulled far back (table, projects, certifications)
   * and the text appears on the monitor.
   */
  const immersiveUntil = handoffStartsAt(scrollHeights);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (reduced) return;
    const onKey = (e: KeyboardEvent) => {
      if (progressRef.current >= immersiveUntil) return;
      if (openProject !== null || openCert !== null || menuOpen) return;
      // modifiers belong to the browser (and to the ⌘/Ctrl shortcuts people
      // expect), never to the terminal
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const ae = document.activeElement as HTMLElement | null;
      const tag = ae?.tagName;
      // Never hijack keys aimed at a real control (the input, or the mute/menu
      // buttons — otherwise Space would type a space instead of activating).
      const typingElsewhere =
        !!ae &&
        (tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "BUTTON" ||
          tag === "A" ||
          tag === "SELECT" ||
          ae.isContentEditable);
      if (typingElsewhere) return;

      if (e.key === "Enter") {
        // preventDefault also stops the implicit form submission, so one Enter
        // can never run a command twice.
        e.preventDefault();
        const ok = submit(inputRef.current?.value ?? "");
        if (!e.repeat) playKey(ok ? "enter" : "error");
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        setTerminal((prev) => ({ ...prev, input: prev.input.slice(0, -1) }));
        if (!e.repeat) playKey("backspace");
        return;
      }
      if (e.key === "Escape") {
        setTerminal((prev) => ({ ...prev, input: "" }));
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        setTerminal((prev) => ({ ...prev, input: prev.input + e.key }));
        if (!e.repeat) playKey("key");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reduced, openProject, openCert, menuOpen, submit, immersiveUntil]);

  const scene = sceneAt(progress);
  const hintVisible = progress < 0.12;
  /** the input bar stays visible for the whole immersive range */
  const barVisible = progress < immersiveUntil;

  /* --- hand-off to the DOM layer ----------------------------------
   * The DOM sheet is pulled up over the spacer by `overlapVh`, so it starts
   * rising while the camera is still moving. The canvas keeps rendering until
   * that sheet has covered the viewport, then fades out over the coverage
   * window — the two layers always overlap, so no frame is ever empty.      */
  const coveredAt = handoffCoveredAt(scrollHeights);
  const fadeFrom = WORKSPACE.handoff.fadeFrom;
  const fadeSpan = Math.max(0.0001, coveredAt - fadeFrom);
  const fadeT = Math.min(1, Math.max(0, (progress - fadeFrom) / fadeSpan));
  const stageOpacity = 1 - fadeT * fadeT * (3 - 2 * fadeT);
  const stageMounted = progress < coveredAt + 0.02;

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as unknown as Record<string, unknown>;
    w.__wsProgress = progress;
    w.__wsStageOpacity = stageOpacity;
    w.__wsHandoffTop = document.getElementById("handoff")?.getBoundingClientRect().top ?? null;
    w.__wsImmersiveUntil = handoffStartsAt(scrollHeights);
    // terminal snapshot so verification can prove a command actually ran
    w.__wsTerminal = {
      input: terminal.input,
      lines: terminal.lines,
      last: terminal.lines[terminal.lines.length - 1] ?? "",
    };
  }, [progress, stageOpacity, terminal, scrollHeights]);

  /* --- reduced motion / no WebGL → no 3D at all ------------------- */
  if (reduced || !webgl) return null;

  return (
    <>
      {/* fixed stage */}
      <div
        id="workspace-stage"
        className="fixed inset-0 z-0"
        style={{
          pointerEvents: openProject !== null || openCert !== null ? "none" : "auto",
          opacity: stageOpacity,
        }}
      >
        {stageMounted && (
          <Suspense fallback={<div className="absolute inset-0 bg-screen" />}>
            <Stage
              progress={progress}
              terminal={terminal}
              mobile={mobile}
              handlers={{
                onOpenProject: setOpenProject,
                onOpenCert: setOpenCert,
                activeProject: openProject,
                activeCert: openCert,
              }}
            />
          </Suspense>
        )}

        {/* CRT glass overlays (DOM, above canvas) */}
        <div className="scanlines pointer-events-none absolute inset-0 z-10" />
        <div className="crt-vignette pointer-events-none absolute inset-0 z-10" />

        {/*
         * The project files are 3D objects, so they are pointer-only. These
         * visually hidden buttons give keyboard and screen-reader users the
         * same access to each project modal without adding anything on screen.
         */}
        <div className="sr-only">
          <p>Project files on the desk</p>
          {projects.map((p, i) => (
            <button key={i} type="button" onClick={() => setOpenProject(i)}>
              Open project {i + 1}: {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* scroll spacer — drives the camera */}
      <div
        id="workspace-spacer"
        ref={spacerRef}
        style={{ height: `${scrollHeights}vh` }}
        aria-hidden="true"
      />

      {/* ---------------- fixed chrome ---------------- */}

      {/* top-left: hamburger + social group */}
      <div className="fixed left-3 top-3 z-40 flex items-center gap-1.5 md:left-5 md:top-5">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="pixel-btn pixel-btn--square"
        >
          <span className="block h-[2px] w-4 bg-current" />
          <span className="mt-[3px] block h-[2px] w-4 bg-current" />
          <span className="mt-[3px] block h-[2px] w-4 bg-current" />
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label="Terminal key sounds"
          aria-pressed={!muted}
          title={muted ? "Sound off — click to enable" : "Sound on — click to mute"}
          className="pixel-btn pixel-btn--square"
        >
          <SpeakerIcon muted={muted} />
        </button>

        <div className="pixel-group">
          {[
            { label: "LinkedIn", glyph: "in", href: links.linkedin },
            { label: "Medium", glyph: "M", href: "" },
            { label: "GitHub", glyph: "\u25CF", href: links.github },
          ].map((s) =>
            isRealLink(s.href) ? (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="pixel-btn pixel-btn--social"
              >
                {s.glyph}
              </a>
            ) : (
              <span
                key={s.label}
                role="link"
                aria-disabled="true"
                aria-label={`${s.label} — link not set yet`}
                title="This link is not set yet"
                className="pixel-btn pixel-btn--social cursor-not-allowed opacity-40"
              >
                {s.glyph}
              </span>
            ),
          )}
        </div>
      </div>

      {/* scene indicator */}
      <div className="pointer-events-none fixed bottom-3 left-3 z-40 hidden md:block md:bottom-5 md:left-5">
        <p className="tracked text-[9px] text-amber/80">
          {String(WORKSPACE.scenes.findIndex((s) => s.id === scene.id) + 1).padStart(2, "0")} /{" "}
          {String(WORKSPACE.scenes.length).padStart(2, "0")} · {scene.label}
        </p>
      </div>

      {/* terminal bar — stays visible for the whole immersive range */}
      <form
        className="fixed bottom-3 left-1/2 z-40 w-[min(560px,92vw)] -translate-x-1/2 md:bottom-5"
        style={{ opacity: barVisible ? 1 : 0, pointerEvents: barVisible ? "auto" : "none" }}
        onSubmit={(e) => {
          e.preventDefault();
          const ok = submit(terminal.input);
          playKey(ok ? "enter" : "error");
          inputRef.current?.focus();
        }}
      >
        <div
          className={`bevel flex items-center gap-2 bg-screen/90 px-3 py-2 backdrop-blur-[2px] transition-opacity ${
            hintVisible ? "opacity-100" : "opacity-80 hover:opacity-100"
          }`}
        >
          <span className="shrink-0 font-mono text-[11px] text-phos">{PROMPT}</span>
          <input
            ref={inputRef}
            value={terminal.input}
            onChange={(e) => setTerminal((prev) => ({ ...prev, input: e.target.value }))}
            onKeyDown={(e) => {
              // Enter is voiced by the form submit handler; only the typing keys
              // are sounded here so each keypress makes exactly one blip, and
              // held-key auto-repeat is silent.
              if (e.repeat) return;
              if (e.key === "Backspace") playKey("backspace");
              else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)
                playKey("key");
            }}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder={inputFocused ? "" : 'type "help"'}
            aria-label="Terminal command input"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-mist outline-none placeholder:text-muted/70"
          />
          <button
            type="submit"
            className="shrink-0 border border-line px-2 py-0.5 text-[10px] text-muted hover:border-phos hover:text-phos"
          >
            run
          </button>
        </div>

        {/* mobile command chips */}
        <div className="mt-2 flex flex-wrap justify-center gap-1.5 md:hidden">
          {["help", "about", "projects", "certs", "contact", "scroll"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                const ok = submit(c);
                playKey(ok ? "enter" : "error");
                inputRef.current?.focus();
              }}
              className="border border-line/80 bg-screen/80 px-2 py-1 font-mono text-[10px] text-phosdark"
            >
              {c}
            </button>
          ))}
        </div>
      </form>

      {/* scroll hint */}
      {hintVisible && (
        <p className="pointer-events-none fixed bottom-24 left-1/2 z-30 -translate-x-1/2 text-center">
          <span className="tracked text-[9px] text-phosdark">scroll to pull back ↓</span>
        </p>
      )}

      {/* ---------------- full-screen menu ---------------- */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-2 bg-[#555]"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          {[
            ["Home", "top"],
            ["About", "about"],
            ["Journey", "journey"],
            ["Projects", "projects"],
            ["Certifications", "certifications"],
            ["Contact", "contact"],
          ].map(([label, id]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                if (id === "top") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="menu-link font-display text-[clamp(1.75rem,7vw,3rem)] uppercase tracking-wide"
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="absolute right-5 top-5 pixel-btn pixel-btn--square"
          >
            ✕
          </button>
        </div>
      )}

      {/* ---------------- project modal ---------------- */}
      <Modal
        open={openProject !== null}
        title={openProject !== null ? projects[openProject].name : ""}
        onClose={() => setOpenProject(null)}
      >
        {openProject !== null && (
          <>
            <p className="tracked text-[10px] text-amber">{projects[openProject].file}</p>
            <p>{projects[openProject].blurb}</p>
            <p className="flex flex-wrap gap-2 pt-1">
              {projects[openProject].tags.map((t) => (
                <span key={t} className="border border-line px-2 py-1 text-[11px] text-muted">
                  {t}
                </span>
              ))}
            </p>
            <p>
              {isRealLink(projects[openProject].href) ? (
                <a
                  href={projects[openProject].href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-phosdark px-4 py-2 text-[13px] text-phos hover:bg-phos hover:text-screen"
                >
                  Open project ↗
                </a>
              ) : (
                <span
                  role="link"
                  aria-disabled="true"
                  title="This project link is not set yet"
                  className="inline-flex cursor-not-allowed items-center gap-2 border border-line px-4 py-2 text-[13px] text-muted opacity-60"
                >
                  Link not set yet
                </span>
              )}
            </p>
          </>
        )}
      </Modal>

      {/* ---------------- certification modal ---------------- */}
      <Modal
        open={openCert !== null && !!certifications[openCert ?? 0]}
        title={openCert !== null ? (certifications[openCert]?.name ?? "") : ""}
        onClose={() => setOpenCert(null)}
      >
        {openCert !== null && certifications[openCert] && (
          <>
            <p className="tracked text-[10px] text-amber">{certifications[openCert].issuer}</p>
            <p>{certifications[openCert].issuer ? "Credential details coming soon." : ""}</p>
            {isRealLink(certifications[openCert].href) && (
              <p>
                <a
                  href={certifications[openCert].href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-phosdark px-4 py-2 text-[13px] text-phos hover:bg-phos hover:text-screen"
                >
                  View credential ↗
                </a>
              </p>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
