"use client";
import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { fitFov, smooth01 } from "@/lib/cinematic/cameraUtils";
import type { StoreRef } from "@/lib/cinematic/store";

/** Applies the sampled keyframe (position, look-at, fov) to the real perspective camera every frame. */
export default function CameraController({ store }: { store: StoreRef }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const st = store.current;
    const s = st.sample;
    const t = state.clock.elapsedTime;
    // a very slow breathing drift keeps the hero alive; it is gone by the time scrolling begins
    const idle = 1 - smooth01(st.value / 0.03);
    camera.position.set(s.px + Math.sin(t * 0.31) * 0.035 * idle, s.py + Math.sin(t * 0.23) * 0.015 * idle, s.pz);
    look.set(s.lx, s.ly, s.lz);
    camera.lookAt(look);
    const fov = fitFov(s.fov, s.fit, size.width / Math.max(1, size.height));
    if (Math.abs(camera.fov - fov) > 1e-3) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}
