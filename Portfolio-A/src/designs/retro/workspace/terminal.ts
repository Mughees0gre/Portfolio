/**
 * Terminal engine — the live shell rendered onto the CRT screen.
 *
 * Layout is fixed, like a real terminal that never spills out of the glass:
 *
 *   ┌──────────────────────────────┬───────────┐
 *   │ intro header (always)        │  portrait │
 *   ├──────────────────────────────┴───────────┤
 *   │ bounded log region — newest lines only   │
 *   └──────────────────────────────────────────┘
 *
 * The command registry is built from the content file so the terminal always
 * mirrors the site.
 */

import {
  certifications,
  education,
  experience,
  links,
  portrait,
  profile,
  projects,
} from "@/content/profile";

export type TerminalState = {
  /** Fixed intro lines, always visible at the top of the screen */
  header: string[];
  /** Bounded log lines, oldest first; the renderer keeps only the tail */
  lines: string[];
  input: string;
  /** cursor visible while true (blink toggled by the renderer) */
  cursorOn: boolean;
  /** maximum number of log lines kept in the buffer */
  maxLines: number;
};

export const PROMPT = "guest@mughees:~$";

/**
 * Intro block. Only facts that are actually known: the name, the university,
 * the programme and the semester. The boot banner deliberately does NOT end
 * with a fake `guest@mughees:~$ help` line — that used to make the first real
 * `help` echo look like it had been printed twice.
 */
const HEADER_LINES: string[] = [
  "Hi there, I'm Mughees.",
  `Software Engineering · ${education.detail.toLowerCase()}`,
  `· ${education.school}`,
  "· type `help` for the command list",
];

const BOOT: string[] = [
  "Mughees-OS 1.0 LTS  (tty1)",
  "",
  "Welcome to Mughees-OS 1.0 LTS",
  "->> scroll to pull the camera back through the workspace",
];

export function initialState(): TerminalState {
  return {
    header: [...HEADER_LINES],
    lines: [...BOOT],
    input: "",
    cursorOn: true,
    maxLines: 240,
  };
}

function wrap(text: string, width = 72): string[] {
  const out: string[] = [];
  for (const raw of text.split("\n")) {
    if (raw.length <= width) {
      out.push(raw);
      continue;
    }
    let rest = raw;
    while (rest.length > width) {
      let cut = rest.lastIndexOf(" ", width);
      if (cut < width * 0.5) cut = width;
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut).replace(/^\s+/, "");
    }
    out.push(rest);
  }
  return out;
}

export const COMMANDS: Record<string, { description: string; run: () => string[] }> = {
  help: {
    description: "list available commands",
    run: () => [
      "Available commands:",
      "  about        who I am",
      "  journey      experience & education",
      "  projects     what I've built",
      "  certs        certifications & academics",
      "  contact      how to reach me",
      "  clear        clear the screen",
      "  scroll       hand off to the scroll narrative",
      "",
      "Tip: scrolling also moves the camera back through the workspace.",
    ],
  },
  about: {
    description: "who I am",
    run: () => [
      `NAME     ${profile.name}`,
      `SCHOOL   ${profile.university}`,
      `DEGREE   ${education.degree}`,
      `SEMESTER ${education.detail}`,
      `FOCUS    ${profile.focus}`,
      "",
      ...profile.about,
    ],
  },
  journey: {
    description: "experience & education",
    run: () => {
      const out: string[] = ["EXPERIENCE", ""];
      if (!experience.length) out.push("Nothing listed yet", "");
      for (const r of experience) {
        out.push(`${r.period}  ${r.company}`);
        out.push(`         ${r.role}`);
        for (const b of r.bullets) out.push(`         - ${b}`);
        out.push("");
      }
      out.push("EDUCATION", "");
      out.push(education.school);
      out.push(education.degree);
      out.push(education.detail);
      return out;
    },
  },
  projects: {
    description: "what I've built",
    run: () => {
      const out: string[] = ["PROJECTS", ""];
      projects.forEach((p, i) => {
        out.push(`${String(i + 1).padStart(2, "0")}  ${p.name}`);
        out.push(`    file: ${p.file}`);
        out.push(`    ${p.blurb}`);
        out.push(`    tech: ${p.tags.join(", ")}`);
        out.push(`    link: ${p.href}`);
        out.push("");
      });
      return out;
    },
  },
  certs: {
    description: "certifications & academics",
    run: () => {
      const out: string[] = ["CERTIFICATIONS", ""];
      if (certifications.length === 0) {
        out.push("No certifications yet", "");
      } else {
        certifications.forEach((c, i) => {
          out.push(`${String(i + 1).padStart(2, "0")}  ${c.name}`);
          out.push(`    ${c.issuer}`);
          out.push(`    ${c.href}`);
        });
        out.push("");
      }
      out.push("ACADEMIC", "");
      out.push(`name      ${profile.name}`);
      out.push(`school    ${education.school}`);
      out.push(`programme ${education.degree}`);
      out.push(`semester  ${education.detail}`);
      return out;
    },
  },
  contact: {
    description: "how to reach me",
    run: () => [
      "CONTACT",
      "",
      `email     ${links.emailPlain}`,
      `linkedin  ${links.linkedin}`,
      `github    ${links.github}`,
      "",
      "Ping me before my context window expires.",
    ],
  },
};

