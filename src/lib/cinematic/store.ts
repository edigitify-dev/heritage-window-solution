import type { MutableRefObject } from "react";
import { createSampler, type CameraSample } from "./cameraUtils";
import { KEYFRAMES } from "./cameraKeyframes";

export type Tier = "full" | "lite" | "static";

/** Mutable, non-reactive state shared by the DOM overlays and the 3D scene (no re-renders). */
export interface ExperienceStore {
  /** raw scroll progress from ScrollTrigger */
  target: number;
  /** smoothed progress used by camera + overlays */
  value: number;
  sample: CameraSample;
  /** slat tilt requested by the hero light control (radians) */
  modeTilt: number;
  /** selected finish index */
  finish: number;
  /** additive tilt used by the "tilt the slats" demo button */
  demoTilt: number;
  /** tilt actually applied to the slats this frame (written by the scene) */
  appliedTilt: number;
  /** pointer is hovering a product panel (index) or -1 */
  hovered: number;
}

export const sampleAt = createSampler(KEYFRAMES);

export const createStore = (): ExperienceStore => ({
  target: 0,
  value: 0,
  sample: { ...sampleAt(0) },
  modeTilt: 1.28,
  finish: 0,
  demoTilt: 0,
  appliedTilt: 1.28,
  hovered: -1,
});

export type StoreRef = MutableRefObject<ExperienceStore>;
