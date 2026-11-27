import { CAMERA_TARGETS as T, type CameraTargetName, type V3 } from "./sceneConfig";

export interface CameraKeyframe {
  id: string;
  /** scroll progress 0..1 of the pinned section */
  p: number;
  pos: V3;
  look: V3;
  fov: number;
  /** slat tilt in radians (0 = flat/open, ~1.28 = closed) */
  tilt: number;
  /** CSS blur (px) on the canvas: masks long moves like a whip-pan */
  blur: number;
  /** 0..1 fade to the page background at the end of the sequence */
  veil: number;
  /** 0..1: widen the field of view on narrow screens so the whole subject fits */
  fit: number;
  /** zero velocity here (a deliberate camera rest so the text can be read) */
  hold?: boolean;
}

type Opts = Partial<Pick<CameraKeyframe, "tilt" | "blur" | "veil" | "fit" | "hold">> & { fov: number };

const k = (id: string, p: number, target: CameraTargetName, o: Opts): CameraKeyframe => ({
  id,
  p,
  pos: T[target].pos,
  look: T[target].look,
  tilt: 0.62,
  blur: 0,
  veil: 0,
  fit: 0,
  ...o,
});

/**
 * Stage map (progress):
 * 01 hero 0.00 | 02 UI dissolves 0-0.07 | 03 arrive frontal 0.20 | 04 material 0.35
 * 05 profile 0.55 | 06 mechanism 0.67-0.75 | 07 fabric 0.84-0.87 | 08 range 0.925-0.96 | 09 exit 1.0
 */
export const KEYFRAMES: CameraKeyframe[] = [
  k("hero", 0.0, "FullAssembly", { fov: 40, fit: 1, hold: true }),
  k("approach", 0.115, "Approach", { fov: 38, fit: 1, tilt: 0.7 }),
  k("frontal", 0.2, "FrontalView", { fov: 34, fit: 1, tilt: 0.7, hold: true }),
  k("frontal-hold", 0.245, "FrontalView", { fov: 34, fit: 1, tilt: 0.7, hold: true }),
  k("material", 0.345, "MaterialDetail", { fov: 22, tilt: 0.3, hold: true }),
  k("material-hold", 0.395, "MaterialDetail", { fov: 22, tilt: 0.3, hold: true }),
  k("pan", 0.465, "SlatPan", { fov: 21, tilt: 0.3 }),
  k("profile", 0.545, "SlatProfile", { fov: 20, tilt: 0.3, hold: true }),
  k("profile-hold", 0.585, "SlatProfile", { fov: 20, tilt: 0.3, hold: true }),
  k("mech-a", 0.665, "OperatingMechanism", { fov: 20, tilt: 0.3, hold: true }),
  k("mech-b", 0.705, "OperatingMechanism", { fov: 20, tilt: 1.05, hold: true }),
  k("mech-c", 0.745, "OperatingMechanism", { fov: 20, tilt: 0.3, hold: true }),
  k("fabric-transit", 0.79, "FabricTransit", { fov: 30, tilt: 0.3, blur: 7 }),
  k("fabric", 0.84, "FabricDetail", { fov: 22, tilt: 0.3, hold: true }),
  k("fabric-hold", 0.872, "FabricDetail", { fov: 22, tilt: 0.3, hold: true }),
  k("collection-transit", 0.9, "CollectionTransit", { fov: 32, tilt: 0.3, blur: 5 }),
  k("collection", 0.925, "ProductCollection", { fov: 36, fit: 1, tilt: 0.3, hold: true }),
  k("collection-end", 0.962, "CollectionEnd", { fov: 36, fit: 1, tilt: 0.3, hold: true }),
  k("finale", 1.0, "Finale", { fov: 30, fit: 1, tilt: 0.3, blur: 10, veil: 1 }),
];