export type CommandResult = {
  state: TerminalState;
  /** set when the command wants to hand off to scrolling */
  scrollTo?: number;
  /** false when the command was not recognised (drives the error buzz) */
  ok?: boolean;
};

/** Append to the log and keep only the newest `maxLines` entries. */
function appendLines(state: TerminalState, extra: string[]): string[] {
  const next = [...state.lines, ...extra];
  return next.length > state.maxLines ? next.slice(next.length - state.maxLines) : next;
}

export function runCommand(state: TerminalState, raw: string): CommandResult {
  const cmd = raw.trim().toLowerCase();
  const echoed = `${PROMPT} ${raw}`;
  const base = { header: state.header, input: "", cursorOn: true, maxLines: state.maxLines };

  if (cmd === "clear") {
    return { state: { ...base, lines: [`${PROMPT} clear`] }, ok: true };
  }

  if (cmd === "scroll") {
    return {
      state: { ...base, lines: appendLines(state, [echoed, "handing off to scroll...", ""]) },
      scrollTo: 0.22,
      ok: true,
    };
  }

  if (!cmd) {
    return { state: { ...base, lines: appendLines(state, [echoed]) }, ok: true };
  }

  const entry = COMMANDS[cmd];
  const body = entry
    ? entry.run().flatMap((line) => wrap(line))
    : [`bash: ${cmd}: command not found`, `type "help" for the command list`, ""];

  return { state: { ...base, lines: appendLines(state, [echoed, ...body]) }, ok: Boolean(entry) };
}

/* ------------------------------------------------------------------ */
/*  Portrait — pixelated amber duotone                                */
/* ------------------------------------------------------------------ */

/**
 * `import.meta.glob` resolves the file at build time when it exists and yields
 * an empty object when it does not, so a missing photo can never break the
 * build — it just falls back to the marked placeholder.
 */
