import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { WorkspaceScene, type SceneHandlers } from "./scene";
import type { TerminalState } from "./terminal";

export default function Stage({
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
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 45, position: [0, 0, 96], near: 1, far: 1200 }}
      onCreated={({ gl }) => {
        gl.toneMapping = 3; // ACESFilmic
        gl.toneMappingExposure = 1.03;
      }}
    >
      <Suspense fallback={null}>
        <WorkspaceScene
          progress={progress}
          terminal={terminal}
          mobile={mobile}
          handlers={handlers}
        />
      </Suspense>
    </Canvas>
  );
}
