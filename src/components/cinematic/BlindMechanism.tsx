"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  BLIND,
  CORD_X,
  bottomRailY,
  headRailY,
  slatY,
  WINDOW,
} from "@/lib/cinematic/sceneConfig";
import type { StoreRef } from "@/lib/cinematic/store";
import { useBlindMaterials } from "./BlindMaterials";

const CORD_R = 0.0022;
const CORD_GAP = 0.0135;
const CLIP_Y = (slatY(22) + slatY(23)) / 2 + 0.0225; // clip sits just under slat 22's neighbour
const CLIP_X = CORD_X[1];

// one rope texture tile = 4 circumferences of cord, so texture pixels stay square
const ROPE_TILE = 4 * 2 * Math.PI * CORD_R;

function braidedCord(len: number) {
  const path = new THREE.LineCurve3(
    new THREE.Vector3(0, len / 2, 0),
    new THREE.Vector3(0, -len / 2, 0),
  );
  const g = new THREE.TubeGeometry(path, 8, CORD_R, 20, false);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getY(i), (uv.getX(i) * len) / ROPE_TILE); // u around, v along
  return g;
}

/**
 * Head rail, bottom rail, braided lift cords, ladder strings and a metal clip.
 * TODO(real product): the mechanism is a generic venetian-blind build-up taken from the storyboard.
 * Confirm against product photographs (see ASSET_REQUIREMENTS.md) before launch.
 */
export default function BlindMechanism({ store }: { store: StoreRef }) {
  const mats = useBlindMaterials();
  const top = headRailY() - 0.0375;
  const bottom = bottomRailY() + 0.015;
  const len = top - bottom;
  const cy = (top + bottom) / 2;

  const geo = useMemo(
    () => ({
      cord: braidedCord(len),
      // wall-mounted head rail: long enough to cover the opening and 3 cm into each wall, with fully rounded
      // ends (radius ~ half the rail height). Its back sits 4 cm inside the wall so the rounded back edges are hidden.
      head: new RoundedBoxGeometry(
        WINDOW.halfW * 2 + 0.06,
        BLIND.railH,
        0.1725,
        8,
        0.034,
      ),
      foot: new RoundedBoxGeometry(BLIND.width + 0.02, 0.03, 0.06, 4, 0.01),
      ladder: new THREE.CylinderGeometry(0.0011, 0.0011, len, 6),
      ring: new THREE.TorusGeometry(0.0105, 0.0016, 12, 36),
      bead: new THREE.CylinderGeometry(0.0034, 0.0034, 0.011, 14),
    }),
    [len],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  // four ladder rails (front/back at each lift position); they ride the slat edges as the slats tilt
  const rails = useRef<(THREE.Mesh | null)[]>([]);
  const last = useRef(-9);
  useFrame(() => {
    const t = store.current.appliedTilt;
    if (Math.abs(t - last.current) < 1e-4) return;
    last.current = t;
    const dz = Math.cos(t) * (BLIND.chord / 2) + 0.0012;
    rails.current.forEach(
      (m, i) => m && (m.position.z = i % 2 === 0 ? dz : -dz),
    );
  });

  const cordX = CORD_X.flatMap((x) => [x - CORD_GAP, x + CORD_GAP]);
  const railXY = CORD_X.flatMap((x) => [x, x]);

  return (
    <group name="LadderMechanism">
      <mesh
        geometry={geo.head}
        material={mats.rail}
        position={[0, headRailY(), -0.04375]}
        castShadow
      />
      <mesh
        geometry={geo.foot}
        material={mats.rail}
        position={[0, bottomRailY(), 0]}
        castShadow
      />
      <group name="Cords">
        {cordX.map((x) => (
          <mesh
            key={x}
            geometry={geo.cord}
            material={mats.cord}
            position={[x, cy, 0]}
            castShadow
          />
        ))}
        <group position={[CLIP_X, CLIP_Y, 0]}>
          <mesh
            geometry={geo.ring}
            material={mats.metal}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1.8, 1.1, 1]}
          />
          <mesh
            geometry={geo.bead}
            material={mats.metal}
            position={[0, 0, 0.0135]}
            rotation={[0, 0, Math.PI / 2]}
          />
        </group>
      </group>
      {railXY.map((x, i) => (
        <mesh
          key={i}
          ref={(m) => {
            rails.current[i] = m;
          }}
          geometry={geo.ladder}
          material={mats.ladder}
          position={[x, cy, i % 2 === 0 ? 0.02 : -0.02]}
        />
      ))}
    </group>
  );
}