const portraitModules = import.meta.glob("../../../assets/portrait*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const PORTRAIT_SRC: string | null =
  portraitModules[`/src/assets/${portrait.split("/").pop()}`] ??
  Object.values(portraitModules)[0] ??
  null;

const PORTRAIT_COLS = 56;
const PORTRAIT_ROWS = 72;

/** amber ramp, dark → bright */
const AMBER_RAMP = ["#150c04", "#3d1f05", "#7a3f07", "#b96a12", "#f5a742"];

let portraitCanvas: HTMLCanvasElement | null = null;
let portraitState: "idle" | "loading" | "ready" | "missing" = "idle";

function bayer4(x: number, y: number): number {
  const m = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  return m[y % 4][x % 4] / 16;
}

/** Cover-fit crop (head and shoulders, biased to the top), then duotone. */
function quantizePortrait(img: HTMLImageElement): HTMLCanvasElement | null {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (!sw || !sh) return null;

  const scale = Math.max(PORTRAIT_COLS / sw, PORTRAIT_ROWS / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  // centre horizontally, bias vertically toward the head
  const dx = (PORTRAIT_COLS - dw) / 2;
  const dy = (PORTRAIT_ROWS - dh) * 0.3;

  const small = document.createElement("canvas");
  small.width = PORTRAIT_COLS;
  small.height = PORTRAIT_ROWS;
  const sctx = small.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(img, dx, dy, dw, dh);

  const data = sctx.getImageData(0, 0, PORTRAIT_COLS, PORTRAIT_ROWS);
  const px = data.data;
  for (let y = 0; y < PORTRAIT_ROWS; y++) {
    for (let x = 0; x < PORTRAIT_COLS; x++) {
      const i = (y * PORTRAIT_COLS + x) * 4;
      const lum = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
      // ordered dither, then posterize onto the 5-step amber ramp
      const v = Math.min(0.999, Math.max(0, lum + (bayer4(x, y) - 0.5) * 0.22));
      const step = Math.floor(v * AMBER_RAMP.length);
      const hex = AMBER_RAMP[Math.min(AMBER_RAMP.length - 1, step)];
      px[i] = parseInt(hex.slice(1, 3), 16);
      px[i + 1] = parseInt(hex.slice(3, 5), 16);
      px[i + 2] = parseInt(hex.slice(5, 7), 16);
      px[i + 3] = 255;
    }
  }
  sctx.putImageData(data, 0, 0);

  // pre-upscaled with nearest-neighbour so the pixels stay crisp at any size
  const big = document.createElement("canvas");
  big.width = PORTRAIT_COLS * 4;
  big.height = PORTRAIT_ROWS * 4;
  const bctx = big.getContext("2d");
  if (!bctx) return small;
  bctx.imageSmoothingEnabled = false;
  bctx.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

function ensurePortrait() {
  if (portraitState !== "idle") return;
  if (!PORTRAIT_SRC || typeof document === "undefined") {
    portraitState = "missing";
    return;
  }
  portraitState = "loading";
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    portraitCanvas = quantizePortrait(img);
    portraitState = portraitCanvas ? "ready" : "missing";
  };
  img.onerror = () => {
    portraitState = "missing";
  };
  img.src = PORTRAIT_SRC;
}

function drawPlaceholderPortrait(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = "#120b06";
  ctx.fillRect(x, y, w, h);

  // head + shoulders silhouette
  ctx.fillStyle = "#2a1a0b";
  const headR = Math.min(w, h) * 0.17;
  const cx = x + w / 2;
  const cy = y + h * 0.36;
  ctx.beginPath();
  ctx.arc(cx, cy, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.86, w * 0.32, h * 0.3, 0, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = "#8a5a1c";
  ctx.font = `${Math.max(9, Math.round(w * 0.055))}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("[PLACEHOLDER: photo]", cx, y + h - Math.round(h * 0.06));
  ctx.textAlign = "start";
  ctx.textBaseline = "top";
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Canvas renderer — draws the terminal with CRT dressing            */
/* ------------------------------------------------------------------ */

const AMBER = "#ffb000";
const AMBER_DIM = "#b87300";
const BG = "#0b0705";

/**
 * Ink extents of the most recent draw, in canvas pixels. Exposed so the
 * verification script can assert that nothing written lands on or past the
 * glass edge instead of trusting a screenshot to be obvious.
 */
export const lastDrawBounds = { left: 0, right: 0, top: 0, bottom: 0, w: 0, h: 0 };

export function drawTerminal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: TerminalState,
  opts: { time: number; glow: number; narrow?: boolean },
) {
  const { time, narrow = false } = opts;
  ensurePortrait();

  const pad = Math.round(w * 0.045);
  const fontSize = Math.max(12, Math.round(w * 0.019));
  const lineH = Math.round(fontSize * 1.42);

  // background
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);

  // soft phosphor bloom
  const g = ctx.createRadialGradient(w * 0.3, h * 0.25, 0, w * 0.3, h * 0.25, w * 0.9);
  g.addColorStop(0, `rgba(255,150,0,${0.1 * opts.glow})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.font = `${fontSize}px "Courier New", ui-monospace, monospace`;
  ctx.textBaseline = "top";
  ctx.textAlign = "start";

  /*
   * Portrait placement.
   *  wide  → right of the intro text, tight to the right edge
   *  narrow (phones) → smaller, centred above the text
   */
  const pw = Math.round(w * (narrow ? 0.24 : 0.3));
  const ph = Math.round(pw / 0.78);
  const px = narrow ? Math.round((w - pw) / 2) : w - pad - pw;
  const py = pad;

  if (portraitState === "ready" && portraitCanvas) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(portraitCanvas, px, py, pw, ph);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    // thin frame
    ctx.strokeStyle = "rgba(255,176,0,0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  } else {
    drawPlaceholderPortrait(ctx, px, py, pw, ph);
    ctx.strokeStyle = "rgba(255,176,0,0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  }

  /* ---- intro header, wrapped to the free column ---- */
  const textColW = narrow ? w - pad * 2 : px - pad * 2;
  const charsPerLine = Math.max(18, Math.floor(textColW / (fontSize * 0.6)));
  let y = narrow ? py + ph + Math.round(lineH * 0.8) : pad;
  const textX = narrow ? pad : pad;
  const headerLines = state.header.flatMap((line) => wrap(line, charsPerLine));
  ctx.shadowColor = "rgba(255,160,0,0.5)";
  ctx.shadowBlur = Math.max(0, w * 0.005);
  let headerRight = 0;
  headerLines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? "#ffd27a" : AMBER;
    ctx.fillText(line, textX, y);
    headerRight = Math.max(headerRight, textX + ctx.measureText(line).width);
    y += lineH;
  });

  /* ---- log region: bounded, tail behaviour, full width below ---- */
  const logTop = Math.max(y, narrow ? 0 : py + ph) + Math.round(lineH * 0.7);
  const visible = Math.max(1, Math.floor((h - pad - logTop) / lineH));
  const lines = state.lines;
  const start = Math.max(0, lines.length - visible);
  const shown = lines.slice(start);

  ctx.font = `${fontSize}px "Courier New", ui-monospace, monospace`;
  let ly = logTop;
  lastDrawBounds.left = pad;
  lastDrawBounds.top = pad;
  lastDrawBounds.right = headerRight;
  lastDrawBounds.bottom = 0;
  lastDrawBounds.w = w;
  lastDrawBounds.h = h;

  const track = (text: string, atY: number) => {
    const right = pad + ctx.measureText(text).width;
    if (right > lastDrawBounds.right) lastDrawBounds.right = right;
    if (atY + fontSize > lastDrawBounds.bottom) lastDrawBounds.bottom = atY + fontSize;
  };

  shown.forEach((line, i) => {
    const isPrompt = line.startsWith(PROMPT);
    const isHeading = /^[A-Z][A-Z &/]{3,}$/.test(line.trim());
    ctx.fillStyle = isHeading ? "#ffd27a" : isPrompt ? AMBER : AMBER_DIM;
    ctx.fillText(line, pad, ly);
    track(line, ly);
    ly += lineH;
    if (start + i === lines.length - 1) {
      // current input line, always directly under the newest output
      const inputLine = `${PROMPT} ${state.input}`;
      ctx.fillStyle = AMBER;
      ctx.fillText(inputLine, pad, ly);
      track(inputLine, ly);
      const cw = ctx.measureText(inputLine).width;
      const blink = Math.floor(time * 2) % 2 === 0;
      if (state.cursorOn && blink && ly + fontSize <= h - pad * 0.5) {
        ctx.fillStyle = "#ffcf80";
        ctx.fillRect(pad + cw + 2, ly, fontSize * 0.55, fontSize);
        if (pad + cw + 2 + fontSize * 0.55 > lastDrawBounds.right) {
          lastDrawBounds.right = pad + cw + 2 + fontSize * 0.55;
        }
      }
    }
  });

  ctx.shadowBlur = 0;

  // scanlines
  ctx.fillStyle = "rgba(0,0,0,0.24)";
  const step = 3;
  for (let sy = 0; sy < h; sy += step) ctx.fillRect(0, sy, w, 1);

  // vignette
  const v = ctx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.25,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.75,
  );
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
