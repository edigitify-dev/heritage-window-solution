import { smooth01 } from "./cameraUtils";

/** Total pinned scroll distance, in viewport heights. */
export const SCROLL_VH = { full: 9, lite: 6 } as const;

export type StageId =
  | "label"
  | "material"
  | "profile"
  | "mechanism"
  | "finishes"
  | "collection"
  | "finale";

/** [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd] in scroll progress. */
export const WINDOWS: Record<StageId, [number, number, number, number]> = {
  label: [0.17, 0.215, 0.255, 0.3],
  material: [0.31, 0.35, 0.405, 0.445],
  profile: [0.505, 0.545, 0.59, 0.63],
  mechanism: [0.63, 0.665, 0.75, 0.785],
  finishes: [0.805, 0.84, 0.87, 0.895],
  collection: [0.895, 0.93, 0.95, 0.972],
  finale: [0.972, 0.995, 1.2, 1.3],
};

/** Hero UI dissolves between these progress values (stage 02). */
export const HERO_OUT: [number, number] = [0, 0.07];

export const stageValue = (p: number, w: [number, number, number, number]) =>
  smooth01((p - w[0]) / (w[1] - w[0])) *
  (1 - smooth01((p - w[2]) / (w[3] - w[2])));

export const heroValue = (p: number) =>
  1 - smooth01((p - HERO_OUT[0]) / (HERO_OUT[1] - HERO_OUT[0]));

export const DOTS = [
  { id: "space", label: "The space", p: 0, upto: 0.28 },
  { id: "material", label: "01 / Material", p: 0.37, upto: 0.48 },
  { id: "profile", label: "02 / Profile", p: 0.565, upto: 0.63 },
  { id: "mechanism", label: "03 / Mechanism", p: 0.705, upto: 0.8 },
  { id: "finishes", label: "04 / Finishes", p: 0.855, upto: 0.9 },
  { id: "range", label: "05 / Range", p: 0.945, upto: 2 },
] as const;

export const activeDot = (p: number) => DOTS.findIndex((d) => p < d.upto);

/** The single side indicator: five numbered stages (matches the "05 / Collection" label). 01 stays active from the hero through Material. */
export const STAGES = [
  { n: "01", label: "Material", p: 0.37 },
  { n: "02", label: "Profile", p: 0.565 },
  { n: "03", label: "Mechanism", p: 0.705 },
  { n: "04", label: "Finishes", p: 0.855 },
  { n: "05", label: "Range", p: 0.945 },
] as const;

export const activeStage = (p: number) => {
  const d = activeDot(p); // 0 space, 1 material, 2 profile, 3 mechanism, 4 finishes, 5 range
  return d <= 1 ? 0 : Math.min(d - 1, STAGES.length - 1);
};

/** Writes opacity / blur / translate for one overlay. Skips DOM writes when unchanged. */
export function writeOverlay(
  el: HTMLElement,
  v: number,
  dir: 1 | -1,
  strength = 10,
  travel = 26,
  scale = 0,
) {
  const key = Math.round(v * 200);
  if ((el as HTMLElement & { _k?: number })._k === key) return;
  (el as HTMLElement & { _k?: number })._k = key;
  const inv = 1 - v;
  el.style.opacity = String(v);
  el.style.filter =
    inv > 0.002 ? `blur(${(inv * strength).toFixed(2)}px)` : "none";
  el.style.transform = `translate3d(0,${(dir * inv * travel).toFixed(1)}px,0) scale(${(1 - inv * scale).toFixed(4)})`;
  el.style.visibility = v < 0.01 ? "hidden" : "visible";
  el.style.pointerEvents = v < 0.5 ? "none" : "";
}
