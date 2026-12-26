import type {OpticalState, Point2D} from '../types/optics';
import {clamp, degToRad, safeNumber} from './math';

export interface FermatTrialPath {
  u: number;
  points: Point2D[];
  opl: number;
  deltaS: number;
}

export interface FermatAnalysis {
  trueRay: Point2D[];
  trialPath: Point2D[];
  conjugateZ: number;
  gradientG: number;
  secondVariation: number;
  morseIndex: number;
  regimeLabel: string;
  oplProfile: {u: number; opl: number; deltaS: number}[];
  minOpl: number;
  maxOpl: number;
  source: Point2D;
  target: Point2D;
}

/**
 * Evaluates the parabolic GRIN refractive index n(y) = 1 - 0.5 * g^2 * y^2
 * shared between Fermat path integration and live cursor OPL readouts.
 */
export function evalFermatIndex(y: number, g: number): number {
  return Math.max(0.25, 1 - 0.5 * g * g * y * y);
}

/**
 * Numerically integrates optical path length S[gamma] = int n(y) ds along a polyline.
 */
export function integratePathOpl(points: Point2D[], g: number): number {
  let opl = 0;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const ds = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const nMid = evalFermatIndex(0.5 * (p0.y + p1.y), g);
    opl += nMid * ds;
  }
  return opl;
}

/**
 * Models a parabolic GRIN medium n(y) = 1 - 0.5 g^2 y^2 where every point on
 * the OPL graph is computed by numerically integrating the actual drawn curve
 * gamma(u). Crossing receiver position past the conjugate plane z_c = pi / g
 * genuinely flips delta^2 S from positive (minimum) to negative (saddle).
 */
export function computeFermatAnalysis(state: OpticalState): FermatAnalysis {
  const zTarget = clamp(state.receiverZ, -0.5, 2.2);
  const kappa = clamp(state.interfaceCurvatureKappa, -1.2, 1.2);
  const alpha = clamp(state.indexGradientAlpha, -0.45, 0.85);
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);
  const pert = clamp(state.pathPerturbation, -1, 1);

  // Effective GRIN focusing strength g; conjugate focus sits at x = pi / g
  const gradientG = clamp(1.18 + 0.38 * kappa + 0.55 * alpha, 0.45, 2.0);
  const conjugateZ = Math.PI / gradientG;

  const source: Point2D = {x: 0, y: 0};
  const target: Point2D = {x: Math.max(0.35, zTarget + 0.85), y: 0};
  const sampleCount = 80;

  const evalTrial = (amp: number): Point2D[] => {
    const pts: Point2D[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      const t = i / sampleCount;
      const x = source.x + t * (target.x - source.x);
      // Pure endpoint-fixed harmonic variation delta gamma(t) = A sin(pi t)
      const y = amp * aperture * 0.52 * Math.sin(Math.PI * t);
      pts.push({x, y});
    }
    return pts;
  };

  const trueRay = evalTrial(0);
  const trialPath = evalTrial(pert);
  const baseS = integratePathOpl(trueRay, gradientG);

  const oplProfile: {u: number; opl: number; deltaS: number}[] = [];
  let minOpl = Infinity;
  let maxOpl = -Infinity;

  for (let i = 0; i <= 64; i++) {
    const u = -1 + (2 * i) / 64;
    const opl = integratePathOpl(evalTrial(u), gradientG);
    const deltaS = opl - baseS;
    if (opl < minOpl) minOpl = opl;
    if (opl > maxOpl) maxOpl = opl;
    oplProfile.push({u, opl, deltaS});
  }

  // Numerical second variation d^2S/du^2 at u = 0 via central finite difference
  const du = 0.08;
  const sPlus = integratePathOpl(evalTrial(du), gradientG);
  const sMinus = integratePathOpl(evalTrial(-du), gradientG);
  const secondVariation = (sPlus - 2 * baseS + sMinus) / (du * du);

  const eps = 0.035;
  let morseIndex = 0;
  let regimeLabel = 'Strict minimum (δ²S > 0)';
  if (Math.abs(secondVariation) <= eps) {
    morseIndex = 0;
    regimeLabel = 'Conjugate caustic (δ²S ≈ 0)';
  } else if (secondVariation < 0) {
    morseIndex = 1;
    regimeLabel = 'Post-conjugate saddle / max (δ²S < 0)';
  }

  return {
    trueRay,
    trialPath,
    conjugateZ,
    gradientG,
    secondVariation,
    morseIndex,
    regimeLabel,
    oplProfile,
    minOpl: safeNumber(minOpl),
    maxOpl: safeNumber(maxOpl),
    source,
    target,
  };
}

export interface RefractedRay {
  u: number;
  start: Point2D;
  hit: Point2D;
  normal: Point2D;
  end: Point2D;
  tir: boolean;
  oplToHit: number;
  branchIndex: number;
}

export interface MalusDupinResult {
  interfacePoints: Point2D[];
  rays: RefractedRay[];
  wavefronts: Point2D[][];
  criticalAngleDeg: number | null;
  tirCount: number;
}

/**
 * Traces a normal congruence of parallel incident rays onto a curved
 * refractive interface Gamma, enforcing Snell's law and tracking exact
 * constant-OPL wavefront sheets (Malus-Dupin theorem).
 */
