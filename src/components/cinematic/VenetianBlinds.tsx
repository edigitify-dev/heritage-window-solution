"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BLIND, MAX_TILT, slatY } from "@/lib/cinematic/sceneConfig";
import { damp, smooth01 } from "@/lib/cinematic/cameraUtils";
import type { StoreRef, Tier } from "@/lib/cinematic/store";
import BlindSlat, { buildRungGeometry, buildSlatGeometry } from "./BlindSlat";
import BlindMechanism from "./BlindMechanism";
import { useBlindMaterials } from "./BlindMaterials";

// deterministic per-slat irregularity (<= ~0.7 degrees): real blinds never sit perfectly parallel
const jitter = (i: number) => (((i * 7919) % 13) - 6) / 6 * 0.012;

export default function VenetianBlinds({ store, tier }: { store: StoreRef; tier: Tier }) {
  const mats = useBlindMaterials();
  const geo = useMemo(() => buildSlatGeometry(tier === "lite" ? 32 : 56), [tier]);
  const rung = useMemo(() => buildRungGeometry(), []);
  useEffect(() => () => { geo.dispose(); rung.dispose(); }, [geo, rung]);

  const slats = useRef<(THREE.Group | null)[]>([]);
  const modeTilt = useRef(MAX_TILT);
  const last = useRef(-9);

  useFrame((_, dt) => {
    const s = store.current;
    modeTilt.current = damp(modeTilt.current, s.modeTilt, 2.4, dt);
    // hero light control drives the tilt at first; the camera path takes over as the user scrolls
    const w = smooth01((s.value - 0.015) / 0.055);
    const tilt = THREE.MathUtils.clamp(modeTilt.current * (1 - w) + s.sample.tilt * w + s.demoTilt, 0, MAX_TILT);
    s.appliedTilt = tilt;
    if (Math.abs(tilt - last.current) < 1e-4) return;
    last.current = tilt;
    slats.current.forEach((g, i) => g && (g.rotation.x = tilt + jitter(i) * Math.min(1, tilt + 0.2)));
  });

  return (
    <group name="BlindAssembly" position={[0, 0, BLIND.z]}>
      <group name="Slats">
        {Array.from({ length: BLIND.count }, (_, i) => (
          <group key={i} position={[0, slatY(i), 0]}>
            <BlindSlat
              geo={geo}
              rungGeo={rung}
              mats={mats}
              shadows
              setRef={(g) => {
                slats.current[i] = g;
              }}
            />
          </group>
        ))}
      </group>
      <BlindMechanism store={store} />
    </group>
  );
}
