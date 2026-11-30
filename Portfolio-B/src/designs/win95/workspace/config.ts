/**
 * Portfolio-B — Windows 95 immersive workspace config.
 *
 * Scroll progress [0..1] drives camera position / lookAt via CSS 3D
 * transforms. No Three.js — pure DOM / CSS for the lightweight version.
 *
 * Scenes:
 *  monitor → computer → table → project files → certifications
 */
export type Vec3 = [number, number, number];

export type CameraKeyframe = {
  pos: Vec3;   // [x, y, z] in world / stage units
  lookAt: Vec3;
  fov: number; // CSS perspective
};

export type SceneId = "monitor" | "computer" | "table" | "projects" | "certifications";

export type SceneConfig = {
  id: SceneId;
  label: string;
  range: [number, number]; // scroll progress range
  camera: CameraKeyframe;
};

export const WORKSPACE = {
  /** total vertical scroll in px that maps to progress 0..1 */
  totalHeightPx: 4400,

  scenes: [
    { id: "monitor",  label: "Monitor",  range: [0,    0.16], camera: { pos: [0,    80, 300], lookAt: [0, 0, 280], fov: 42 } },
    { id: "computer", label: "Computer", range: [0.16,  0.38], camera: { pos: [30,   30, 260], lookAt: [15, -20, 0],   fov: 48 } },
    { id: "table",    label: "Table",    range: [0.38,  0.62], camera: { pos: [60,   0,  230], lookAt: [25, -50, -10], fov: 55 } },
    { id: "projects", label: "Projects", range: [0.62,  0.82], camera: { pos: [90,  -30, 200], lookAt: [40, -70,  15], fov: 62 } },
    { id: "certifications", label: "Certifications", range: [0.82,  1],   camera: { pos: [120,  -10, 180], lookAt: [50, -80, -5],  fov: 65 } },
  ] as SceneConfig[],
} as const;

export function sceneAt(progress: number): SceneConfig {
  const p = Math.min(1, Math.max(0, progress));
  for (const s of WORKSPACE.scenes) {
    if (p >= s.range[0] && p <= s.range[1]) return s;
  }
  return WORKSPACE.scenes[WORKSPACE.scenes.length - 1];
}

export function localProgress(progress: number, scene: SceneConfig): number {
  const [a, b] = scene.range;
  return b > a ? Math.min(1, Math.max(0, (progress - a) / (b - a))) : 0;
}
