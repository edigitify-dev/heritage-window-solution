"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { products } from "@/data/products";
import { COLLECTION } from "@/lib/cinematic/sceneConfig";
import { damp, smooth01 } from "@/lib/cinematic/cameraUtils";
import type { StoreRef } from "@/lib/cinematic/store";
import { ASSETS } from "@/lib/cinematic/assets";

const W = 512, H = 900;
type Ctx = CanvasRenderingContext2D;

const windowBg = (c: Ctx) => {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#f8ead0");
  g.addColorStop(1, "#d6b985");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(70,82,50,.5)";
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.ellipse((i * 97) % W, H * 0.8 + ((i * 53) % 110), 60 + (i % 4) * 14, 40 + (i % 3) * 18, 0, 0, 7);
    c.fill();
  }
};
const weave = (c: Ctx, x: number, y: number, w: number, h: number, a = 0.07) => {
  for (let i = 0; i < w * h * 0.012; i++) {
    c.fillStyle = `rgba(${i % 2 ? "255,250,240" : "70,55,40"},${a})`;
    c.fillRect(x + ((i * 9301) % w), y + ((i * 49297) % h), 2, 1);
  }
};
const bar = (c: Ctx, y: number, h = 16, col = "#6a5844") => {
  c.fillStyle = col;
  c.fillRect(0, y, W, h);
};
const flat = (c: Ctx, col: string) => {
  c.fillStyle = col;
  c.fillRect(0, 0, W, H);
  weave(c, 0, 0, W, H);
};
const bands = (c: Ctx, step: number, a: string, b: string) => {
  for (let y = 0, i = 0; y < H; y += step, i++) {
    const g = c.createLinearGradient(0, y, 0, y + step);
    g.addColorStop(0, i % 2 ? a : b);
    g.addColorStop(1, i % 2 ? b : a);
    c.fillStyle = g;
    c.fillRect(0, y, W, step);
  }
};

// Procedural stand-ins for the product photography (see ASSET_REQUIREMENTS.md). Not real product imagery.
const DRAW: Record<string, (c: Ctx) => void> = {
  "zebra-blinds": (c) => {
    windowBg(c);
    for (let y = 0; y < H; y += 72) {
      const g = c.createLinearGradient(0, y, 0, y + 36);
      g.addColorStop(0, "#8d7559");
      g.addColorStop(1, "#6c573f");
      c.fillStyle = g;
      c.fillRect(0, y, W, 36);
      c.fillStyle = "rgba(255,246,228,.36)";
      c.fillRect(0, y + 36, W, 36);
    }
    bar(c, H - 20);
  },
  "roller-blinds": (c) => { flat(c, "#d9ccb5"); bar(c, H - 22); },
  "vertical-blinds": (c) => {
    for (let x = 0, i = 0; x < W; x += 46, i++) {
      const g = c.createLinearGradient(x, 0, x + 46, 0);
      g.addColorStop(0, i % 2 ? "#cdbd9f" : "#b9a785");
      g.addColorStop(1, i % 2 ? "#a99774" : "#d7c8ab");
      c.fillStyle = g;
      c.fillRect(x, 0, 46, H);
    }
    bar(c, 0, 18, "#5c4a39");
  },
  "honeycomb-blinds": (c) => { bands(c, 26, "#d2c2a6", "#a8957a"); bar(c, H - 14); },
  "cellular-blinds": (c) => { bands(c, 16, "#e0d4bf", "#bfae92"); bar(c, H - 14); },
  "roman-blinds": (c) => {
    flat(c, "#d3c4a9");
    for (let y = 70; y < H; y += 120) {
      const g = c.createLinearGradient(0, y - 40, 0, y + 50);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.6, "rgba(60,45,30,.38)");
      g.addColorStop(1, "rgba(255,248,235,.18)");
      c.fillStyle = g;
      c.fillRect(0, y - 40, W, 90);
    }
  },
  "wooden-blinds": (c) => {
    for (let y = 0, i = 0; y < H; y += 44, i++) {
      const g = c.createLinearGradient(0, y, 0, y + 44);
      g.addColorStop(0, i % 2 ? "#b08b62" : "#a37f58");
      g.addColorStop(1, "#6e5238");
      c.fillStyle = g;
      c.fillRect(0, y, W, 40);
      c.strokeStyle = "rgba(60,38,20,.25)";
      for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, y + 6 + k * 6); c.lineTo(W, y + 8 + k * 6); c.stroke(); }
    }
  },
  "triple-shade-blinds": (c) => {
    windowBg(c);
    for (let y = 0; y < H; y += 150) {
      c.fillStyle = "rgba(250,240,220,.42)"; c.fillRect(0, y, W, 50);
      c.fillStyle = "#8d7a60"; c.fillRect(0, y + 50, W, 50);
      c.fillStyle = "rgba(250,240,220,.3)"; c.fillRect(0, y + 100, W, 50);
    }
  },
  "motorised-blinds": (c) => {
    flat(c, "#d7cab3");
    const g = c.createLinearGradient(0, 0, 0, 60);
    g.addColorStop(0, "#9a8870"); g.addColorStop(1, "#5b4b3a");
    c.fillStyle = g; c.fillRect(0, 0, W, 60);
    bar(c, H - 22);
  },
  "customised-blinds": (c) => {
    flat(c, "#e5dccb");
    c.strokeStyle = "rgba(90,72,52,.7)";
    c.setLineDash([10, 8]);
    c.strokeRect(40, 60, W - 80, H - 140);
    c.setLineDash([]);
    for (let x = 40; x <= W - 40; x += 20) { c.beginPath(); c.moveTo(x, H - 60); c.lineTo(x, H - (x % 100 === 40 ? 38 : 48)); c.stroke(); }
  },
};

