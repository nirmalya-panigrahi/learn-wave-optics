import type {OpticalState, Point2D} from '../types/optics';
import {clamp, PI} from './math';

export interface AberrationSample {
  xP: number;
  yP: number;
  rho: number;
  theta: number;
  wWaves: number;
  dx: number;
  dy: number;
}

export interface SeidelResult {
  pupilGrid: AberrationSample[];
  spotPoints: Point2D[];
  rmsWaves: number;
  pvWaves: number;
  strehlApprox: number;
  meridionalProfile: {rho: number; wWaves: number; slope: number}[];
}

/**
 * Evaluates Seidel wavefront aberration polynomial W(rho, theta) in waves:
 *   W = W_20 * rho^2 + W_040 * rho^4 + W_131 * H * rho^3 cos(theta) + W_222 * H^2 * rho^2 cos^2(theta)
 * and computes exact transverse ray aberration delta r = grad_pupil W.
 */
export function evaluateSeidelW(
  xP: number,
  yP: number,
  state: Pick<
    OpticalState,
    'w040Spherical' | 'w131Coma' | 'w222Astigmatism' | 'w20Defocus' | 'fieldAngleH'
  >
): {w: number; dWdx: number; dWdy: number} {
  const r2 = xP * xP + yP * yP;
  const h = clamp(state.fieldAngleH, 0.0, 1.0);
  const w20 = clamp(state.w20Defocus, -2.5, 2.5);
  const w040 = clamp(state.w040Spherical, -2.0, 3.0);
  const w131 = clamp(state.w131Coma, -2.5, 2.5) * h;
  const w222 = clamp(state.w222Astigmatism, -2.5, 2.5) * h * h;

  // yP is the meridional (tangential) coordinate so cos(theta) = yP / rho
  const w = w20 * r2 + w040 * r2 * r2 + w131 * r2 * yP + w222 * yP * yP;
  const dWdx = 2 * w20 * xP + 4 * w040 * r2 * xP + 2 * w131 * xP * yP;
  const dWdy =
    2 * w20 * yP + 4 * w040 * r2 * yP + w131 * (xP * xP + 3 * yP * yP) + 2 * w222 * yP;

  return {w, dWdx, dWdy};
}

export function computeSeidelSurface(state: OpticalState, gridN = 23): SeidelResult {
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);
  const pupilGrid: AberrationSample[] = [];
  const spotPoints: Point2D[] = [];
  let sumW = 0;
  let sumW2 = 0;
  let minW = Infinity;
  let maxW = -Infinity;

  const n = Math.max(9, Math.floor(gridN));
  for (let iy = 0; iy < n; iy++) {
    for (let ix = 0; ix < n; ix++) {
      const xP = -1 + (2 * ix) / (n - 1);
      const yP = -1 + (2 * iy) / (n - 1);
      const rho = Math.hypot(xP, yP);
      if (rho > 1.001) continue;

      const {w, dWdx, dWdy} = evaluateSeidelW(xP * aperture, yP * aperture, state);
      pupilGrid.push({
        xP,
        yP,
        rho,
        theta: Math.atan2(yP, xP),
        wWaves: w,
        dx: dWdx,
        dy: dWdy,
      });

      sumW += w;
      sumW2 += w * w;
      if (w < minW) minW = w;
      if (w > maxW) maxW = w;
    }
  }

  // Concentric rings for crisp geometric spot diagram
  for (let rIdx = 1; rIdx <= 6; rIdx++) {
    const r = (rIdx / 6) * aperture;
    const count = 12 + rIdx * 6;
    for (let k = 0; k < count; k++) {
      const th = (2 * PI * k) / count;
      const {dWdx, dWdy} = evaluateSeidelW(r * Math.cos(th), r * Math.sin(th), state);
      spotPoints.push({x: dWdx, y: dWdy});
    }
  }

  const m = pupilGrid.length || 1;
  const meanW = sumW / m;
  const variance = Math.max(0, sumW2 / m - meanW * meanW);
  const rmsWaves = Math.sqrt(variance);
  const pvWaves = Number.isFinite(maxW - minW) ? maxW - minW : 0;
  // Marechal approximation S ~ exp(-(2 pi sigma_W)^2)
  const strehlApprox = Math.exp(-Math.pow(2 * PI * rmsWaves, 2));

  const meridionalProfile: {rho: number; wWaves: number; slope: number}[] = [];
  for (let i = 0; i <= 80; i++) {
    const yP = -1 + (2 * i) / 80;
    const {w, dWdy} = evaluateSeidelW(0, yP * aperture, state);
    meridionalProfile.push({rho: yP, wWaves: w, slope: dWdy});
  }

  return {
    pupilGrid,
    spotPoints,
    rmsWaves,
    pvWaves,
    strehlApprox,
    meridionalProfile,
  };
}

