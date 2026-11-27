"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { finishes } from "@/data/productVariations";
import { ASSETS, loadTexture, withRepeat } from "@/lib/cinematic/assets";
import type { StoreRef, Tier } from "@/lib/cinematic/store";

export interface BlindMaterials {
  slat: THREE.MeshPhysicalMaterial;
  fabric: THREE.MeshPhysicalMaterial;
  cord: THREE.MeshPhysicalMaterial;
  ladder: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  rail: THREE.MeshStandardMaterial;
}

const Ctx = createContext<BlindMaterials | null>(null);
export const useBlindMaterials = () => {
  const m = useContext(Ctx);
  if (!m)
    throw new Error(
      "useBlindMaterials must be used inside <MaterialsProvider>",
    );
  return m;
};

/** Height (luminance) -> tangent-space normal map + roughness map, wrap-around so tiling stays seamless. */
function deriveMaps(
  img: CanvasImageSource,
  w: number,
  h: number,
  strength: number,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const src = ctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++)
    lum[i] =
      (src[i * 4] * 0.299 + src[i * 4 + 1] * 0.587 + src[i * 4 + 2] * 0.114) /
      255;

  const nrm = ctx.createImageData(w, h);
  const rgh = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const ym = ((y - 1 + h) % h) * w,
      y0 = y * w,
      yp = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w,
        xp = (x + 1) % w;
      const dx = lum[y0 + xp] - lum[y0 + xm];
      const dy = lum[yp + x] - lum[ym + x];
      let nx = -dx * strength,
        ny = dy * strength,
        nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const o = (y0 + x) * 4;
      nrm.data[o] = (nx * 0.5 + 0.5) * 255;
      nrm.data[o + 1] = (ny * 0.5 + 0.5) * 255;
      nrm.data[o + 2] = (nz * 0.5 + 0.5) * 255;
      nrm.data[o + 3] = 255;
      // brighter threads = a touch glossier; valleys rougher
      const r = Math.min(1, 0.72 + (0.55 - lum[y0 + x]) * 0.5) * 255;
      rgh.data[o] = rgh.data[o + 1] = rgh.data[o + 2] = r;
      rgh.data[o + 3] = 255;
    }
  }
  const mk = (data: ImageData) => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    cv.getContext("2d")!.putImageData(data, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  return { normal: mk(nrm), rough: mk(rgh) };
}

/**
 * Three-strand twisted rope (colour + normal), seamless.
 * Layout: u runs AROUND the cord, v runs ALONG it; one tile is 4 circumferences long and holds 4 full twists.
 * Each strand is a rounded helical ridge with a dark crease between strands, covered in fine counter-twisted
 * fibres, with random fuzz and flecks so it never looks like a clean pattern.
 */