/** Draws the panel: the real product photo (cover-fit) when we have one, else the procedural stand-in, then the name overlay. */
function paintPanel(cv: HTMLCanvasElement, slug: string, name: string, family: string, photo?: HTMLImageElement) {
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, W, H);
  if (photo) {
    const k = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
    const dw = photo.naturalWidth * k, dh = photo.naturalHeight * k;
    c.drawImage(photo, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    (DRAW[slug] ?? DRAW["roller-blinds"])(c);
  }
  const g = c.createLinearGradient(0, H * 0.62, 0, H);
  g.addColorStop(0, "rgba(28,22,16,0)");
  g.addColorStop(1, "rgba(28,22,16,.78)");
  c.fillStyle = g;
  c.fillRect(0, H * 0.62, W, H * 0.38);
  c.fillStyle = "#f5f2ec";
  c.font = `italic 400 54px ${family}`;
  c.textBaseline = "alphabetic";
  const words = name.split(" ");
  const lines = words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : [name];
  lines.forEach((l, i) => c.fillText(l, 34, H - 70 - (lines.length - 1 - i) * 58));
}

function panelTexture(slug: string, name: string, family: string) {
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  paintPanel(cv, slug, name, family);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { t, cv };
}

const PW = 0.5, PH = 0.88;

export default function ProductCollection({ store, onSelect }: { store: StoreRef; onSelect: (slug: string) => void }) {
  const group = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);

  const res = useMemo(() => {
    const fam = (getComputedStyle(document.documentElement).getPropertyValue("--font-serif") || "").trim();
    const family = `${fam ? fam + "," : ""} Georgia, serif`;
    const made = products.map((p) => panelTexture(p.slug, p.name, family));
    const textures = made.map((m) => m.t);
    const front = textures.map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.78, transparent: true, opacity: 0 }));
    const back = new THREE.MeshStandardMaterial({ color: "#2b241c", roughness: 0.8, transparent: true, opacity: 0 });
    return { textures, canvases: made.map((m) => m.cv), family, front, back, plane: new THREE.PlaneGeometry(PW, PH), plate: new THREE.BoxGeometry(PW + 0.014, PH + 0.014, 0.012) };
  }, []);
  useEffect(() => {
    mats.current = [...res.front, res.back];
    // swap in real product photos (/images/products/<slug>.webp) as they arrive; missing files keep the stand-in
    let alive = true;
    products.forEach((p, i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        paintPanel(res.canvases[i], p.slug, p.name, res.family, img);
        res.textures[i].needsUpdate = true;
      };
      img.src = ASSETS.product(p.slug);
    });
    return () => {
      alive = false;
      res.textures.forEach((t) => t.dispose());
      res.front.forEach((m) => m.dispose());
      res.back.dispose();
      res.plane.dispose();
      res.plate.dispose();
    };
  }, [res]);

  const n = products.length;
  useFrame((_, dt) => {
    const st = store.current;
    const a = smooth01((st.value - 0.86) / 0.05);
    if (group.current) group.current.visible = a > 0.001;
    if (a > 0.001) for (const m of mats.current) m.opacity = a;
    items.current.forEach((g, i) => {
      if (!g) return;
      const h = st.hovered === i ? 1 : 0;
      const s = damp(g.scale.x, 1 + 0.06 * h, 9, dt);
      g.scale.setScalar(s);
      g.position.z = damp(g.position.z, COLLECTION.z + 0.07 * h + 0.03 * Math.sin(i * 1.7), 9, dt);
    });
  });

  return (
    <group ref={group} name="ProductCollection" visible={false}>
      {products.map((p, i) => {
        const o = i - (n - 1) / 2;
        return (
          <group
            key={p.slug}
            ref={(g) => {
              items.current[i] = g;
            }}
            position={[COLLECTION.cx + o * COLLECTION.pitch, COLLECTION.y, COLLECTION.z]}
            rotation={[0, -o * 0.02, 0]}
            onPointerOver={(e) => {
              if (store.current.value < 0.9) return;
              e.stopPropagation();
              store.current.hovered = i;
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              if (store.current.hovered === i) store.current.hovered = -1;
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              if (store.current.value < 0.9) return;
              e.stopPropagation();
              onSelect(p.slug);
            }}
          >
            <mesh geometry={res.plane} material={res.front[i]} position={[0, 0, 0.008]} />
            <mesh geometry={res.plate} material={res.back} />
          </group>
        );
      })}
    </group>
  );
}
