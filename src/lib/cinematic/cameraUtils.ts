import type { CameraKeyframe } from "./cameraKeyframes";

export interface CameraSample {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
  fov: number;
  tilt: number;
  blur: number;
  veil: number;
  fit: number;
}

const CH = [
  "px",
  "py",
  "pz",
  "lx",
  "ly",
  "lz",
  "fov",
  "tilt",
  "blur",
  "veil",
  "fit",
] as const;

const flat = (k: CameraKeyframe) => [
  k.pos[0],
  k.pos[1],
  k.pos[2],
  k.look[0],
  k.look[1],
  k.look[2],
  k.fov,
  k.tilt,
  k.blur,
  k.veil,
  k.fit,
];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth01 = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
export const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

/**
 * Builds a sampler over the keyframes using cubic Hermite interpolation per channel.
 * Tangents come from neighbouring keyframes (so velocity is continuous through a move, without overshoot)
 * and are zero at `hold` keyframes (deliberate rests). The returned object is reused.
 */
export function createSampler(kfs: CameraKeyframe[]) {
  const n = kfs.length;
  const vals = kfs.map(flat);
  const tang = vals.map((v, i) =>
    v.map((_, c) => {
      const kf = kfs[i];
      if (kf.hold || i === 0 || i === n - 1) return 0;
      // monotone tangent (harmonic mean of adjacent slopes): smooth, but never overshoots a keyframe
      const s0 = (vals[i][c] - vals[i - 1][c]) / (kfs[i].p - kfs[i - 1].p);
      const s1 = (vals[i + 1][c] - vals[i][c]) / (kfs[i + 1].p - kfs[i].p);
      return s0 * s1 > 0 ? (2 * s0 * s1) / (s0 + s1) : 0;
    }),
  );
  const out = {} as CameraSample;
  let seg = 0;
  return (pRaw: number): CameraSample => {
    const p = clamp01(pRaw);
    while (seg > 0 && p < kfs[seg].p) seg--;
    while (seg < n - 2 && p > kfs[seg + 1].p) seg++;
    const a = kfs[seg],
      b = kfs[seg + 1];
    const h = b.p - a.p;
    const u = h > 0 ? clamp01((p - a.p) / h) : 0;
    const u2 = u * u,
      u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1,
      h10 = u3 - 2 * u2 + u,
      h01 = -2 * u3 + 3 * u2,
      h11 = u3 - u2;
    for (let c = 0; c < CH.length; c++) {
      out[CH[c]] =
        h00 * vals[seg][c] +
        h10 * h * tang[seg][c] +
        h01 * vals[seg + 1][c] +
        h11 * h * tang[seg + 1][c];
    }
    out.tilt = Math.min(1.28, Math.max(0, out.tilt));
    out.blur = Math.max(0, out.blur);
    out.veil = clamp01(out.veil);
    out.fit = clamp01(out.fit);
    return out;
  };
}

/** Vertical FOV (degrees) adjusted for narrow viewports so wide subjects still fit. */
export function fitFov(fov: number, fit: number, aspect: number) {
  const boost = 1 + (Math.min(2.1, Math.max(1, 1.6 / aspect)) - 1) * fit;
  const f =
    2 * Math.atan(Math.tan((fov * Math.PI) / 360) * boost) * (180 / Math.PI);
  return Math.min(f, 85);
}