function ropeTextures(color: string, w = 256, h = 1024) {
  const base = new THREE.Color(color);
  const hash = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  // value noise whose lattice wraps, so it tiles with the texture
  const tnoise = (x: number, y: number, px: number, py: number) => {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      xf = x - xi,
      yf = y - yi;
    const u = xf * xf * (3 - 2 * xf),
      v = yf * yf * (3 - 2 * yf);
    const m = (a: number, n: number) => ((a % n) + n) % n;
    const h00 = hash(m(xi, px), m(yi, py)),
      h10 = hash(m(xi + 1, px), m(yi, py));
    const h01 = hash(m(xi, px), m(yi + 1, py)),
      h11 = hash(m(xi + 1, px), m(yi + 1, py));
    return (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
  };
  const height = new Float32Array(w * h);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const cctx = cv.getContext("2d")!;
  const img = cctx.createImageData(w, h);
  const R = base.r * 255,
    G = base.g * 255,
    B = base.b * 255;
  for (let py = 0; py < h; py++) {
    const v = 1 - py / h; // canvas is flipped
    for (let px = 0; px < w; px++) {
      const u = px / w;
      // strand ridge: 3 strands around, 4 twists per tile
      const wv = 3 * u - 4 * v;
      const f = wv - Math.floor(wv);
      const ridge = Math.pow(Math.sin(Math.PI * f), 0.55);
      // fibres: fine ribs running at a shallow counter-angle inside each strand (integer frequencies: seamless)
      const fib =
        0.5 +
        0.5 *
          Math.cos(
            2 * Math.PI * (15 * u + 12 * v) +
              2.4 * tnoise(u * 24, v * 96, 24, 96),
          );
      const fuzz = tnoise(u * 64, v * 256, 64, 256);
      const slub = tnoise(u * 3, v * 8, 3, 8); // thick/thin yarn variation along the rope
      const hgt = ridge * (0.72 + 0.2 * fib + 0.1 * slub) + 0.1 * fuzz;
      height[py * w + px] = hgt;
      const ao = 0.3 + 0.7 * Math.pow(ridge, 1.3); // deep crease between strands
      const tone =
        ao * (0.9 + 0.18 * fib) * (0.94 + 0.1 * fuzz) * (0.95 + 0.1 * slub);
      const fleck = hash(px, py) > 0.985 ? 0.12 : 0; // stray light fibres
      const o = (py * w + px) * 4;
      img.data[o] = Math.min(255, R * tone + 255 * fleck);
      img.data[o + 1] = Math.min(255, G * tone + 255 * fleck);
      img.data[o + 2] = Math.min(255, B * tone + 255 * fleck);
      img.data[o + 3] = 255;
    }
  }
  cctx.putImageData(img, 0, 0);

  const nc = document.createElement("canvas");
  nc.width = w;
  nc.height = h;
  const nctx = nc.getContext("2d")!;
  const nimg = nctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const ym = ((y - 1 + h) % h) * w,
      y0 = y * w,
      yp = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w,
        xp = (x + 1) % w;
      let nx = -(height[y0 + xp] - height[y0 + xm]) * 3.4,
        ny = (height[yp + x] - height[ym + x]) * 3.4,
        nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const o = (y0 + x) * 4;
      nimg.data[o] = (nx * 0.5 + 0.5) * 255;
      nimg.data[o + 1] = (ny * 0.5 + 0.5) * 255;
      nimg.data[o + 2] = (nz * 0.5 + 0.5) * 255;
      nimg.data[o + 3] = 255;
    }
  }
  nctx.putImageData(nimg, 0, 0);
  const mk = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 16;
    return t;
  };
  return { map: mk(cv, true), normal: mk(nc, false) };
}

/**
 * Premium woven fabric, generated: plain weave with a heavier horizontal (weft) thread and a finer vertical (warp),
 * per-thread thickness variation, slubs along the thread and fine fibre noise. Fully seamless.
 * Returns colour (weave shading only: the finish colour is multiplied on top), normal and roughness maps.
 */
function weaveTextures(size: number, strength: number) {
  const wefts = 32,
    warps = 64; // threads per tile
  const ty = size / wefts,
    tx = size / warps;
  const hash = (a: number, b: number) => {
    let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const rowF = Array.from(
    { length: wefts },
    (_, j) => 0.84 + 0.26 * hash(j, 11),
  ); // thread thickness
  const colF = Array.from(
    { length: warps },
    (_, i) => 0.9 + 0.16 * hash(i, 23),
  );
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = y / ty,
      j = Math.floor(fy);
    const p = Math.pow(Math.sin(Math.PI * (fy - j)), 0.55);
    for (let x = 0; x < size; x++) {
      const fx = x / tx,
        i = Math.floor(fx);
      const q = Math.pow(Math.sin(Math.PI * (fx - i)), 0.55);
      const slub =
        0.92 + 0.16 * Math.sin(2 * Math.PI * 3 * (x / size) + j * 1.7); // integer cycles: tiles cleanly
      const hw = p * rowF[j] * slub * (0.78 + 0.22 * q);
      const hp = q * colF[i] * (0.78 + 0.22 * p) * 0.85;
      const weftOver = ((i + j) & 1) === 0;
      const h = weftOver ? Math.max(hw, hp * 0.55) : Math.max(hp, hw * 0.55);
      height[y * size + x] = h + (hash(x, y) - 0.5) * 0.05; // fibre noise
    }
  }
  const mkCanvas = () => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    return c;
  };
  const cc = mkCanvas(),
    nc = mkCanvas(),
    rc = mkCanvas();
  const ci = cc.getContext("2d")!.createImageData(size, size);
  const ni = nc.getContext("2d")!.createImageData(size, size);
  const ri = rc.getContext("2d")!.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size,
      y0 = y * size,
      yp = ((y + 1) % size) * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size,
        xp = (x + 1) % size;
      const h = height[y0 + x];
      let nx = -(height[y0 + xp] - height[y0 + xm]) * strength,
        ny = (height[yp + x] - height[ym + x]) * strength,
        nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const o = (y0 + x) * 4;
      ni.data[o] = (nx * 0.5 + 0.5) * 255;
      ni.data[o + 1] = (ny * 0.5 + 0.5) * 255;
      ni.data[o + 2] = (nz * 0.5 + 0.5) * 255;
      ni.data[o + 3] = 255;
      const v = Math.min(1, 0.66 + 0.34 * h) * 255; // gaps between threads read darker (ambient occlusion)
      ci.data[o] = v;
      ci.data[o + 1] = v * 0.99;
      ci.data[o + 2] = v * 0.97;
      ci.data[o + 3] = 255;
      const r = Math.min(1, 0.97 - 0.24 * h) * 255; // thread tops a little smoother than the gaps
      ri.data[o] = ri.data[o + 1] = ri.data[o + 2] = r;
      ri.data[o + 3] = 255;
    }
  }
  cc.getContext("2d")!.putImageData(ci, 0, 0);
  nc.getContext("2d")!.putImageData(ni, 0, 0);
  rc.getContext("2d")!.putImageData(ri, 0, 0);
  const mk = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  return { map: mk(cc, true), normal: mk(nc, false), rough: mk(rc, false) };
}

