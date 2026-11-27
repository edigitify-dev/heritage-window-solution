"use client";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { StoreRef, Tier } from "@/lib/cinematic/store";
import BlindScene from "./BlindScene";

export default function CinematicCanvas({
  store,
  tier,
  running,
  onReady,
  onSelectProduct,
}: {
  store: StoreRef;
  tier: Exclude<Tier, "static">;
  running: boolean;
  onReady: () => void;
  onSelectProduct: (slug: string) => void;
}) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={running ? "always" : "never"}
      dpr={tier === "lite" ? [1, 1.25] : [1, 1.75]}
      shadows
      gl={{ antialias: tier === "full", powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
      camera={{ fov: 40, near: 0.01, far: 120, position: [-3.4, 1.65, 6.6] }}
    >
      <BlindScene store={store} tier={tier} onReady={onReady} onSelectProduct={onSelectProduct} />
    </Canvas>
  );
}
