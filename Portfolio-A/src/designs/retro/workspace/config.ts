/**
 * Single source of truth for the workspace scroll choreography.
 *
 * Tune pacing here — no component changes needed. Each scene has a scroll
 * range in [0..1] and a camera keyframe (position, lookAt, fov).
 *
 * IMPORTANT: the camera is interpolated *between consecutive keyframes*
 * across the whole timeline (see `cameraAt`). There is deliberately no
 * "snap to the scene's camera and wait" behaviour, which used to leave a
 * dead scroll interval at the tail of every scene — most visibly between
 * Certifications and the hand-off.
 */

export type Vec3 = [number, number, number];

export type CameraKeyframe = {
  /** camera position in world units */
  pos: Vec3;
  /** point the camera looks at */
  lookAt: Vec3;
  /** field of view in degrees */
  fov: number;
};

export type SceneId =
  | "monitor"
  | "computer"
  | "table"
  | "projects"
  | "certifications";

export type SceneConfig = {
  id: SceneId;
  label: string;
  /** scroll progress window [start, end] in 0..1 */
  range: [number, number];
  camera: CameraKeyframe;
};

/** The CRT glass, in world units. Used to fit it to the viewport. */
export const SCREEN_BOX = { width: 96, height: 66, z: 23.4 };

/**
 * Camera distance *from the glass plane* at which the whole screen face plus a
 * margin fits the viewport, for a given vertical fov and aspect ratio. Fits
 * whichever dimension is tighter, so nothing is ever clipped.
 *
 * Note this is a distance, not a z coordinate: the glass sits at SCREEN_BOX.z,
 * so the camera z is `SCREEN_BOX.z + monitorCameraDistance(...)`.
 */
export function monitorCameraDistance(aspect: number, fov: number, margin = 1.1): number {
  const halfFov = (fov * Math.PI) / 360;
  const tan = Math.tan(halfFov);
  const zByHeight = SCREEN_BOX.height / (2 * tan);
  const zByWidth = aspect > 0 ? SCREEN_BOX.width / (2 * aspect * tan) : zByHeight;
  return Math.max(zByHeight, zByWidth) * margin;
}

/** Convenience: camera z that frames the screen face for this viewport. */
export function monitorCameraZ(aspect: number, fov: number, margin = 1.1): number {
  return SCREEN_BOX.z + monitorCameraDistance(aspect, fov, margin);
}

export const WORKSPACE = {
  /** scroll distance (viewport heights). Mobile overrides this. */
  scrollHeightVh: 500,
  mobileScrollHeightVh: 320,

  /**
   * Keyframe the camera must reach exactly at progress = 1. Scene 5's own
   * keyframe sits at 0.8, so without this the camera would freeze for the
   * whole last fifth of the scroll. This is a wide pull-back over the desk.
   */
  finalCamera: {
    pos: [-26, 142, 396],
    lookAt: [-12, -52, 34],
    fov: 64,
  } as CameraKeyframe,

  scenes: [
    {
      id: "monitor",
      label: "Monitor",
      range: [0, 0.18],
      /**
       * z here is only a starting value: the rig recomputes it from the
       * viewport aspect ratio via `monitorCameraZ` so the entire screen face
       * (plus a margin) is inside the frame at progress 0 on any window shape.
       */
      camera: { pos: [0, 0, 168], lookAt: [0, 0, 23], fov: 42 },
    },
    {
      id: "computer",
      label: "Computer",
      range: [0.18, 0.4],
      camera: { pos: [26, 22, 210], lookAt: [18, -18, 0], fov: 46 },
    },
    {
      id: "table",
      label: "Table",
      range: [0.4, 0.6],
      camera: { pos: [46, 96, 268], lookAt: [22, -62, -14], fov: 54 },
    },
    {
      id: "projects",
      label: "Project files",
      range: [0.6, 0.8],
      /**
       * Framed lower and slightly wider than the desk shot so all three files
       * sit fully above the fixed terminal bar with their labels readable,
       * while the whole CRT face stays in frame above them. Verified at
       * 1440×900 (file bottoms ≤ 810 px, bar starts ~840 px) and at 390×844.
       */
      camera: { pos: [104, 46, 252], lookAt: [46, -86, 26], fov: 56 },
    },
    {
      id: "certifications",
      label: "Certifications",
      range: [0.8, 1],
      camera: { pos: [-104, 66, 244], lookAt: [-42, -60, 16], fov: 58 },
    },
  ] as SceneConfig[],

  /**
   * Hand-off from the fixed 3D stage to the long-form DOM sections.
   *
   * `overlapVh` is how far the DOM layer is pulled up over the scroll spacer,
   * so the peach sheet starts rising into the viewport *while the camera is
   * still moving*. That overlap is what removes the empty frame between the
   * two layers.
   */
  handoff: {
    overlapVh: 60,
    /** stage opacity reaches 0 exactly when the sheet has covered the viewport */
    fadeFrom: 1,
  },

  /**
   * CRT screen emissive strength per scene. The far scenes keep a high floor so
   * typed text stays legible on the monitor from the pulled-back camera: the
   * screen is small in frame there, so dimming it made typing look broken.
   */
  screenGlow: {
    monitor: 1.35,
    computer: 1.3,
    table: 1.2,
    projects: 1.25,
    certifications: 1.25,
  } as Record<SceneId, number>,
} as const;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Smooth Hermite easing so keyframe joins have matching velocity. */
function smoothstep(t: number) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function mixKeyframe(a: CameraKeyframe, b: CameraKeyframe, t: number): CameraKeyframe {
  return {
    pos: [
      mix(a.pos[0], b.pos[0], t),
      mix(a.pos[1], b.pos[1], t),
      mix(a.pos[2], b.pos[2], t),
    ],
    lookAt: [
      mix(a.lookAt[0], b.lookAt[0], t),
      mix(a.lookAt[1], b.lookAt[1], t),
      mix(a.lookAt[2], b.lookAt[2], t),
    ],
    fov: mix(a.fov, b.fov, t),
  };
}

