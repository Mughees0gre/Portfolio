/**
 * Terminal sound engine — Web Audio API only, no audio files.
 *
 *  • one shared AudioContext, created and resumed on the first user gesture
 *    (browsers refuse to start audio before that; nothing plays until then)
 *  • short square-wave blips, ~25–40 ms, fast attack/decay, gain 0.04–0.08
 *  • pitch jittered per key so it sounds like a real mechanical/terminal board
 *  • distinct voices: Enter = longer, higher confirm; Backspace = lower;
 *    error = low double buzz
 *  • `playKey` is throttled so held-key auto-repeat cannot machine-gun it
 *  • mute is persisted in localStorage (wrapped in try/catch — private mode)
 *
 * Public surface: playKey(kind), setMuted(bool), isMuted(), toggleMuted()
 */

export type KeyKind = "key" | "enter" | "backspace" | "error";

const STORAGE_KEY = "portfolio-a-terminal-sound";
const MIN_GAP_MS = 25;

let ctx: AudioContext | null = null;
let muted = false;
let lastPlayed = 0;

/* ------------------------------------------------------------------ */
/*  Mute state                                                         */
/* ------------------------------------------------------------------ */

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "off" : "on");
  } catch {
    /* storage may be blocked; the in-memory value still applies */
  }
}

export function toggleMuted() {
  setMuted(!muted);
  return muted;
}

/** Read the stored preference. Default is ON (sound enabled). */
export function loadMutedPreference(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    muted = stored === "off";
  } catch {
    muted = false;
  }
  return muted;
}

/* ------------------------------------------------------------------ */
/*  Audio graph                                                        */
/* ------------------------------------------------------------------ */

function ensureContext(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor =
    typeof window !== "undefined"
      ? window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }
  // A context created outside a gesture starts suspended — resume it the next
  // time the user presses a key (which is itself a gesture).
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  return ctx;
}

/**
 * Call from a real user gesture (pointerdown / keydown) so the context can
 * start. Safe to call repeatedly.
 */
export function unlockAudio() {
  const c = ensureContext();
  if (c && c.state !== "running") void c.resume().catch(() => {});
}

/** One blip: square wave, fast attack, exponential decay. */
function blip(
  c: AudioContext,
  freq: number,
  durationMs: number,
  gainPeak: number,
  startAt: number,
) {
  const start = startAt;
  const dur = durationMs / 1000;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();

  osc.type = "square";
  osc.frequency.setValueAtTime(freq, start);

  // gentle low-pass so square waves aren't harsh on laptop speakers
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(Math.min(freq * 4, 6000), start);

  // ~3 ms attack, quick exponential decay to near-silence
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);

  osc.start(start);
  osc.stop(start + dur + 0.01);
}

/* ------------------------------------------------------------------ */
/*  playKey                                                            */
/* ------------------------------------------------------------------ */

export function playKey(kind: KeyKind = "key") {
  if (muted) return;

  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (now - lastPlayed < MIN_GAP_MS) return; // held-key auto-repeat guard
  lastPlayed = now;

  const c = ensureContext();
  if (!c || c.state !== "running") return; // no sound before the first gesture

  const t = c.currentTime + 0.001;
  const jitter = 700 + Math.random() * 400; // 700–1100 Hz base band
  const peak = 0.04 + Math.random() * 0.04; // 0.04–0.08

  switch (kind) {
    case "enter":
      // confirm: slightly higher and longer
      blip(c, jitter + 240, 55, peak, t);
      blip(c, jitter + 340, 32, peak * 0.55, t + 0.055);
      break;

    case "backspace":
      // lower, duller
      blip(c, jitter * 0.55, 34, peak, t);
      break;

    case "error":
      // low double buzz
      blip(c, 150, 38, peak * 0.9, t);
      blip(c, 120, 38, peak * 0.9, t + 0.075);
      break;

    default:
      // ordinary keypress: 25–40 ms
      blip(c, jitter, 25 + Math.random() * 15, peak, t);
      break;
  }
}
