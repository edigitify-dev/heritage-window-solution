"use client";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ASSETS } from "@/lib/cinematic/assets";
import type { Tier } from "@/lib/cinematic/store";

const fract = (n: number) => n - Math.floor(n);
const rnd = (k: number) => fract(Math.sin(k * 12.9898 + 78.233) * 43758.5453);

/** Leaf skin: parallel + lateral veins, light midrib, soft mottling, darker edges, yellowing tip. Plus a matching normal map. */
function leafTextures(w = 256, h = 512) {
  const hash = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v;
  };
  const height = new Float32Array(w * h);
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const cctx = cv.getContext("2d")!;
  const img = cctx.createImageData(w, h);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let py = 0; py < h; py++) {
    const v = 1 - py / (h - 1); // canvas is flipped: top row = tip
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1), d = Math.abs(u * 2 - 1);
      const rib = Math.exp(-Math.pow(d / 0.045, 2));
      const ph = v * 26 - d * 4.5, f = ph - Math.floor(ph);
      const lateral = Math.exp(-Math.pow((f - 0.5) / 0.08, 2)) * (1 - d * 0.5);
      const fine = Math.pow(0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 9), 6);
      const hgt = rib * 0.8 + fine * 0.22 + lateral * 0.14;
      height[py * w + px] = hgt;
      const mott = noise(u * 6, v * 14) * 0.5 + noise(u * 18, v * 40) * 0.5;
      const k = Math.min(1, 0.3 + 0.4 * mott + 0.15 * v);
      let r = mix(36, 88, k), g = mix(64, 128, k), b = mix(28, 52, k);
      const edge = 1 - 0.28 * d * d;
      r *= edge; g *= edge; b *= edge;
      const ribMix = rib * 0.5;
      r = mix(r, 156, ribMix); g = mix(g, 182, ribMix); b = mix(b, 100, ribMix);
      const veinLift = fine * 0.07 + lateral * 0.05;
      r += 255 * veinLift * 0.35; g += 255 * veinLift * 0.45; b += 255 * veinLift * 0.2;
      const tip = Math.max(0, v - 0.86) * 5;
      r = mix(r, 138, tip * 0.5); g = mix(g, 152, tip * 0.5); b = mix(b, 60, tip * 0.5);
      const o = (py * w + px) * 4;
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
  }
  cctx.putImageData(img, 0, 0);

  const nc = document.createElement("canvas");
  nc.width = w; nc.height = h;
  const nctx = nc.getContext("2d")!;
  const nimg = nctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1) * w, y0 = y * w, yp = Math.min(h - 1, y + 1) * w;
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
      let nx = -(height[y0 + xp] - height[y0 + xm]) * 2.4, ny = (height[yp + x] - height[ym + x]) * 2.4, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const o = (y0 + x) * 4;
      nimg.data[o] = (nx * 0.5 + 0.5) * 255; nimg.data[o + 1] = (ny * 0.5 + 0.5) * 255; nimg.data[o + 2] = (nz * 0.5 + 0.5) * 255; nimg.data[o + 3] = 255;
    }
  }
  nctx.putImageData(nimg, 0, 0);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const normal = new THREE.CanvasTexture(nc);
  normal.anisotropy = 8;
  return { map, normal };
}

/**
 * One arching, tapered leaf with a folded midrib and slightly wavy edges.
 * Grows along +y and arches towards +z; the top face is on the outside of the arch.
 */