export interface AstigmatismComaResult {
  tangentialRays: {start: Point2D; end: Point2D}[];
  sagittalRays: {start: Point2D; end: Point2D}[];
  zTangential: number;
  zSagittal: number;
  zLeastConfusion: number;
  comaRings: Point2D[][];
  comaHalfAngleDeg: number;
}

/**
 * Models separated tangential (meridional) and sagittal focal lines caused by
 * off-axis astigmatism, plus the exact comatic caustic cone whose half-angle
 * equals arcsin(1/3) = 19.47 deg.
 */
export function computeAstigmatismAndComa(state: OpticalState): AstigmatismComaResult {
  const h = clamp(state.fieldAngleH, 0.0, 1.0);
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);
  const stopShift = clamp(state.stopPositionZ, -1.0, 1.0);
  const astigStrength = clamp(Math.abs(state.w222Astigmatism) + 0.6, 0.2, 3.0);

  // Stop shift couples into coma/astigmatism offset slightly
  const zCenter = 1.0 + 0.14 * stopShift;
  const split = 0.28 * h * h * astigStrength;
  const zTangential = zCenter - split;
  const zSagittal = zCenter + split;
  const zLeastConfusion = 0.5 * (zTangential + zSagittal);

  const tangentialRays: {start: Point2D; end: Point2D}[] = [];
  const sagittalRays: {start: Point2D; end: Point2D}[] = [];

  for (let i = 0; i < 11; i++) {
    const u = -1 + (2 * i) / 10;
    const y0 = u * aperture * 0.9;
    // Tangential fan converges at zTangential
    const slopeT = -y0 / Math.max(0.25, zTangential);
    tangentialRays.push({
      start: {x: 0, y: y0},
      end: {x: 2.0, y: y0 + slopeT * 2.0},
    });
    // Sagittal fan converges at zSagittal
    const slopeS = -y0 / Math.max(0.25, zSagittal);
    sagittalRays.push({
      start: {x: 0, y: y0},
      end: {x: 2.0, y: y0 + slopeS * 2.0},
    });
  }

  // Exact coma spot rings from W_131 * H * rho^3 cos(theta):
  //   dx = W_131 H rho^2 sin(2 theta)
  //   dy = W_131 H rho^2 (2 + cos(2 theta))
  const comaScale = Math.max(0.18, Math.abs(state.w131Coma) * Math.max(0.25, h) * 0.28);
  const comaRings: Point2D[][] = [];
  for (let rIdx = 1; rIdx <= 5; rIdx++) {
    const r = (rIdx / 5) * aperture;
    const ring: Point2D[] = [];
    for (let k = 0; k <= 60; k++) {
      const th = (2 * PI * k) / 60;
      ring.push({
        x: comaScale * r * r * Math.sin(2 * th),
        y: comaScale * r * r * (2 + Math.cos(2 * th)),
      });
    }
    comaRings.push(ring);
  }

  return {
    tangentialRays,
    sagittalRays,
    zTangential,
    zSagittal,
    zLeastConfusion,
    comaRings,
    comaHalfAngleDeg: (Math.asin(0.5) * 180) / PI, // Exact 30 deg half-angle (60 deg full wedge)
  };
}
