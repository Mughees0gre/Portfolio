/**
 * PORTFOLIO-B — Windows 95 Portfolio (root component).
 *
 * A Windows 95 desktop: teal wallpaper, shortcut icons, draggable windows with
 * title bars, a Start menu and a taskbar. Every section of the portfolio lives
 * in its own window. Styling lives in ./win95.css (all classes `w95-` prefixed)
 * and content in ../../content/profile.ts — nothing here touches Portfolio-A.
 *
 * Interactions: double-click an icon to open a window (single tap on touch),
 * drag a window by its title bar, minimise / maximise / close from the title
 * bar, switch windows from the taskbar, open anything from the Start menu.
 */

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import "./win95.css";
import {
  GlyphClose,
  GlyphMax,
  GlyphMin,
  IconBin,
  IconCertificate,
  IconComputer,
  IconDocText,
  IconFlag,
  IconFolder,
  IconMail,
  IconPower,
  IconSpeaker,
} from "./icons";
import {
  closingLine,
  certifications,
  education,
  experience,
  links,
  projects,
  profile,
  spec,
} from "../../content/profile";

type WinId = "computer" | "about" | "journey" | "projects" | "certs" | "contact" | "bin";

type WinState = {
  open: boolean;
  min: boolean;
  max: boolean;
  z: number;
  x: number;
  y: number;
};

type WinMeta = {
  title: string;
  icon: ReactNode;
  w: number;
  h: number;
  x: number;
  y: number;
  status: string;
};

const WINDOWS: Record<WinId, WinMeta> = {
  computer: {
    title: "My Computer",
    icon: <IconComputer size={16} />,
    w: 420,
    h: 320,
    x: 118,
    y: 46,
    status: "My Computer — 7 object(s)",
  },
  about: {
    title: "About Me.txt - Notepad",
    icon: <IconDocText size={16} />,
    w: 560,
    h: 430,
    x: 168,
    y: 38,
    status: "About Me.txt — 1.2 KB",
  },
  journey: {
    title: "My Journey",
    icon: <IconFolder size={16} />,
    w: 600,
    h: 450,
    x: 208,
    y: 58,
    status: "My Journey — 4 object(s)",
  },
  projects: {
    title: "Projects",
    icon: <IconFolder size={16} />,
    w: 580,
    h: 420,
    x: 248,
    y: 78,
    status: "Projects — 3 object(s)",
  },
  certs: {
    title: "Certificates",
    icon: <IconCertificate size={16} />,
    w: 560,
    h: 430,
    x: 188,
    y: 96,
    status: "Certificates — 5 object(s)",
  },
  contact: {
    title: "Contact",
    icon: <IconMail size={16} />,
    w: 480,
    h: 340,
    x: 288,
    y: 116,
    status: "Contact — ready",
  },
  bin: {
    title: "Recycle Bin",
    icon: <IconBin size={16} />,
    w: 340,
    h: 240,
    x: 328,
    y: 140,
    status: "Recycle Bin — 0 object(s)",
  },
};

const DESKTOP_ICONS: { id: WinId; label: string; icon: ReactNode }[] = [
  { id: "computer", label: "My Computer", icon: <IconComputer size={32} /> },
  { id: "about", label: "About Me", icon: <IconDocText size={32} /> },
  { id: "journey", label: "My Journey", icon: <IconFolder size={32} /> },
  { id: "projects", label: "Projects", icon: <IconFolder size={32} /> },
  { id: "certs", label: "Certificates", icon: <IconCertificate size={32} /> },
  { id: "contact", label: "Contact", icon: <IconMail size={32} /> },
  { id: "bin", label: "Recycle Bin", icon: <IconBin size={32} /> },
];

const ORDER: WinId[] = ["about", "computer", "journey", "projects", "certs", "contact", "bin"];

/** Keep a window inside the viewport whatever the screen size. */
function fitPos(id: WinId, x: number, y: number) {
  const meta = WINDOWS[id];
  const w = Math.min(meta.w, window.innerWidth - 12);
  const h = Math.min(meta.h, window.innerHeight - 44);
  return {
    x: Math.max(2, Math.min(x, window.innerWidth - w - 6)),
    y: Math.max(2, Math.min(y, window.innerHeight - h - 36)),
  };
}