function buildLeaf(len: number, width: number, tilt: number, bend: number, fold: number, seed: number, segs: number) {
  const across = 6;
  const T: THREE.Vector3[] = [], P: THREE.Vector3[] = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, ang = tilt + bend * Math.pow(t, 1.5);
    const tan = new THREE.Vector3(0, Math.cos(ang), Math.sin(ang));
    P.push(p.clone()); T.push(tan);
    p.addScaledVector(tan, len / segs);
  }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cols = across * 2 + 1;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const lanc = Math.max(Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85), 0.2 * (1 - t));
    const wHalf = 0.5 * width * lanc;
    const ang = tilt + bend * Math.pow(t, 1.5);
    const up = new THREE.Vector3(0, Math.sin(ang), -Math.cos(ang)); // outer (top) face direction
    for (let j = 0; j < cols; j++) {
      const u = (j / (cols - 1)) * 2 - 1;
      const ripple = 0.007 * (len / 0.6) * Math.sin(t * 8 + seed * 3) * u;
      const lift = fold * Math.abs(u) * wHalf + ripple;
      const q = P[i].clone();
      q.x += u * wHalf;
      q.addScaledVector(up, lift);
      pos.push(q.x, q.y, q.z);
      uv.push(u * 0.5 + 0.5, t);
    }
  }
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function ProceduralPlant({ tier }: { tier: Exclude<Tier, "static"> }) {
  const res = useMemo(() => {
    const segs = tier === "lite" ? 10 : 16;
    const tex = leafTextures();
    const mat = (tint: string) =>
      new THREE.MeshPhysicalMaterial({
        map: tex.map, normalMap: tex.normal, normalScale: new THREE.Vector2(0.7, 0.7), color: tint,
        roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.35, side: THREE.DoubleSide,
      });
    const mats = [mat("#ffffff"), mat("#e6f0d4"), mat("#d3e4bb")];
    const N = 24;
    const leaves = Array.from({ length: N }, (_, k) => {
      const rank = k / (N - 1);
      const az = k * 2.39996; // golden angle: leaves never line up
      const len = (0.8 - 0.3 * rank) * (0.88 + 0.24 * rnd(k + 1));
      const width = (0.085 + 0.025 * rnd(k + 7)) * (1 - 0.15 * rank);
      const tilt = 0.1 + rank * 0.8 + (rnd(k + 3) - 0.5) * 0.14;
      const bend = 0.25 + 0.75 * rank + 0.3 * rnd(k + 5);
      return { az, geo: buildLeaf(len, width, tilt, bend, 0.35 + 0.2 * rnd(k + 9), k, segs), mat: mats[k % 3] };
    });
    // ceramic pot: lathe profile with a rolled rim, so it has real thickness and a lip
    const prof = [[0, 0], [0.13, 0], [0.16, 0.02], [0.2, 0.2], [0.225, 0.4], [0.235, 0.43], [0.225, 0.445], [0.205, 0.44], [0.195, 0.41]].map(([x, y]) => new THREE.Vector2(x, y));
    const pot = new THREE.LatheGeometry(prof, 48);
    const soil = new THREE.CircleGeometry(0.2, 40);
    return {
      tex, mats, leaves, pot, soil,
      potMat: new THREE.MeshStandardMaterial({ color: "#c9bfae", roughness: 0.78 }),
      soilMat: new THREE.MeshStandardMaterial({ color: "#2b2118", roughness: 1 }),
    };
  }, [tier]);

  useEffect(
    () => () => {
      res.tex.map.dispose(); res.tex.normal.dispose();
      res.mats.forEach((m) => m.dispose());
      res.leaves.forEach((l) => l.geo.dispose());
      res.pot.dispose(); res.soil.dispose(); res.potMat.dispose(); res.soilMat.dispose();
    },
    [res],
  );

  return (
    <group>
      <mesh geometry={res.pot} material={res.potMat} castShadow receiveShadow />
      <mesh geometry={res.soil} material={res.soilMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.405, 0]} receiveShadow />
      <group position={[0, 0.41, 0]}>
        {res.leaves.map((l, i) => (
          <mesh key={i} geometry={l.geo} material={l.mat} rotation={[0, l.az, 0]} position={[Math.sin(l.az) * 0.02, 0, Math.cos(l.az) * 0.02]} castShadow receiveShadow />
        ))}
      </group>
    </group>
  );
}

/** Real plant model (public/models/plant.glb), scaled to `height` metres and sat on the floor. */
function ModelPlant({ model }: { model: THREE.Object3D }) {
  return <primitive object={model} />;
}

/**
 * The plant. Uses /models/plant.glb when that file exists (the most realistic option),
 * otherwise a generated plant with curved, veined leaves.
 */
export default function Plant({ tier = "full" }: { tier?: Exclude<Tier, "static"> }) {
  const cfg = ASSETS.room.plant;
  const [model, setModel] = useState<THREE.Object3D | null>(null);

  useEffect(() => {
    let alive = true;
    let loaded: THREE.Object3D | null = null;
    new GLTFLoader()
      .loadAsync(cfg.glb)
      .then((gltf) => {
        if (!alive) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const k = cfg.height / (size.y || 1);
        root.scale.setScalar(k);
        const b2 = new THREE.Box3().setFromObject(root);
        const c = b2.getCenter(new THREE.Vector3());
        root.position.set(-c.x, -b2.min.y, -c.z); // centred, base on the floor
        root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = true;
            m.receiveShadow = true;
          }
        });
        loaded = root;
        setModel(root);
      })
      .catch(() => {}); // no file: keep the generated plant
    return () => {
      alive = false;
      loaded?.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
      });
    };
  }, [cfg.glb, cfg.height]);

  return (
    <group name="Plant" position={[cfg.x, 0, cfg.z]}>
      {model ? <ModelPlant model={model} /> : <ProceduralPlant tier={tier} />}
    </group>
  );
}
