import * as THREE from "three";

/**
 * ONE place that lists every real image the 3D scene can use.
 *
 * How it works: each slot below is OPTIONAL. If the file exists in /public, the scene uses it.
 * If the file is missing (404), the scene silently keeps its procedural stand-in, so you can
 * add images one at a time and nothing breaks.
 *
 * To use a different file name or format (.webp / .webp), just edit the path here.
 * Paths are relative to /public.
 *
 * `tileMeters` = how many real-world metres ONE copy of the image covers. The image is repeated
 * across the surface, so tiling images must be SEAMLESS (they must repeat with no visible edge).
 */

export type Surface = {
  albedo: string; // colour photo (sRGB)
  normal?: string; // optional normal map (linear, OpenGL / Y+ style)
  roughness?: string; // optional roughness map (greyscale, linear)
  tileMeters: number;
  tint?: string; // optional colour multiplied over the albedo; leave undefined for true photo colour
  roughnessValue?: number; // used only when there is no roughness map
};

export const ASSETS = {
  /** The blind slats themselves (stages 04-07). Grain / weave must run LEFT-RIGHT in the image. */
  slat: {
    /**
     * "procedural" = a premium woven-thread fabric generated in code (individual threads, slubs, soft sheen).
     *                Colour comes from the finish swatches. Needs NO image files. Best for macro close-ups.
     * "photo"      = use the image files below (only worth it with a real, high-resolution, shot-flat product scan).
     */
    mode: "procedural" as "procedural" | "photo",
    /** procedural weave: one generated tile covers `tileMeters`; `strength` = how deep the threads read (2-4). */
    weave: { tileMeters: 0.05, strength: 2.6 },
    albedo: "/textures/slat/slat_albedo.webp",
    normal: "/textures/slat/slat_normal.webp",
    roughness: "/textures/slat/slat_roughness.webp",
    tileMeters: 0.8, // one image = 80 cm of slat length
    /** Used when the files above are missing: the original grey fabric. */
    fallbackAlbedo: "/textures/blind-fabric.webp",
  },

  room: {
    floor: {
      albedo: "/textures/room/floor_albedo.webp",
      normal: "/textures/room/floor_normal.webp",
      roughness: "/textures/room/floor_roughness.webp",
      tileMeters: 2, // planks must run TOP-TO-BOTTOM in the image (they then run towards the window)
      roughnessValue: 0.55,
    } satisfies Surface,
    wall: {
      albedo: "/textures/room/wall_albedo.webp",
      normal: "/textures/room/wall_normal.webp",
      roughness: "/textures/room/wall_roughness.webp",
      tileMeters: 2,
      roughnessValue: 0.95,
    } satisfies Surface,
    ceiling: {
      albedo: "/textures/room/ceiling_albedo.webp",
      normal: "/textures/room/ceiling_normal.webp",
      tileMeters: 2,
      roughnessValue: 0.95,
    } satisfies Surface,

    /** What you see THROUGH the window, behind the blinds. Single image (not tiled). */
    outside: { image: "/textures/room/outside.webp", tint: "#ffffff" },

    /** Soft furnishings. Simple tiling colour images, no PBR set needed. */
    rug: { image: "/textures/room/rug.webp", tileMeters: 1.2 },
    sofa: { image: "/textures/room/sofa_fabric.webp", repeat: 3 },
    wood: { image: "/textures/room/side_table_wood.webp", repeat: 2 },

    /** Optional real plant model (GLB). When present it replaces the generated plant. `height` = metres, x/z = floor position. */
    plant: { glb: "/models/plant.glb", height: 1.15, x: -2.75, z: 0.55 },

    /** Picture on the wall above the sofa. Shown only if the file exists. */
    wallArt: {
      image: "/textures/room/wall_art.webp",
      width: 0.9, // narrower frame; the picture is cropped at the sides to fit
      height: 1.3745, // fixed: the old height (1.1 wide x the image's 1122:1402 ratio)
      x: -2.7,
      y: 1.62,
    },

    /** Finale: sunlight stripes on the wall. BLACK background, warm light bands (it is added over the wall). */
    lightPattern: { image: "/textures/room/light_pattern.webp", opacity: 0.6 },
  },

  /** Lift cords: a generated three-strand twisted rope. `color` = rope colour (try "#c2ad8a" natural cotton, "#8a6f52" brown, "#e8e1d2" white). */
  cord: { color: "#c2ad8a" },

  /** Optional HDRI used for reflections on slats, metal and the rail (not shown as a background). */
  environment: { hdr: "/textures/env/room.hdr", intensity: 0.6 },

  /** Product photos for the 10 collection panels: /images/products/<slug>.webp */
  product: (slug: string) => `/images/products/${slug}.webp`,
} as const;

// ---------------------------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------------------------

const loader = new THREE.TextureLoader();

/** Loads a texture, or resolves to null when the file is missing / broken. Never throws. */
export async function loadTexture(
  url: string,
  opts: {
    srgb?: boolean;
    aniso?: number;
    repeat?: [number, number];
    clamp?: boolean;
  } = {},
): Promise<THREE.Texture | null> {
  try {
    const t = await loader.loadAsync(url);
    t.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = opts.clamp
      ? THREE.ClampToEdgeWrapping
      : THREE.RepeatWrapping;
    t.anisotropy = opts.aniso ?? 8;
    if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
    return t;
  } catch {
    return null;
  }
}

/** Same image, own repeat (cheap: shares the pixels, so one photo can tile differently on several meshes). */
export function withRepeat(
  src: THREE.Texture | null,
  rx: number,
  ry: number,
): THREE.Texture | null {
  if (!src) return null;
  const t = src.clone();
  t.needsUpdate = true;
  t.repeat.set(rx, ry);
  return t;
}
