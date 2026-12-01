import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import { drawTerminal, lastDrawBounds, type TerminalState } from "./terminal";
import {
  WORKSPACE,
  SCREEN_BOX,
  cameraAt,
  monitorCameraZ,
  sceneAt,
  type SceneId,
} from "./config";
import { certifications, education, profile, projects } from "@/content/profile";

const TEX_W = 768;
const TEX_H = 576;

/* ------------------------------------------------------------------ */
/*  CRT screen texture                                                 */
/* ------------------------------------------------------------------ */

function useTerminalTexture(state: TerminalState, glow: number, narrow: boolean) {
  const canvas = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = TEX_W;
    c.height = TEX_H;
    return c;
  }, []);

  const texture = useMemo(() => {
    if (!canvas) return null;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [canvas]);

  const acc = useRef(0);
  const lastKey = useRef<string>("");

  useFrame((_, delta) => {
    if (!canvas || !texture) return;
    acc.current += delta;

    /*
     * Redraw immediately on any terminal change (typed character, new output,
     * clear) and otherwise at ~7 fps for the blinking cursor. The screen mesh
     * always renders this same texture in every scene, so text typed from the
     * pulled-back camera appears on the monitor without any scene gating.
     */
    const tail = state.lines[state.lines.length - 1] ?? "";
    const charKey = `${state.input}|${state.lines.length}|${tail}|${state.header.join("|")}|${glow}`;
    const force = charKey !== lastKey.current;
    if (!force && acc.current < 0.14) return;
    acc.current = 0;
    lastKey.current = charKey;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawTerminal(ctx, TEX_W, TEX_H, state, {
      time: performance.now() / 1000,
      glow,
      narrow,
    });
    texture.needsUpdate = true;
  });

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

/* ------------------------------------------------------------------ */
/*  Monitor                                                            */
/* ------------------------------------------------------------------ */

function Monitor({
  texture,
  glow,
}: {
  texture: THREE.CanvasTexture | null;
  glow: number;
}) {
  const screenMat = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    if (screenMat.current) {
      screenMat.current.emissiveIntensity = THREE.MathUtils.lerp(
        screenMat.current.emissiveIntensity,
        glow,
        0.08,
      );
    }
  });

  return (
    <group>
      {/* housing */}
      <RoundedBox args={[128, 96, 42]} radius={5} smoothness={4} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#e9e1d1"
          roughness={0.55}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.5}
        />
      </RoundedBox>

      {/* recessed bezel */}
      <RoundedBox args={[108, 78, 6]} radius={3} smoothness={4} position={[0, 0, 20]}>
        <meshStandardMaterial color="#1b1b1b" roughness={0.85} metalness={0.15} />
      </RoundedBox>

      {/* CRT glass */}
      <mesh position={[0, 0, 23.4]}>
        <planeGeometry args={[96, 66]} />
        <meshStandardMaterial
          ref={screenMat}
          map={texture ?? undefined}
          emissiveMap={texture ?? undefined}
          emissive="#ffb000"
          emissiveIntensity={glow}
          roughness={0.35}
          metalness={0}
          toneMapped={false}
        />
      </mesh>

      {/* glass sheen */}
      <mesh position={[0, 0, 23.5]}>
        <planeGeometry args={[96, 66]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.035} />
      </mesh>

      {/* power LED */}
      <mesh position={[42, -32, 23.6]}>
        <circleGeometry args={[1.1, 16]} />
        <meshBasicMaterial color="#7dff9b" toneMapped={false} />
      </mesh>

      {/* neck + base */}
      <mesh position={[0, -56, 0]}>
        <cylinderGeometry args={[16, 22, 18, 20]} />
        <meshStandardMaterial color="#d9d0bd" roughness={0.6} />
      </mesh>
      <RoundedBox args={[136, 14, 62]} radius={3} smoothness={4} position={[0, -68, 6]} castShadow receiveShadow>
        <meshStandardMaterial color="#ddd4c1" roughness={0.6} metalness={0.05} />
      </RoundedBox>

      {/* two floppy slots */}
      {[-26, 26].map((x) => (
        <group key={x} position={[x, -68, 36]}>
          <mesh>
            <boxGeometry args={[16, 5, 3]} />
            <meshStandardMaterial color="#191919" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0, 1.7]}>
            <boxGeometry args={[10, 1.6, 0.6]} />
            <meshStandardMaterial color="#0b0b0b" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Keyboard                                                           */
/* ------------------------------------------------------------------ */

function Keyboard({ position }: { position: [number, number, number] }) {
  const rows = [10, 9, 9, 8];
  const keySize = 6.4;
  const gap = 1.2;

  const keys = useMemo(() => {
    const out: { x: number; z: number; w: number }[] = [];
    let z = 0;
    rows.forEach((count, r) => {
      const rowWidth = count * keySize + (count - 1) * gap;
      for (let i = 0; i < count; i++) {
        const w = r === 3 && i === 7 ? keySize * 2.4 : keySize;
        out.push({
          x: -rowWidth / 2 + i * (keySize + gap) + w / 2,
          z,
          w,
        });
      }
      z += keySize + gap;
    });
    return out;
  }, []);

  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <RoundedBox args={[82, 40, 5]} radius={2} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#f2efe6" roughness={0.7} metalness={0.02} />
      </RoundedBox>
      {keys.map((k, i) => (
        <mesh key={i} position={[k.x, k.z - 15, 3]} castShadow>
          <boxGeometry args={[k.w, keySize, 2.6]} />
          <meshStandardMaterial color="#2b2b30" roughness={0.75} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Project files — floppy objects on the table                        */
/* ------------------------------------------------------------------ */

/**
 * Project-file layout.
 *
 * All three sit flat on the open tabletop in a single evenly spaced row,
 * well in front of the keyboard and clear of the monitor base. They share one
 * size, one height and one small identical tilt; only the label text differs.
 */
export const PROJECT_SLOTS: [number, number, number][] = [
  [22, -77.1, 132],
  [76, -77.1, 132],
  [130, -77.1, 132],
];
export const PROJECT_TILT = -0.1;

/** footprint half-extent of one flat floppy (30×30 box plus tilt slack) */
const PROJECT_HALF = 16;

/** world-space footprints of the things the files must stay away from */
const KEYBOARD_BOX = { x0: 11, x1: 93, z0: 46, z1: 86 };
const MONITOR_BASE_BOX = { x0: -68, x1: 68, z0: -25, z1: 37 };

type Rect = { x0: number; x1: number; z0: number; z1: number };

function gapBetween(a: Rect, b: Rect): number {
  const dx = Math.max(a.x0 - b.x1, b.x0 - a.x1);
  const dz = Math.max(a.z0 - b.z1, b.z0 - a.z1);
  if (dx <= 0 && dz <= 0) return -Math.min(-dx, -dz); // overlapping
  return Math.max(dx, dz);
}

/**
 * Dev-only sanity check: no project file may intersect the keyboard, the
 * monitor base or another file, and every gap must be at least 20 units.
 */
export function checkProjectLayout() {
  const rects: Rect[] = PROJECT_SLOTS.map(([x, , z]) => ({
    x0: x - PROJECT_HALF,
    x1: x + PROJECT_HALF,
    z0: z - PROJECT_HALF,
    z1: z + PROJECT_HALF,
  }));
  const neighbours: [string, Rect][] = [
    ["keyboard", KEYBOARD_BOX],
    ["monitor-base", MONITOR_BASE_BOX],
    ...rects.map((r, i) => [`file-${i + 1}`, r] as [string, Rect]),
  ];

  const checks: { a: string; b: string; gap: number; ok: boolean }[] = [];
  rects.forEach((r, i) => {
    neighbours.forEach(([name, box], j) => {
      // only compare each unordered pair once (files 0..n handled after)
      if (name.startsWith("file-") && j - 2 <= i) return;
      const gap = gapBetween(r, box);
      checks.push({ a: `file-${i + 1}`, b: name, gap: Math.round(gap * 10) / 10, ok: gap >= 20 });
    });
  });

  const ok = checks.every((c) => c.ok);
  return { ok, checks };
}

type ProjectFileProps = {
  position: [number, number, number];
  rotation: number;
  title: string;
  subtitle: string;
  onOpen: () => void;
  active: boolean;
};

function ProjectFile({ position, rotation, title, subtitle, onOpen, active }: ProjectFileProps) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const tex = labelTexture([`#${title}`, subtitle], {
    bg: "#ece3cf",
    fg: "#2f2a24",
    stripe: "#c8922f",
    w: 256,
    h: 256,
  });

  useFrame(({ clock }) => {
    const el = ref.current;
    if (!el) return;
    const target = hovered || active ? 4 : 0;
    el.position.y = THREE.MathUtils.lerp(el.position.y, position[1] + target, 0.14);
    el.position.x = position[0];
    el.position.z = position[2];
    // yaw only: all three share the exact same angle, plus a tiny lift wiggle
    // on the active one. Roll stays 0 so every file lies perfectly flat.
    el.rotation.y = rotation + (active ? Math.sin(clock.elapsedTime * 2) * 0.012 : 0);
    el.rotation.z = 0;
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, rotation, 0]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {/* lying flat on the tabletop; everything below is in the disk's plane */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {/* charcoal sleeve */}
        <RoundedBox args={[31, 31, 1.6]} radius={0.8} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#232323" roughness={0.9} />
        </RoundedBox>
        {/* kraft disk body */}
        <RoundedBox args={[28, 28, 1.8]} radius={0.6} smoothness={3} position={[0, 0, 1.2]} castShadow>
          <meshStandardMaterial
            color="#ddcdac"
            roughness={0.62}
            metalness={0.03}
            emissive="#c8922f"
            emissiveIntensity={hovered || active ? 0.18 : 0.05}
          />
        </RoundedBox>
        {/* charcoal folder tab, the one dark accent on an otherwise neutral file */}
        <mesh position={[0, 16.2, 1.4]}>
          <boxGeometry args={[12, 4.4, 1]} />
          <meshStandardMaterial color="#232323" roughness={0.85} />
        </mesh>
        {/* shutter */}
        <mesh position={[0, 8.4, 2.2]}>
          <boxGeometry args={[11, 6, 0.5]} />
          <meshStandardMaterial color="#9c9c9c" metalness={0.7} roughness={0.4} />
        </mesh>
        {/* cream label with an amber stripe and the project name */}
        <mesh position={[0, -5.4, 2.22]}>
          <planeGeometry args={[21, 11]} />
          <meshStandardMaterial map={tex ?? undefined} color="#ffffff" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Certificate frames                                                 */
/* ------------------------------------------------------------------ */

function CertFrame({
  position,
  rotation,
  tint,
  active,
  onOpen,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  tint: string;
  active: boolean;
  onOpen: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const el = ref.current;
    if (!el) return;
    const goal = hovered || active ? 4 : 0;
    el.position.y = THREE.MathUtils.lerp(el.position.y, position[1] + goal, 0.12);
    if (active) el.rotation.z = rotation[2] + Math.sin(clock.elapsedTime * 1.6) * 0.01;
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {/* frame */}
      <RoundedBox args={[26, 34, 2]} radius={1} smoothness={3} castShadow>
        <meshStandardMaterial
          color={tint}
          roughness={0.45}
          metalness={0.25}
          emissive={tint}
          emissiveIntensity={hovered || active ? 0.28 : 0.08}
        />
      </RoundedBox>
      {/* paper */}
      <mesh position={[0, 0, 1.15]}>
        <planeGeometry args={[21, 29]} />
        <meshStandardMaterial color="#f8f3e6" roughness={0.95} />
      </mesh>
      {/* text bars */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, 8 - i * 4, 1.2]}>
          <planeGeometry args={[i === 0 ? 12 : 15 - i, 1.5]} />
          <meshBasicMaterial color={i === 0 ? "#8a6a2a" : "#5b5b5b"} />
        </mesh>
      ))}
      {/* seal */}
      <mesh position={[0, -10.5, 1.22]}>
        <circleGeometry args={[3, 20]} />
        <meshBasicMaterial color="#c9a227" />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Small text textures for the academic props                         */
/* ------------------------------------------------------------------ */

const labelCache = new Map<string, THREE.CanvasTexture>();

/**
 * Draws a few lines of text onto a canvas and returns it as a texture, so the
 * table props can carry real, readable copy without shipping a font.
 * Lines prefixed with "#" render as a heading.
 */
function labelTexture(
  lines: string[],
  opts: { bg?: string; fg?: string; stripe?: string; w?: number; h?: number } = {},
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = JSON.stringify([lines, opts]);
  const hit = labelCache.get(key);
  if (hit) return hit;

  const w = opts.w ?? 256;
  const h = opts.h ?? 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = opts.bg ?? "#f7f2e6";
  ctx.fillRect(0, 0, w, h);
  if (opts.stripe) {
    ctx.fillStyle = opts.stripe;
    ctx.fillRect(0, 0, w, Math.round(h * 0.05));
  }

  ctx.textBaseline = "top";
  let y = Math.round(h * 0.12);
  for (const raw of lines) {
    const heading = raw.startsWith("#");
    const text = heading ? raw.slice(1) : raw;
    ctx.fillStyle = heading ? opts.fg ?? "#2c2620" : opts.fg ?? "#4a4239";
    ctx.font = `${heading ? "bold " : ""}${heading ? 24 : 17}px "Courier New", monospace`;
    ctx.fillText(text, Math.round(w * 0.07), y);
    y += heading ? 34 : 26;
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  labelCache.set(key, t);
  return t;
}

/* ------------------------------------------------------------------ */
/*  Academic props (shown while there are no certifications)            */
/* ------------------------------------------------------------------ */

function EducationObjects() {
  const idTex = labelTexture(
    [profile.name.toUpperCase(), "COMSATS UNIVERSITY", education.degree.toUpperCase(), education.detail.toUpperCase()],
    { bg: "#f6f0e2", fg: "#33291f", stripe: "#c8922f", w: 256, h: 168 },
  );
  const bookTex = labelTexture(["#NOTES", "SEM 2", "SWE"], {
    bg: "#4a4038",
    fg: "#e8dcc6",
    stripe: "#c8922f",
    w: 192,
    h: 256,
  });
  const cardTex = labelTexture(
    ["#EDUCATION", education.school, education.degree, education.detail],
    { bg: "#f7f2e6", fg: "#3a3128", stripe: "#c8922f", w: 256, h: 320 },
  );

  return (
    <group position={[0, 0, 0]}>
      {/* university ID card, propped up facing the certifications camera */}
      <group position={[-84, -64.5, 88]} rotation={[-0.32, 0.42, 0.03]} scale={1.35}>
        <RoundedBox args={[30, 20, 1.2]} radius={1} smoothness={3} castShadow>
          <meshStandardMaterial color="#efe7d6" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.72]}>
          <planeGeometry args={[28, 18.4]} />
          <meshStandardMaterial map={idTex ?? undefined} roughness={0.9} />
        </mesh>
        {/* lanyard clip */}
        <mesh position={[0, 10.4, 0]}>
          <boxGeometry args={[6, 1, 0.6]} />
          <meshStandardMaterial color="#9a9a9a" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* notebook, lying flat on the tabletop */}
      <group position={[-100, -76.6, 124]} rotation={[-Math.PI / 2, 0, 0.18]} scale={1.35}>
        <RoundedBox args={[20, 26, 2]} radius={0.8} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#4a4038" roughness={0.85} />
        </RoundedBox>
        {/* page block */}
        <mesh position={[0, 0, -0.6]}>
          <boxGeometry args={[19, 25, 1.4]} />
          <meshStandardMaterial color="#efe8d8" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0, 1.1]}>
          <planeGeometry args={[18, 24]} />
          <meshStandardMaterial map={bookTex ?? undefined} roughness={0.85} />
        </mesh>
      </group>

      {/* framed education card */}
      <group position={[-128, -58, 92]} rotation={[-0.12, 0.22, 0.01]} scale={1.35}>
        <RoundedBox args={[24, 30, 1.6]} radius={0.8} smoothness={3} castShadow>
          <meshStandardMaterial color="#c8922f" roughness={0.5} metalness={0.2} />
        </RoundedBox>
        <mesh position={[0, 0, 0.92]}>
          <planeGeometry args={[20, 26]} />
          <meshStandardMaterial map={cardTex ?? undefined} roughness={0.95} />
        </mesh>
        {/* easel stand */}
        <mesh position={[0, -15.6, -3.2]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[2, 10, 1]} />
          <meshStandardMaterial color="#8d6a2c" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Table                                                              */
/* ------------------------------------------------------------------ */

function Table() {
  return (
    <group>
      <mesh position={[0, -78, 40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[900, 620]} />
        <meshStandardMaterial color="#f4d9bd" roughness={0.92} metalness={0} />
      </mesh>
      {/* warm bounce under the kit */}
      <mesh position={[40, -77.4, 20]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[240, 160]} />
        <meshBasicMaterial color="#ff9a3c" transparent opacity={0.14} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera rig                                                         */
/* ------------------------------------------------------------------ */

function CameraRig({ progress, mobile }: { progress: number; mobile: boolean }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3());

  useFrame(() => {
    // Direct mapping from scroll progress → interpolated keyframe. No lerp
    // toward a fixed target here: that is what used to freeze the camera for
    // the tail of every scene (the "physical" pause between layers).
    const kf = cameraAt(progress);
    const cam = camera as THREE.PerspectiveCamera;
    const nextFov = mobile ? kf.fov * 0.82 : kf.fov;
    if (cam.isPerspectiveCamera && Math.abs(cam.fov - nextFov) > 0.0005) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }

    /*
     * First scene: fit the whole CRT face into the viewport instead of using a
     * fixed z. The distance is derived from the live aspect ratio and the fov
     * actually in use, so the top and bottom lines of the screen are inside the
     * glass at progress 0 on 1920×920 as well as 390×844.
     */
    let z = mobile ? kf.pos[2] * 1.45 : kf.pos[2];
    if (progress < 0.18) {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const fit = monitorCameraZ(aspect, nextFov);
      // ease from the fitted framing into the authored pull-back, so the
      // hand-off to the next keyframe stays continuous
      const t = progress / 0.18;
      const eased = t * t * (3 - 2 * t);
      const authored = mobile ? kf.pos[2] * 1.45 : kf.pos[2];
      z = fit + (authored - fit) * eased;
    }

    /*
     * Narrow screens see a much slimmer slice of the world at the same fov, so
     * the pulled-back scenes get a proportional extra step back. Without it the
     * project-file row runs off both edges of a phone.
     */
    let px = kf.pos[0];
    let py = kf.pos[1];
    if (mobile && progress >= 0.18) {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const k = Math.min(2, Math.max(1, 1.35 / Math.max(0.2, aspect)));
      px = kf.lookAt[0] + (kf.pos[0] - kf.lookAt[0]) * k;
      py = kf.lookAt[1] + (kf.pos[1] - kf.lookAt[1]) * k;
      z = kf.lookAt[2] + (z - kf.lookAt[2]) * k;
    }

    camera.position.set(px, py, z);
    look.current.set(kf.lookAt[0], kf.lookAt[1], kf.lookAt[2]);
    camera.lookAt(look.current);

    // Dev-only inspection hooks used by the verification scripts.
    if (import.meta.env.DEV && cam.isPerspectiveCamera) {
      cam.updateMatrixWorld();
      const hw = SCREEN_BOX.width / 2;
      const hh = SCREEN_BOX.height / 2;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const [x, y] of [
        [-hw, -hh],
        [hw, -hh],
        [hw, hh],
        [-hw, hh],
      ]) {
        const v = new THREE.Vector3(x, y, SCREEN_BOX.z).project(cam);
        const px = ((v.x + 1) / 2) * window.innerWidth;
        const py = ((1 - v.y) / 2) * window.innerHeight;
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
      const hooks = window as unknown as Record<string, unknown>;
      hooks.__wsCamera = {
        x: cam.position.x,
        y: cam.position.y,
        z: cam.position.z,
        fov: cam.fov,
        lx: kf.lookAt[0],
        ly: kf.lookAt[1],
        lz: kf.lookAt[2],
      };
      hooks.__wsScreenRect = { left: minX, top: minY, right: maxX, bottom: maxY };
      hooks.__wsInk = { ...lastDrawBounds };
      // projected centre of each project file (its top face), in CSS pixels
      hooks.__wsProjectPoints = PROJECT_SLOTS.map(([x, y, z]) => {
        const v = new THREE.Vector3(x, y + 2, z).project(cam);
        const px = ((v.x + 1) / 2) * window.innerWidth;
        const py = ((1 - v.y) / 2) * window.innerHeight;
        return {
          x: px,
          y: py,
          onScreen: v.z < 1 && px >= 0 && px <= window.innerWidth && py >= 0 && py <= window.innerHeight,
        };
      });
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

export type SceneHandlers = {
  onOpenProject: (index: number) => void;
  onOpenCert: (index: number) => void;
  activeProject: number | null;
  activeCert: number | null;
};

export function WorkspaceScene({
  progress,
  terminal,
  mobile,
  handlers,
}: {
  progress: number;
  terminal: TerminalState;
  mobile: boolean;
  handlers: SceneHandlers;
}) {
  const scene = sceneAt(progress);
  const sceneId: SceneId = scene.id;
  const glow = WORKSPACE.screenGlow[sceneId];
  const texture = useTerminalTexture(terminal, glow, mobile);

  // Dev-only: prove the project files never touch the keyboard, the monitor
  // base or each other, and keep at least 20 units of clearance.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const result = checkProjectLayout();
    const w = window as unknown as Record<string, unknown>;
    w.__wsProjectLayout = result;
    // which branch scene 5 actually rendered, so verification can prove an
    // empty certifications array never spawns certificate frames
    w.__wsCertFrames = certifications.length;
    w.__wsEducationObjects = certifications.length === 0;
    if (!result.ok) console.warn("[layout] project files fail clearance", result.checks);
  }, []);

  return (
    <>
      <CameraRig progress={progress} mobile={mobile} />
      <color attach="background" args={["#08070a"]} />
      {/* fog starts well beyond the pulled-back mobile framing, otherwise the
          whole desk greys out on a phone */}
      <fog attach="fog" args={["#08070a", 420, 980]} />

      <ambientLight intensity={0.45} />
      <directionalLight
        position={[120, 190, 160]}
        intensity={2.1}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-160, 80, -120]} intensity={0.6} color="#9fb4ff" />

      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.4} position={[0, 120, 120]} scale={[140, 60, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} position={[-140, 40, 60]} scale={[80, 80, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.8} position={[120, -20, 60]} scale={60} target={[0, 0, 0]} />
      </Environment>

      <group position={[0, 0, 0]}>
        <Monitor texture={texture} glow={glow} />
        <Keyboard position={[52, -76, 66]} />
        <mesh position={[-56, -77, 54]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[9, 24]} />
          <meshStandardMaterial color="#e6dccb" roughness={0.7} />
        </mesh>
      </group>

      <Table />

      {/* scene 4 — project files: one tidy row on the open tabletop */}
      <group position={[0, 0, 0]}>
        {projects.map((p, i) => (
          <ProjectFile
            key={i}
            position={PROJECT_SLOTS[i] ?? [0, -77.1, 138]}
            rotation={PROJECT_TILT}
            title={p.name}
            subtitle={p.file}
            onOpen={() => handlers.onOpenProject(i)}
            active={handlers.activeProject === i}
          />
        ))}
      </group>

      {/* scene 5 — certificates + academic objects */}
      <group position={[0, 0, 0]}>
        {certifications.length === 0 ? (
          <EducationObjects />
        ) : (
          certifications.map((_, i) => (
            <CertFrame
              key={i}
              position={[-96 + i * 20, -56 + (i % 2) * 6, 92 - i * 7]}
              rotation={[0, 0.5 - i * 0.06, -0.02 + i * 0.01]}
              tint="#c8922f"
              active={handlers.activeCert === i}
              onOpen={() => handlers.onOpenCert(i)}
            />
          ))
        )}
      </group>

      <ContactShadows
        position={[0, -77.2, 40]}
        opacity={0.55}
        scale={520}
        blur={2.6}
        far={120}
        resolution={512}
      />
    </>
  );
}

export { TEX_W, TEX_H };
