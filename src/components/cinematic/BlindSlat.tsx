"use client";
import * as THREE from "three";
import { BLIND, CORD_X } from "@/lib/cinematic/sceneConfig";
import type { BlindMaterials } from "./BlindMaterials";

/**
 * One slat: a curved, rounded-edge profile swept along its width.
 * Built by hand (not ExtrudeGeometry) so the surface keeps smooth normals while the
 * end faces stay flat, and so UVs run in real metres for a believable macro texture scale.
 */
export function buildSlatGeometry(segs = 56, cap = 10, tex = 0.2) {
  const { width, chord, thick, sag } = BLIND;
  const hw = chord / 2;
  const yTop = (z: number) => sag * (1 - (z / hw) ** 2) - sag / 2;
  const r = thick / 2;

  // profile loop in (z, y), clockwise, outward normal = left of travel
  const loop: [number, number][] = [];
  for (let i = 0; i <= segs; i++) { const z = -hw + (chord * i) / segs; loop.push([z, yTop(z)]); }
  const cyR = yTop(hw) - r;
  for (let j = 1; j < cap; j++) { const a = Math.PI / 2 - (Math.PI * j) / cap; loop.push([hw + r * Math.cos(a), cyR + r * Math.sin(a)]); }
  for (let i = segs; i >= 0; i--) { const z = -hw + (chord * i) / segs; loop.push([z, yTop(z) - thick]); }
  const cyL = yTop(-hw) - r;
  for (let j = 1; j < cap; j++) { const a = -Math.PI / 2 - (Math.PI * j) / cap; loop.push([-hw + r * Math.cos(a), cyL + r * Math.sin(a)]); }

  const N = loop.length;
  const nrm: [number, number][] = loop.map((_, k) => {
    const a = loop[(k - 1 + N) % N], b = loop[(k + 1) % N];
    const dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy) || 1;
    return [-dy / l, dz / l]; // (n_z, n_y)
  });

  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  let s = 0;
  for (let k = 0; k <= N; k++) {
    const i = k % N;
    if (k > 0) { const p = loop[(k - 1) % N], q = loop[i]; s += Math.hypot(q[0] - p[0], q[1] - p[1]); }
    for (const side of [-1, 1]) {
      pos.push((side * width) / 2, loop[i][1], loop[i][0]);
      nor.push(0, nrm[i][1], nrm[i][0]);
      uv.push((side * width) / 2 / tex, s / tex);
    }
  }
  for (let k = 0; k < N; k++) {
    const A = 2 * k, B = 2 * k + 1, A1 = 2 * (k + 1), B1 = 2 * (k + 1) + 1;
    idx.push(A, B1, B, A, A1, B1);
  }

  // flat end caps
  const contour = loop.map(([z, y]) => new THREE.Vector2(z, y));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  for (const side of [-1, 1]) {
    const base = pos.length / 3;
    for (const [z, y] of loop) { pos.push((side * width) / 2, y, z); nor.push(side, 0, 0); uv.push(z / tex, y / tex); }
    for (const [a, b, c] of tris) {
      const pa = new THREE.Vector3(0, loop[a][1], loop[a][0]), pb = new THREE.Vector3(0, loop[b][1], loop[b][0]), pc = new THREE.Vector3(0, loop[c][1], loop[c][0]);
      const n = pb.sub(pa).cross(pc.sub(pa));
      // side * n.x > 0 means the triangle already faces outward for this cap
      if (n.x * side > 0) idx.push(base + a, base + b, base + c);
      else idx.push(base + a, base + c, base + b);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

/** Ladder rung geometry shared by all slats (the tape that cradles each slat from below). */
export const buildRungGeometry = () => new THREE.BoxGeometry(0.0055, 0.0012, BLIND.chord * 0.96);

export const RUNG_X = [-CORD_X[1], CORD_X[1]] as const;

export default function BlindSlat({
  geo,
  rungGeo,
  mats,
  setRef,
  shadows = true,
}: {
  geo: THREE.BufferGeometry;
  rungGeo: THREE.BufferGeometry;
  mats: BlindMaterials;
  setRef: (g: THREE.Group | null) => void;
  shadows?: boolean;
}) {
  return (
    <group ref={setRef}>
      <mesh geometry={geo} material={mats.slat} castShadow={shadows} receiveShadow={shadows} />
      {RUNG_X.map((x) => (
        <mesh key={x} geometry={rungGeo} material={mats.ladder} position={[x, -BLIND.thick - 0.0004, 0]} />
      ))}
    </group>
  );
}