/**
 * Camera state for any progress in [0..1].
 *
 * Anchors are the scene keyframes at their range start, plus `finalCamera`
 * pinned at 1. Because segment i ends on anchor i+1 and segment i+1 starts on
 * anchor i+1, every boundary shares exact values — no jump, no dead interval.
 */
export function cameraAt(progress: number): CameraKeyframe {
  const p = clamp01(progress);
  const anchors: { at: number; camera: CameraKeyframe }[] = [
    ...WORKSPACE.scenes.map((s) => ({ at: s.range[0], camera: s.camera })),
    { at: 1, camera: WORKSPACE.finalCamera },
  ];

  for (let i = 0; i < anchors.length - 1; i++) {
    const from = anchors[i];
    const to = anchors[i + 1];
    if (p <= to.at) {
      const span = to.at - from.at;
      const t = span > 0 ? smoothstep((p - from.at) / span) : 1;
      return mixKeyframe(from.camera, to.camera, t);
    }
  }

  return anchors[anchors.length - 1].camera;
}

export function sceneAt(progress: number): SceneConfig {
  const p = clamp01(progress);
  for (const s of WORKSPACE.scenes) {
    if (p >= s.range[0] && p < s.range[1]) return s;
  }
  return WORKSPACE.scenes[WORKSPACE.scenes.length - 1];
}

/** Progress through the current scene, 0 at its start and 1 at its end. */
export function localProgress(progress: number, scene: SceneConfig): number {
  const [a, b] = scene.range;
  if (b - a <= 0) return 0;
  return clamp01((progress - a) / (b - a));
}

/**
 * Progress at which the DOM hand-off sheet has fully covered the viewport,
 * i.e. the earliest safe moment to unmount the canvas. Derived from the spacer
 * height so it stays correct on mobile (shorter spacer) too.
 */
export function handoffCoveredAt(scrollHeightVh: number): number {
  const usable = scrollHeightVh - 100; // spacer height minus one viewport
  if (usable <= 0) return 1.2;
  return (scrollHeightVh - WORKSPACE.handoff.overlapVh) / usable;
}

/**
 * Progress at which the hand-off sheet first enters the viewport — the end of
 * the immersive range. Keyboard capture stays on until exactly here.
 */
export function handoffStartsAt(scrollHeightVh: number): number {
  const usable = scrollHeightVh - 100;
  if (usable <= 0) return 0.85;
  return (scrollHeightVh - WORKSPACE.handoff.overlapVh - 100) / usable;
}