export default function MaterialsProvider({
  store,
  tier,
  onReady,
  children,
}: {
  store: StoreRef;
  tier: Tier;
  onReady: () => void;
  children: ReactNode;
}) {
  const gl = useThree((s) => s.gl);
  const baseAlbedo = useRef<THREE.Texture | null>(null);
  const finishTex = useRef<(THREE.Texture | null)[]>([]);

  const mats = useMemo<BlindMaterials>(() => {
    const slat = new THREE.MeshPhysicalMaterial({
      color: "#d8cab2",
      roughness: 0.62,
      metalness: 0,
      sheen: 0.45,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color("#fff3df"),
      specularIntensity: 0.7,
    });
    const fabric = slat.clone();
    fabric.side = THREE.DoubleSide;
    // rope: matte, with a soft fibre sheen at grazing angles (the colour lives in the texture)
    const cord = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.95,
      sheen: 0.6,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#fff4e0"),
    });
    const ladder = new THREE.MeshStandardMaterial({
      color: "#d9cfbb",
      roughness: 0.85,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: "#c2b295",
      metalness: 1,
      roughness: 0.28,
    });
    const rail = new THREE.MeshStandardMaterial({
      color: "#5a4938",
      metalness: 0.55,
      roughness: 0.45,
    });
    return { slat, fabric, cord, ladder, metal, rail };
  }, []);

  useEffect(() => {
    let alive = true;
    const owned: THREE.Texture[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;

    const braid = ropeTextures(ASSETS.cord.color);
    owned.push(braid.map, braid.normal);
    mats.cord.map = braid.map;
    mats.cord.normalMap = braid.normal;
    mats.cord.normalScale.set(1.25, 1.25);
    mats.cord.needsUpdate = true;

    const aniso = Math.min(
      gl.capabilities.getMaxAnisotropy(),
      tier === "lite" ? 4 : 16,
    );
    const S = ASSETS.slat;
    const lite = tier === "lite";

    if (S.mode === "procedural") {
      const w = weaveTextures(lite ? 512 : 1024, S.weave.strength);
      owned.push(w.map, w.normal, w.rough);
      for (const t of [w.map, w.normal, w.rough]) t.anisotropy = aniso;
      // UVs are 0.2 m per repeat on the slats and 0.35 m on the fabric sample, so each gets its own repeat
      // and the thread size stays identical in real-world terms
      const apply = (m: THREE.MeshPhysicalMaterial, uvMeters: number) => {
        const rep = uvMeters / S.weave.tileMeters;
        m.map = withRepeat(w.map, rep, rep);
        m.normalMap = withRepeat(w.normal, rep, rep);
        m.roughnessMap = withRepeat(w.rough, rep, rep);
        for (const t of [m.map, m.normalMap, m.roughnessMap])
          t && owned.push(t);
        m.normalScale.set(1, 1);
        m.roughness = 1; // the roughness map carries the real values
        m.needsUpdate = true;
      };
      apply(mats.slat, 0.2);
      apply(mats.fabric, 0.35);
      timer = setTimeout(onReady, 250);
    } else
      (async () => {
        // 1) real slat texture set if it exists, otherwise the original grey fabric (temporary stand-in)
        const [rA, rN, rR] = await Promise.all([
          loadTexture(S.albedo, { srgb: true, aniso }),
          !lite ? loadTexture(S.normal, { aniso }) : null,
          !lite ? loadTexture(S.roughness, { aniso }) : null,
        ]);
        const real = !!rA;
        const albedo =
          rA ?? (await loadTexture(S.fallbackAlbedo, { srgb: true, aniso }));
        if (!alive) {
          [albedo, rN, rR].forEach((t) => t?.dispose());
          return;
        }
        if (!albedo) {
          onReady(); // never block the page on a missing texture
          return;
        }

        // real photos: one image covers `tileMeters` of slat (UVs are 0.2 m per repeat)
        if (real) {
          const rep = 0.2 / S.tileMeters;
          for (const t of [albedo, rN, rR]) t?.repeat.set(rep, rep);
        }
        let normal = rN,
          rough = rR;
        if (!normal || !rough) {
          // missing maps are derived from the albedo (fine for fabric, a placeholder for wood: supply real maps)
          const img = albedo.image as HTMLImageElement;
          const cap = real ? (lite ? 1024 : 2048) : Infinity;
          const k = Math.min(lite ? 0.5 : 1, cap / img.width);
          const d = deriveMaps(
            img,
            Math.round(img.width * k),
            Math.round(img.height * k),
            lite ? 3 : 4.5,
          );
          if (real)
            for (const t of [d.normal, d.rough])
              t.repeat.set(0.2 / S.tileMeters, 0.2 / S.tileMeters);
          normal = normal ?? d.normal;
          rough = rough ?? d.rough;
          if (normal !== d.normal) d.normal.dispose();
          if (rough !== d.rough) d.rough.dispose();
        }
        normal.anisotropy = rough.anisotropy = aniso;
        owned.push(albedo, normal, rough);
        baseAlbedo.current = albedo;
        for (const m of [mats.slat, mats.fabric]) {
          m.map = albedo;
          m.normalMap = normal;
          m.normalScale.set(1, 1);
          m.roughnessMap = rough;
          m.needsUpdate = true;
        }
        timer = setTimeout(onReady, 250);

        // 2) optional per-finish swatch photos (data/productVariations.ts -> `map`)
        finishes.forEach(async (f, i) => {
          if (!f.map) return;
          const t = await loadTexture(f.map, { srgb: true, aniso });
          if (!alive) return t?.dispose();
          if (!t) return;
          if (real) t.repeat.set(0.2 / S.tileMeters, 0.2 / S.tileMeters);
          owned.push(t);
          finishTex.current[i] = t;
        });
      })();
    const safety = setTimeout(onReady, 6000);
    return () => {
      alive = false;
      clearTimeout(safety);
      if (timer) clearTimeout(timer);
      owned.forEach((t) => t.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mats, gl, tier]);

  useEffect(
    () => () => Object.values(mats).forEach((m) => m.dispose()),
    [mats],
  );

  const target = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    const idx = store.current.finish;
    const ft = finishTex.current[idx] ?? null;
    // a finish with its own photo swaps the texture and shows it in true colour; otherwise ease a tint over the base texture
    const tex = ft ?? baseAlbedo.current;
    if (tex && mats.slat.map !== tex) {
      mats.slat.map = tex;
      mats.fabric.map = tex;
    }
    if (ft) target.set("#ffffff");
    else target.set(finishes[idx]?.hex ?? finishes[0].hex).multiplyScalar(1.22);
    mats.slat.color.lerp(target, 1 - Math.exp(-7 * dt));
    mats.fabric.color.copy(mats.slat.color);
  });

  return <Ctx.Provider value={mats}>{children}</Ctx.Provider>;
}