function initialWindows(): Record<WinId, WinState> {
  const out = {} as Record<WinId, WinState>;
  ORDER.forEach((id, i) => {
    out[id] = {
      open: id === "about", // the desktop opens on About Me
      min: false,
      max: false,
      z: 10 + i,
      ...fitPos(id, WINDOWS[id].x, WINDOWS[id].y),
    };
  });
  return out;
}

export default function Win95App() {
  const [wins, setWins] = useState<Record<WinId, WinState>>(initialWindows);
  const [selected, setSelected] = useState<WinId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [shutdown, setShutdown] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  );
  const zRef = useRef(20);
  const dragRef = useRef<{ id: WinId; dx: number; dy: number } | null>(null);

  const coarse = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  /* teal wallpaper lives on <body> only while this app is mounted */
  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#008080";
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(
      () =>
        setClock(
          new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          }),
        ),
      15000,
    );
    return () => window.clearInterval(id);
  }, []);

  const focus = (id: WinId) => {
    zRef.current += 1;
    const z = zRef.current;
    setWins((p) => ({ ...p, [id]: { ...p[id], z } }));
  };

  const openWin = (id: WinId) => {
    zRef.current += 1;
    const z = zRef.current;
    setWins((p) => {
      const w = p[id];
      const pos = w.open ? { x: w.x, y: w.y } : fitPos(id, w.x, w.y);
      return { ...p, [id]: { ...w, ...pos, open: true, min: false, z } };
    });
    setStartOpen(false);
  };

  const closeWin = (id: WinId) =>
    setWins((p) => ({ ...p, [id]: { ...p[id], open: false, min: false, max: false } }));

  const minimize = (id: WinId) =>
    setWins((p) => ({ ...p, [id]: { ...p[id], min: true } }));

  const toggleMax = (id: WinId) =>
    setWins((p) => ({ ...p, [id]: { ...p[id], max: !p[id].max } }));

  /* ---- dragging a window by its title bar ----
     Listeners live on window (not pointer capture) so the title-bar buttons
     keep receiving their own clicks. */
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const maxX = Math.max(0, window.innerWidth - 90);
      const maxY = Math.max(0, window.innerHeight - 70);
      const x = Math.min(Math.max(0, e.clientX - d.dx), maxX);
      const y = Math.min(Math.max(0, e.clientY - d.dy), maxY);
      setWins((p) => ({ ...p, [d.id]: { ...p[d.id], x, y } }));
    };
    const up = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const onDragStart = (e: ReactPointerEvent<HTMLDivElement>, id: WinId) => {
    if (wins[id].max) return;
    if ((e.target as HTMLElement).closest("button")) return;
    focus(id);
    dragRef.current = {
      id,
      dx: e.clientX - wins[id].x,
      dy: e.clientY - wins[id].y,
    };
  };

  const anyOpen = ORDER.some((id) => wins[id].open);
  const activeId = ORDER.reduce<WinId | null>((acc, id) => {
    if (!wins[id].open || wins[id].min) return acc;
    return acc === null || wins[id].z > wins[acc].z ? id : acc;
  }, null);

  return (
    <div
      className="w95-root"
      onPointerDown={() => {
        setStartOpen(false);
        setSelected(null);
      }}
    >
      {/* ---------------- desktop shortcuts ---------------- */}
      <div
        style={{
          position: "absolute",
          left: 8,
          top: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 6,
        }}
      >
        {DESKTOP_ICONS.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`w95-icon${selected === d.id ? " is-selected" : ""}`}
            onClick={() => (coarse ? openWin(d.id) : setSelected(d.id))}
            onDoubleClick={() => openWin(d.id)}
          >
            {d.icon}
            <span className="w95-icon-label">{d.label}</span>
          </button>
        ))}
      </div>

      {!anyOpen && (
        <p
          style={{
            position: "absolute",
            left: 16,
            bottom: 46,
            color: "#ffffff",
            fontSize: 11,
            textShadow: "1px 1px 1px rgba(0,0,0,0.55)",
          }}
        >
          Double-click an icon to open a window.
        </p>
      )}

      {/* ---------------- windows ---------------- */}
      {ORDER.map((id) => {
        const w = wins[id];
        const meta = WINDOWS[id];
        if (!w.open) return null;
        return (
          <div
            key={id}
            className={`w95-window${id === activeId ? "" : " is-inactive"}`}
            style={
              w.max
                ? {
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "calc(100% - 30px)",
                    zIndex: w.z,
                    display: w.min ? "none" : undefined,
                  }
                : {
                    left: w.x,
                    top: w.y,
                    width: meta.w,
                    height: meta.h,
                    maxWidth: "calc(100vw - 12px)",
                    maxHeight: "calc(100vh - 44px)",
                    zIndex: w.z,
                    display: w.min ? "none" : undefined,
                  }
            }
            onPointerDown={() => focus(id)}
          >
            <div
              className="w95-titlebar"
              onPointerDown={(e) => onDragStart(e, id)}
              onDoubleClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                toggleMax(id);
              }}
            >
              <span className="w95-titlebar-icon">{meta.icon}</span>
              <span className="w95-titlebar-text">{meta.title}</span>
              <span style={{ marginLeft: "auto", display: "flex" }}>
                <button
                  type="button"
                  className="w95-title-btn"
                  aria-label={`Minimize ${meta.title}`}
                  onClick={() => minimize(id)}
                >
                  <GlyphMin />
                </button>
                <button
                  type="button"
                  className="w95-title-btn"
                  aria-label={`Maximize ${meta.title}`}
                  onClick={() => toggleMax(id)}
                >
                  <GlyphMax />
                </button>
                <button
                  type="button"
                  className="w95-title-btn"
                  aria-label={`Close ${meta.title}`}
                  onClick={() => closeWin(id)}
                >
                  <GlyphClose />
                </button>
              </span>
            </div>

            <div className="w95-menubar">
              {["File", "Edit", "View", "Help"].map((m) => (
                <button key={m} type="button" className="w95-menu-item">
                  {m}
                </button>
              ))}
            </div>

            <div className="w95-content">{contentFor(id)}</div>

            <div className="w95-statusbar">
              <span className="w95-status-cell" style={{ flex: 1 }}>
                {meta.status}
              </span>
              <span className="w95-status-cell">Ln 1, Col 1</span>
            </div>
          </div>
        );
      })}

      {/* ---------------- start menu ---------------- */}
      {startOpen && (
        <div className="w95-startmenu">
          <div className="w95-start-banner">
            <span>Windows 95</span>
          </div>
          <div className="w95-start-list">
            <button
              type="button"
              className="w95-start-item"
              onClick={() => openWin("computer")}
            >
              <IconComputer size={24} />
              <strong>My Computer</strong>
            </button>
            <div className="w95-sep" />
            {(
              [
                ["about", "About Me", <IconDocText key="a" size={24} />],
                ["journey", "My Journey", <IconFolder key="j" size={24} />],
                ["projects", "Projects", <IconFolder key="p" size={24} />],
                ["certs", "Certificates", <IconCertificate key="c" size={24} />],
                ["contact", "Contact", <IconMail key="m" size={24} />],
              ] as [WinId, string, ReactNode][]
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                className="w95-start-item"
                onClick={() => openWin(id)}
              >
                {icon}
                {label}
              </button>
            ))}
            <div className="w95-sep" />
            <button
              type="button"
              className="w95-start-item"
              onClick={() => {
                setStartOpen(false);
                setShutdown(true);
              }}
            >
              <IconPower size={24} />
              Shut Down…
            </button>
          </div>
        </div>
      )}

      {/* ---------------- taskbar ---------------- */}
      <div className="w95-taskbar">
        <button
          type="button"
          className={`w95-start-btn${startOpen ? " is-open" : ""}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setStartOpen((v) => !v)}
          aria-expanded={startOpen}
        >
          <IconFlag size={18} />
          <span>Start</span>
        </button>
        <div style={{ display: "flex", gap: 4, flex: 1, overflow: "hidden" }}>
          {ORDER.filter((id) => wins[id].open).map((id) => (
            <button
              key={id}
              type="button"
              className={`w95-task-btn${id === activeId ? " is-active" : ""}`}
              onClick={() => {
                if (wins[id].min) {
                  openWin(id);
                } else if (id === activeId) {
                  minimize(id);
                } else {
                  focus(id);
                }
              }}
            >
              {WINDOWS[id].icon}
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {WINDOWS[id].title}
              </span>
            </button>
          ))}
        </div>
        <div className="w95-tray">
          <IconSpeaker size={16} />
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{clock}</span>
        </div>
      </div>

      {/* ---------------- shut down ---------------- */}
      {shutdown && (
        <div
          className="w95-shutdown"
          role="button"
          tabIndex={0}
          onClick={() => setShutdown(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setShutdown(false);
          }}
        >
          <div>
            <p>
              It&apos;s now safe to turn off
              <br />
              your computer.
            </p>
            <p
              style={{
                marginTop: 26,
                color: "#8a8a8a",
                fontFamily: "Tahoma, sans-serif",
                fontSize: 12,
                lineHeight: 1.6,
              }}
            >
              Click anywhere to come back.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Window contents — the portfolio itself                             */
/* ------------------------------------------------------------------ */

function contentFor(id: WinId): ReactNode {
  switch (id) {
    case "computer":
      return (
        <>
          <h2>My Computer</h2>
          <p>
            System properties for this machine. Everything below is what I
            actually work with.
          </p>
          <dl>
            {spec.map(([k, v]) => (
              <div className="w95-prop" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      );

    case "about":
      return (
        <>
          <h2>About Me</h2>
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h3>System properties</h3>
          <dl>
            {spec.map(([k, v]) => (
              <div className="w95-prop" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      );

    case "journey":
      return (
        <>
          <h2>My Journey</h2>
          <h3>Experience</h3>
          {experience.map((r) => (
            <div key={`${r.company}-${r.role}`}>
              <p>
                <strong>{r.company}</strong> — {r.role}{" "}
                <span style={{ color: "#777" }}>({r.period})</span>
              </p>
              <ul>
                {r.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
          <h3>Education</h3>
          <p>
            <strong>{education.school}</strong>
            <br />
            {education.degree}
            <br />
            {education.detail}
          </p>
        </>
      );

    case "projects":
      return (
        <>
          <h2>Projects</h2>
          {projects.map((p) => (
            <a
              className="w95-row"
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noreferrer"
            >
              <IconFolder size={28} />
              <span style={{ minWidth: 0 }}>
                <span className="w95-row-title">{p.name}</span>
                <div className="w95-row-meta">{p.blurb}</div>
                <div>
                  {p.tags.map((t) => (
                    <span className="w95-chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </span>
            </a>
          ))}
        </>
      );

    case "certs":
      return (
        <>
          <h2>Certificates</h2>
          {certifications.map((c, i) => (
            <a
              className="w95-row"
              key={c.name}
              href={c.href}
              target="_blank"
              rel="noreferrer"
            >
              <IconCertificate size={26} />
              <span style={{ minWidth: 0 }}>
                <span className="w95-row-title">
                  {String(i + 1).padStart(2, "0")}. {c.name}
                </span>
                <div className="w95-row-meta">{c.issuer}</div>
              </span>
            </a>
          ))}
        </>
      );

    case "contact":
      return (
        <>
          <h2>Contact</h2>
          <p>{closingLine}</p>
          <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a
              className="w95-btn"
              href={links.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a className="w95-btn" href={links.email}>
              Email
            </a>
            <a
              className="w95-btn"
              href={links.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </p>
          <h3>Details</h3>
          <dl>
            <div className="w95-prop">
              <dt>Email</dt>
              <dd>{links.emailPlain}</dd>
            </div>
            <div className="w95-prop">
              <dt>LinkedIn</dt>
              <dd>{links.linkedinHandle}</dd>
            </div>
            <div className="w95-prop">
              <dt>GitHub</dt>
              <dd>{links.githubHandle}</dd>
            </div>
          </dl>
        </>
      );

    case "bin":
    default:
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            height: "100%",
            paddingTop: 24,
          }}
        >
          <IconBin size={56} />
          <p style={{ color: "#555", fontSize: 12 }}>This folder is empty.</p>
        </div>
      );
  }
}
