"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { WINDOW, FINALE_PATTERN_POS } from "@/lib/cinematic/sceneConfig";
import {
  ASSETS,
  loadTexture,
  withRepeat,
  type Surface,
} from "@/lib/cinematic/assets";
import type { Tier } from "@/lib/cinematic/store";
import Plant from "./Plant";

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

function plankTexture() {
  const [c, x] = canvas(1024, 1024);
  const planks = 8,
    pw = 1024 / planks;
  for (let i = 0; i < planks; i++) {
    const l = 44 + ((i * 37) % 11);
    x.fillStyle = `hsl(28 ${24 + (i % 3) * 3}% ${l}%)`;
    x.fillRect(i * pw, 0, pw, 1024);
    for (let g = 0; g < 70; g++) {
      x.strokeStyle = `rgba(60,38,20,${0.04 + ((g * 13) % 7) * 0.006})`;
      x.beginPath();
      const gx = i * pw + ((g * 41) % pw);
      x.moveTo(gx, 0);
      x.bezierCurveTo(gx + 6, 300, gx - 6, 700, gx + 2, 1024);
      x.stroke();
    }
    x.fillStyle = "rgba(30,18,8,.35)";
    x.fillRect(i * pw, 0, 2, 1024);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 8);
  t.anisotropy = 8;
  return t;
}