export function computeMalusDupin(state: OpticalState, rayCount = 19): MalusDupinResult {
  const kappa = clamp(state.interfaceCurvatureKappa, -1.2, 1.2);
  const n1 = 1.0;
  const n2 = clamp(state.indexRatio, 0.55, 2.2);
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);
  const theta0 = degToRad(clamp(state.incidenceAngleDeg, -62, 62));

  const dirIn = {x: Math.cos(theta0), y: Math.sin(theta0)};
  // Interface centered at x = 0, profile x = -0.32 * kappa * y^2
  const interfaceX = (y: number) => -0.32 * kappa * y * y;
  const interfaceSlope = (y: number) => -0.64 * kappa * y;

  const interfacePoints: Point2D[] = [];
  for (let i = 0; i <= 80; i++) {
    const y = -1.25 + (2.5 * i) / 80;
    interfacePoints.push({x: interfaceX(y), y});
  }

  const rays: RefractedRay[] = [];
  const safeCount = Math.max(3, Math.floor(rayCount));
  let tirCount = 0;

  // Initial wavefront Sigma_0 perpendicular to dirIn passing through (-1.35, 0)
  const w0Center = {x: -1.35, y: 0};
  const tangentIn = {x: -dirIn.y, y: dirIn.x};

  for (let i = 0; i < safeCount; i++) {
    const u = -1 + (2 * i) / (safeCount - 1);
    const offset = u * aperture * 0.92;
    const start: Point2D = {
      x: w0Center.x + offset * tangentIn.x,
      y: w0Center.y + offset * tangentIn.y,
    };

    // Newton solve for intersection of ray start + t * dirIn with x = -0.32*kappa*y^2
    let t = (0 - start.x) / Math.max(0.15, dirIn.x);
    for (let iter = 0; iter < 8; iter++) {
      const rx = start.x + t * dirIn.x;
      const ry = start.y + t * dirIn.y;
      const f = rx - interfaceX(ry);
      const df = dirIn.x - interfaceSlope(ry) * dirIn.y;
      if (Math.abs(df) < 1e-6) break;
      t -= f / df;
    }

    const hit: Point2D = {
      x: start.x + t * dirIn.x,
      y: start.y + t * dirIn.y,
    };

    // Unit normal pointing toward incoming medium (-x direction)
    const dxDy = interfaceSlope(hit.y);
    const nLen = Math.hypot(1, -dxDy);
    const normal: Point2D = {x: -1 / nLen, y: dxDy / nLen};

    // Snell's law in vector form
    const cosI = clamp(-(dirIn.x * normal.x + dirIn.y * normal.y), -1, 1);
    const eta = n1 / n2;
    const sin2T = eta * eta * (1 - cosI * cosI);

    let dirOut: Point2D;
    let tir = false;
    if (sin2T >= 1.0) {
      tir = true;
      tirCount += 1;
      dirOut = {
        x: dirIn.x + 2 * cosI * normal.x,
        y: dirIn.y + 2 * cosI * normal.y,
      };
    } else {
      const cosT = Math.sqrt(Math.max(0, 1 - sin2T));
      dirOut = {
        x: eta * dirIn.x + (eta * cosI - cosT) * normal.x,
        y: eta * dirIn.y + (eta * cosI - cosT) * normal.y,
      };
    }

    const oplToHit = n1 * Math.max(0, t);
    const segLen = 1.95;
    const end: Point2D = {
      x: hit.x + dirOut.x * segLen,
      y: hit.y + dirOut.y * segLen,
    };

    rays.push({
      u,
      start,
      hit,
      normal,
      end,
      tir,
      oplToHit,
      branchIndex: tir ? 2 : u < 0 ? 0 : 1,
    });
  }

  // Construct constant-OPL wavefront contours connecting transmitted rays
  const wavefronts: Point2D[][] = [];
  const oplValues = [0.45, 0.9, 1.35, 1.8, 2.25, 2.7];
  for (const sVal of oplValues) {
    const sheet: Point2D[] = [];
    for (const ray of rays) {
      if (sVal <= ray.oplToHit) {
        const d = sVal / n1;
        const len = Math.hypot(ray.hit.x - ray.start.x, ray.hit.y - ray.start.y) || 1;
        sheet.push({
          x: ray.start.x + ((ray.hit.x - ray.start.x) / len) * d,
          y: ray.start.y + ((ray.hit.y - ray.start.y) / len) * d,
        });
      } else if (!ray.tir) {
        const dAfter = (sVal - ray.oplToHit) / n2;
        const len = Math.hypot(ray.end.x - ray.hit.x, ray.end.y - ray.hit.y) || 1;
        sheet.push({
          x: ray.hit.x + ((ray.end.x - ray.hit.x) / len) * dAfter,
          y: ray.hit.y + ((ray.end.y - ray.hit.y) / len) * dAfter,
        });
      }
    }
    if (sheet.length >= 2) {
      wavefronts.push(sheet);
    }
  }

  const criticalAngleDeg =
    n2 < n1 ? (Math.asin(clamp(n2 / n1, 0, 1)) * 180) / Math.PI : null;

  return {
    interfacePoints,
    rays,
    wavefronts,
    criticalAngleDeg,
    tirCount,
  };
}
