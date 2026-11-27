// Single source of truth for the 3D world. Units are metres.
// The blind hangs on the window wall (plane z = 0), the room extends towards +z,
// the camera starts in the room and travels towards -z.

export type V3 = [number, number, number];

export const BLIND = {
  width: 3.4,
  count: 50,
  pitch: 0.05,
  chord: 0.056,
  thick: 0.0042,
  sag: 0.0065,
  topY: 2.75, // y of slat 0
  z: 0.09, // blinds hang just in front of the wall
  railH: 0.075,
} as const;

export const WINDOW = { halfW: 1.9, height: 3.0 } as const;
export const CORD_X = [-1.25, 1.25] as const;
export const MAX_TILT = 1.28; // slats fully closed
export const FOCUS_SLAT = 22; // slat used for the macro shots

export const slatY = (i: number) => BLIND.topY - i * BLIND.pitch;
export const bottomRailY = () => slatY(BLIND.count - 1) - 0.045;
export const headRailY = () => BLIND.topY + 0.07;

export const FABRIC_POS: V3 = [5.0, 1.45, 0.3];
export const COLLECTION = { cx: 10.5, y: 1.45, z: 0.42, pitch: 0.6 } as const;
export const FINALE_PATTERN_POS: V3 = [18.4, 1.5, 0.28];

/**
 * Named camera targets. Keyframes in cameraKeyframes.ts are built from these,
 * and the same names exist as empty Object3Ds under <group name="CameraTargets">
 * so they can be inspected in the scene graph.
 */
export const CAMERA_TARGETS = {
  FullAssembly: { pos: [-3.4, 1.65, 6.6], look: [-1.6, 1.3, 0] },
  Approach: { pos: [-1.7, 1.6, 5.5], look: [-0.5, 1.4, 0] },
  FrontalView: { pos: [0, 1.55, 4.5], look: [0, 1.5, 0] },
  MaterialDetail: { pos: [-0.05, 1.7, 0.3], look: [0.12, 1.652, 0.09] },
  SlatPan: { pos: [0.95, 1.69, 0.3], look: [1.15, 1.652, 0.09] },
  SlatProfile: { pos: [2.0, 1.7, 0.36], look: [1.7, 1.65, 0.09] },
  OperatingMechanism: { pos: [1.55, 1.64, 0.4], look: [1.255, 1.58, 0.09] },
  FabricTransit: { pos: [3.1, 1.6, 0.9], look: [4.2, 1.5, 0.35] },
  FabricDetail: { pos: [4.78, 1.55, 0.8], look: [5.0, 1.45, 0.3] },
  CollectionTransit: { pos: [6.6, 1.6, 2.4], look: [7.8, 1.4, 0.4] },
  ProductCollection: { pos: [8.24, 1.5, 4.2], look: [8.24, 1.4, 0.4] },
  CollectionEnd: { pos: [11.6, 1.5, 4.6], look: [11.6, 1.4, 0.4] },
  Finale: { pos: [15.5, 1.45, 1.8], look: [18.5, 1.55, 0.3] },
} satisfies Record<string, { pos: V3; look: V3 }>;

export type CameraTargetName = keyof typeof CAMERA_TARGETS;