function skyTexture() {
  const [c, x] = canvas(1024, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#fff3d8");
  g.addColorStop(0.6, "#f6dca8");
  g.addColorStop(1, "#d9b97d");
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 512);
  x.filter = "blur(14px)";
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(${52 + (i % 4) * 8},${68 + (i % 5) * 6},${40 + (i % 3) * 6},.72)`;
    x.beginPath();
    x.ellipse(
      (i * 83) % 1024,
      400 + ((i * 47) % 110),
      70 + (i % 5) * 16,
      48 + (i % 4) * 16,
      0,
      0,
      7,
    );
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft diagonal bands of warm light, used as the finale backdrop (stand-in for sun through slats). */
function lightBandsTexture() {
  const [c, x] = canvas(1024, 512);
  x.clearRect(0, 0, 1024, 512);
  x.filter = "blur(18px)";
  for (let i = 0; i < 9; i++) {
    const y0 = -120 + i * 80;
    const g = x.createLinearGradient(0, y0, 0, y0 + 60);
    g.addColorStop(0, "rgba(255,226,170,0)");
    g.addColorStop(0.5, "rgba(255,226,170,.95)");
    g.addColorStop(1, "rgba(255,226,170,0)");
    x.fillStyle = g;
    x.save();
    x.translate(512, 256);
    x.rotate(-0.38);
    x.translate(-512, -256);
    x.fillRect(-300, y0 + 120, 1700, 70);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const std = (color: string, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

// room dimensions that the tiling maths needs (metres), mirrored from the meshes below
const wallH = 3.1;
// the window wall's room-side surface. Pushed 13.5 cm towards the room so the blind's head rail (front at z = 0.1325)
// sits flush with it, recessed into the opening between the two side walls instead of floating in front of them.
const WALL_FRONT = 0.135;
const WALL_D = 0.3 + WALL_FRONT; // back face stays at z = -0.3
const LEFT_W = 35 - WINDOW.halfW;
const RIGHT_W = 45 - WINDOW.halfW;

/**
 * Room shell + furniture.
 *
 * Every surface starts as a procedural stand-in. If a real image exists for it
 * (see src/lib/cinematic/assets.ts) it is loaded in the background and swapped in,
 * so the page never waits on, or breaks without, any image.
 */
export default function Room({
  tier = "full",
}: {
  tier?: Exclude<Tier, "static">;
}) {
  const gl = useThree((s) => s.gl);

  const r = useMemo(() => {
    const floorMap = plankTexture();
    const sky = skyTexture();
    const bands = lightBandsTexture();
    const boxes = new Map<string, THREE.BufferGeometry>();
    return {
      floorMap,
      sky,
      bands,
      floor: new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.55 }),
      // three wall materials (not one) so each can tile at the right real-world size
      wallL: std("#cbbba3", 0.95),
      wallR: std("#cbbba3", 0.95),
      wallS: std("#cbbba3", 0.95),
      ceil: std("#e4dacb", 0.95),
      skirting: std("#e9e2d6", 0.55),
      sofa: std("#b6a389", 0.92),
      cushion: std("#cdbea6", 0.95),
      wood: std("#6f573f", 0.5),
      pot: std("#8d7c68", 0.7),
      rug: std("#ddd1bb", 1),
      artFrame: std("#2a221b", 0.6),
      skyMat: new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }),
      patternMat: new THREE.MeshBasicMaterial({
        map: bands,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      rbox: (w: number, h: number, d: number, rad = 0.05) => {
        const key = `${w}|${h}|${d}|${rad}`;
        let g = boxes.get(key);
        if (!g) boxes.set(key, (g = new RoundedBoxGeometry(w, h, d, 4, rad)));
        return g;
      },
      boxes,
    };
  }, []);

  const skyMesh = useRef<THREE.Mesh>(null);
  const patternMesh = useRef<THREE.Mesh>(null);
  const [art, setArt] = useState<{ tex: THREE.Texture; h: number } | null>(
    null,
  );

  // ---- swap in real photos when they exist ------------------------------------------------
  useEffect(() => {
    let alive = true;
    const owned: THREE.Texture[] = [];
    const keep = <T extends THREE.Texture | null>(t: T): T => {
      if (t) owned.push(t);
      return t;
    };
    const aniso = Math.min(
      gl.capabilities.getMaxAnisotropy(),
      tier === "lite" ? 4 : 16,
    );
    const lite = tier === "lite";

    // a tiling PBR surface applied to one or more materials, each with its own real-world size
    const surface = async (
      cfg: Surface,
      targets: { mat: THREE.MeshStandardMaterial; w: number; h: number }[],
    ) => {
      const [map, normal, rough] = await Promise.all([
        loadTexture(cfg.albedo, { srgb: true, aniso }),
        !lite && cfg.normal ? loadTexture(cfg.normal, { aniso }) : null,
        !lite && cfg.roughness ? loadTexture(cfg.roughness, { aniso }) : null,
      ]);
      if (!alive) return [map, normal, rough].forEach((t) => t?.dispose());
      if (!map) return; // no albedo -> keep the procedural look
      keep(map);
      keep(normal);
      keep(rough);
      for (const { mat, w, h } of targets) {
        const rx = w / cfg.tileMeters,
          ry = h / cfg.tileMeters;
        mat.map = keep(withRepeat(map, rx, ry));
        mat.normalMap = keep(withRepeat(normal, rx, ry));
        mat.roughnessMap = keep(withRepeat(rough, rx, ry));
        mat.color.set(cfg.tint ?? "#ffffff"); // true photo colour
        mat.roughness = rough ? 1 : (cfg.roughnessValue ?? 0.9);
        mat.needsUpdate = true;
      }
    };

    const A = ASSETS.room;
    surface(A.floor, [{ mat: r.floor, w: 80, h: 40 }]);
    surface(A.wall, [
      { mat: r.wallL, w: LEFT_W, h: wallH },
      { mat: r.wallR, w: RIGHT_W, h: wallH },
      { mat: r.wallS, w: 40, h: wallH },
    ]);
    surface(A.ceiling, [{ mat: r.ceil, w: 80, h: 40 }]);

    // simple tiling colour images for furniture
    const simple = async (
      url: string,
      mat: THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[],
      rx: number,
      ry: number,
    ) => {
      const t = await loadTexture(url, { srgb: true, aniso, repeat: [rx, ry] });
      if (!alive) return t?.dispose();
      if (!t) return;
      keep(t);
      for (const m of Array.isArray(mat) ? mat : [mat]) {
        m.map = t;
        m.color.set("#ffffff");
        m.needsUpdate = true;
      }
    };
    simple(A.rug.image, r.rug, 3.6 / A.rug.tileMeters, 2.8 / A.rug.tileMeters);
    simple(A.sofa.image, [r.sofa, r.cushion], A.sofa.repeat, A.sofa.repeat);
    simple(A.wood.image, r.wood, A.wood.repeat, 1);

    // the view through the window
    loadTexture(A.outside.image, { srgb: true, aniso, clamp: true }).then(
      (t) => {
        if (!alive) return t?.dispose();
        if (!t) return;
        keep(t);
        const img = t.image as { width: number; height: number };
        r.skyMat.map = t;
        r.skyMat.color.set(A.outside.tint);
        r.skyMat.needsUpdate = true;
        // keep the photo's own proportions (the plane is 16:9)
        skyMesh.current?.scale.set(img.width / img.height / (16 / 9), 1, 1);
      },
    );

    // sunlight stripes for the finale
    loadTexture(A.lightPattern.image, { srgb: true, aniso, clamp: true }).then(
      (t) => {
        if (!alive) return t?.dispose();
        if (!t) return;
        keep(t);
        r.patternMat.map = t;
        r.patternMat.opacity = A.lightPattern.opacity;
        r.patternMat.needsUpdate = true;
      },
    );

    // framed picture on the wall
    loadTexture(A.wallArt.image, { srgb: true, aniso, clamp: true }).then(
      (t) => {
        if (!alive) return t?.dispose();
        if (!t) return;
        keep(t);
        const img = t.image as { width: number; height: number };
        // fixed frame size: crop the picture's sides (cover-fit) instead of stretching it
        const frame = A.wallArt.width / A.wallArt.height;
        const imgAspect = img.width / img.height;
        t.repeat.x = Math.min(1, frame / imgAspect);
        t.offset.x = (1 - t.repeat.x) / 2;
        setArt({ tex: t, h: A.wallArt.height });
      },
    );

    return () => {
      alive = false;
      owned.forEach((t) => t.dispose());
    };
  }, [gl, tier, r]);

  useEffect(
    () => () => {
      const dispose = (o: unknown) =>
        (o as { dispose?: () => void }).dispose?.();
      [
        r.floorMap,
        r.sky,
        r.bands,
        r.floor,
        r.wallL,
        r.wallR,
        r.wallS,
        r.ceil,
        r.skirting,
        r.sofa,
        r.cushion,
        r.wood,
        r.pot,
        r.rug,
        r.artFrame,
        r.skyMat,
        r.patternMat,
      ].forEach(dispose);
      r.boxes.forEach(dispose);
    },
    [r],
  );

  const { halfW } = WINDOW;
  const artMat = useMemo(
    () =>
      art
        ? new THREE.MeshBasicMaterial({ map: art.tex, toneMapped: true })
        : null,
    [art],
  );
  useEffect(() => () => artMat?.dispose(), [artMat]);

  const skirtH = 0.09;
  const A = ASSETS.room.wallArt;

  return (
    <group name="Room">
      {/* shell */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[5, 0, 18]}
        receiveShadow
        material={r.floor}
      >
        <planeGeometry args={[80, 40]} />
      </mesh>
      <mesh position={[5, 3.05, 18]} material={r.ceil} castShadow receiveShadow>
        <boxGeometry args={[80, 0.1, 40]} />
      </mesh>
      <mesh
        position={[
          -(35 + halfW) / 2,
          wallH / 2 - 0.05,
          -(0.3 - WALL_FRONT) / 2,
        ]}
        material={r.wallL}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[LEFT_W, wallH, WALL_D]} />
      </mesh>
      <mesh
        position={[(45 + halfW) / 2, wallH / 2 - 0.05, -(0.3 - WALL_FRONT) / 2]}
        material={r.wallR}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[RIGHT_W, wallH, WALL_D]} />
      </mesh>
      <mesh
        position={[-6.5, wallH / 2 - 0.05, 18]}
        material={r.wallS}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.2, wallH, 40]} />
      </mesh>

      {/* skirting boards: a small real-world detail that stops the wall/floor junction looking like a CG seam */}
      <mesh
        position={[-(35 + halfW) / 2, skirtH / 2, WALL_FRONT + 0.011]}
        material={r.skirting}
        receiveShadow
      >
        <boxGeometry args={[LEFT_W, skirtH, 0.022]} />
      </mesh>
      <mesh
        position={[(45 + halfW) / 2, skirtH / 2, WALL_FRONT + 0.011]}
        material={r.skirting}
        receiveShadow
      >
        <boxGeometry args={[RIGHT_W, skirtH, 0.022]} />
      </mesh>

      {/* what is outside the window */}
      <mesh ref={skyMesh} position={[0, 2, -3]} material={r.skyMat}>
        <planeGeometry args={[16, 9]} />
      </mesh>

      {/* optional framed picture above the sofa (only rendered when wall_art.jpg exists) */}
      {art && artMat && (
        <group position={[A.x, A.y, WALL_FRONT + 0.02]}>
          <mesh material={r.artFrame} castShadow>
            <boxGeometry args={[A.width + 0.05, art.h + 0.05, 0.03]} />
          </mesh>
          <mesh material={artMat} position={[0, 0, 0.0165]}>
            <planeGeometry args={[A.width, art.h]} />
          </mesh>
        </group>
      )}

      {/* furniture cluster, kept left so the frontal blind shot stays clear */}
      <mesh
        material={r.rug}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-2.7, 0.006, 1.6]}
        receiveShadow
      >
        <planeGeometry args={[3.6, 2.8]} />
      </mesh>
      <group position={[-3.2, 0, 2.5]}>
        <mesh
          material={r.sofa}
          geometry={r.rbox(2.2, 0.3, 0.95, 0.04)}
          position={[0, 0.25, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          material={r.sofa}
          geometry={r.rbox(2.2, 0.55, 0.2, 0.06)}
          position={[0, 0.62, 0.38]}
          castShadow
          receiveShadow
        />
        {[-1.09, 1.09].map((x) => (
          <mesh
            key={x}
            material={r.sofa}
            geometry={r.rbox(0.18, 0.5, 0.95, 0.06)}
            position={[x, 0.45, 0]}
            castShadow
            receiveShadow
          />
        ))}
        {[-0.5, 0.5].map((x) => (
          <mesh
            key={x}
            material={r.cushion}
            geometry={r.rbox(0.98, 0.16, 0.78, 0.07)}
            position={[x, 0.47, -0.04]}
            castShadow
            receiveShadow
          />
        ))}
        {[-0.5, 0.5].map((x) => (
          <mesh
            key={x}
            material={r.cushion}
            geometry={r.rbox(0.92, 0.4, 0.16, 0.07)}
            position={[x, 0.72, 0.24]}
            rotation={[-0.14, 0, 0]}
            castShadow
            receiveShadow
          />
        ))}
      </group>
      <group position={[-2.3, 0, 1.0]}>
        <mesh
          material={r.wood}
          position={[0, 0.14, 0]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.34, 0.4, 0.28, 40]} />
        </mesh>
        <mesh material={r.wood} position={[0, 0.3, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.035, 48]} />
        </mesh>
        <mesh material={r.pot} position={[0.1, 0.42, 0.05]} castShadow>
          <cylinderGeometry args={[0.05, 0.065, 0.2, 20]} />
        </mesh>
      </group>
      <Plant tier={tier} />

      {/* finale backdrop */}
      <mesh
        ref={patternMesh}
        position={FINALE_PATTERN_POS}
        material={r.patternMat}
      >
        <planeGeometry args={[5.5, 3.2]} />
      </mesh>
    </group>
  );
}
