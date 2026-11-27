"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { FABRIC_POS } from "@/lib/cinematic/sceneConfig";
import { useBlindMaterials } from "./BlindMaterials";

const W = 1.2, H = 0.85;

/** Hanging fabric sheet with soft folds, used for the extreme close-up of textures and finishes (stage 07). */
export default function FabricSample({ tier }: { tier: "full" | "lite" }) {
  const mats = useBlindMaterials();
  const geo = useMemo(() => {
    const sx = tier === "lite" ? 90 : 160, sy = tier === "lite" ? 64 : 112;
    const g = new THREE.PlaneGeometry(W, H, sx, sy);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const down = 0.5 - y / H; // 0 at the rod, 1 at the hem
      const amp = 0.028 + 0.05 * down;
      const z =
        amp * Math.sin((x * Math.cos(0.5) + y * Math.sin(0.5)) * 11) +
        0.012 * down * Math.sin(x * 27 + 1.3 + y * 4) +
        0.02 * Math.sin(x * 3.1) * down;
      p.setZ(i, z);
      uv.setXY(i, x / 0.35, y / 0.35);
    }
    g.computeVertexNormals();
    return g;
  }, [tier]);
  const rodGeo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.012, W + 0.1, 16), []);
  useEffect(() => () => { geo.dispose(); rodGeo.dispose(); }, [geo, rodGeo]);

  return (
    <group name="FabricDetail" position={FABRIC_POS}>
      <mesh geometry={geo} material={mats.fabric} />
      <mesh geometry={rodGeo} material={mats.rail} rotation={[0, 0, Math.PI / 2]} position={[0, H / 2 + 0.005, 0.01]} />
    </group>
  );
}
