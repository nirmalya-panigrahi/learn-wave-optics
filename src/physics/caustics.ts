import type {OpticalState, Point2D} from '../types/optics';
import {clamp, cuspRealRoots, degToRad, PI} from './math';

export interface CausticRay {
  u: number;
  origin: Point2D;
  dir: Point2D;
  end: Point2D;
  jacobianAtZ: number;
  branchIndex: number;
}

export interface FoldCausticResult {
  mirrorPoints: Point2D[];
  rays: CausticRay[];
  causticPoints: Point2D[];
  jacobianProfile: {u: number; jacobian: number}[];
  zeroCrossings: number[];
}

/**
 * Computes reflected ray bundle and exact Jacobian zero-locus (fold caustic)
 * for circular arc, tilted parabolic, or sinusoidally rippled mirrors.
 */
export function computeFoldCaustic(state: OpticalState, rayCount = 27): FoldCausticResult {
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);
  const srcDist = clamp(state.sourceDistance, 0.8, 12.0);
  const tilt = degToRad(clamp(state.incidenceAngleDeg, -40, 40));
  const zProbe = clamp(state.receiverZ, -0.5, 2.0);
  const kappa = clamp(state.interfaceCurvatureKappa, -1.2, 1.2);
  const mod = clamp(state.curvatureModulation, 0, 0.45);

  const mirrorCurve = (u: number): Point2D => {
    const y = u * aperture * 1.1;
    if (state.mirrorProfile === 'circular_arc') {
      const effR = Math.max(0.95, 1.55 - 0.35 * kappa);
      const inside = Math.max(0.08, effR * effR - y * y);
      return {x: 1.35 - (effR - Math.sqrt(inside)), y};
    }
    if (state.mirrorProfile === 'parabolic_tilt') {
      return {x: 1.35 - (0.36 + 0.16 * kappa) * y * y + 0.22 * Math.sin(tilt) * y, y};
    }
    // Sinusoidal ripple mirror creates multiple folds/cusps
    return {x: 1.35 - 0.25 * y * y - (0.09 + 0.2 * mod) * Math.cos(3.2 * u * PI * 0.65), y};
  };

  const mirrorPoints: Point2D[] = [];
  for (let i = 0; i <= 100; i++) {
    mirrorPoints.push(mirrorCurve(-1 + (2 * i) / 100));
  }

  const eps = 1e-3;
  const source: Point2D = {
    x: 1.35 - srcDist * 0.9,
    y: Math.sin(tilt) * Math.min(1.5, srcDist * 0.35),
  };

  const traceOne = (u: number) => {
    const p = mirrorCurve(u);
    const pPlus = mirrorCurve(u + eps);
    const pMinus = mirrorCurve(u - eps);
    const tx = (pPlus.x - pMinus.x) / (2 * eps);
    const ty = (pPlus.y - pMinus.y) / (2 * eps);
    const tLen = Math.hypot(tx, ty) || 1;
    // Unit normal pointing left (-x) toward incoming rays
    const nx = -ty / tLen;
    const ny = tx / tLen;

    const ix = srcDist > 9.0 ? 1 : p.x - source.x;
    const iy = srcDist > 9.0 ? Math.sin(tilt) * 0.45 : p.y - source.y;
    const iLen = Math.hypot(ix, iy) || 1;
    const dxIn = ix / iLen;
    const dyIn = iy / iLen;

    const dot = dxIn * nx + dyIn * ny;
    const rx = dxIn - 2 * dot * nx;
    const ry = dyIn - 2 * dot * ny;
    const rLen = Math.hypot(rx, ry) || 1;
    return {origin: p, dir: {x: rx / rLen, y: ry / rLen}, tangent: {x: tx, y: ty}};
  };

  const rays: CausticRay[] = [];
  const causticPoints: Point2D[] = [];
  const jacobianProfile: {u: number; jacobian: number}[] = [];
  const zeroCrossings: number[] = [];

  const nSample = Math.max(7, Math.floor(rayCount));
  for (let i = 0; i < nSample; i++) {
    const u = -1 + (2 * i) / (nSample - 1);
    const cur = traceOne(u);
    const plus = traceOne(u + eps);
    const minus = traceOne(u - eps);

    // Numerical derivative of ray direction with respect to launch parameter u
    const drx = (plus.dir.x - minus.dir.x) / (2 * eps);
    const dry = (plus.dir.y - minus.dir.y) / (2 * eps);
    const dpx = cur.tangent.x;
    const dpy = cur.tangent.y;

    // 2D Jacobian of ray map X(u, s) = p(u) + s * r(u):
    // J(u, s) = det([dp/du + s dr/du, r]) = (dp/du x r) + s * (dr/du x r)
    const crossPR = dpx * cur.dir.y - dpy * cur.dir.x;
    const crossDR = drx * cur.dir.y - dry * cur.dir.x;
    const sCaustic = Math.abs(crossDR) > 1e-4 ? -crossPR / crossDR : 99;
    const sEval = Math.max(0.15, 1.35 - zProbe * 0.55);
    const jacobianAtZ = crossPR + sEval * crossDR;

    if (sCaustic > 0.08 && sCaustic < 3.6) {
      causticPoints.push({
        x: cur.origin.x + cur.dir.x * sCaustic,
        y: cur.origin.y + cur.dir.y * sCaustic,
      });
    }

    const end: Point2D = {
      x: cur.origin.x + cur.dir.x * 2.45,
      y: cur.origin.y + cur.dir.y * 2.45,
    };

    const branchIndex = jacobianAtZ >= 0 ? (u < 0 ? 0 : 1) : 2;
    rays.push({u, origin: cur.origin, dir: cur.dir, end, jacobianAtZ, branchIndex});
  }

  for (let i = 0; i <= 80; i++) {
    const u = -1 + (2 * i) / 80;
    const cur = traceOne(u);
    const plus = traceOne(u + eps);
    const minus = traceOne(u - eps);
    const drx = (plus.dir.x - minus.dir.x) / (2 * eps);
    const dry = (plus.dir.y - minus.dir.y) / (2 * eps);
    const crossPR = cur.tangent.x * cur.dir.y - cur.tangent.y * cur.dir.x;
    const crossDR = drx * cur.dir.y - dry * cur.dir.x;
    const sEval = Math.max(0.15, 1.35 - zProbe * 0.55);
    const jVal = crossPR + sEval * crossDR;
    if (
      jacobianProfile.length > 0 &&
      Math.sign(jVal) !== Math.sign(jacobianProfile[jacobianProfile.length - 1].jacobian)
    ) {
      zeroCrossings.push(u);
    }
    jacobianProfile.push({u, jacobian: jVal});
  }

  return {
    mirrorPoints,
    rays,
    causticPoints,
    jacobianProfile,
    zeroCrossings,
  };
}

export interface CuspCatastropheResult {
  cuspCurveUpper: Point2D[];
  cuspCurveLower: Point2D[];
  probePoint: Point2D;
  stationaryRoots: number[];
  branchCount: number;
  phiProfile: {t: number; phi: number}[];
  sampleRays: {t: number; start: Point2D; end: Point2D; branchIndex: number}[];
}

/**
 * Models the A_3 cusp catastrophe generating potential
 * Phi(t; a, b) = t^4/4 + a t^2/2 + b t, with exact cusp locus 4 a^3 + 27 b^2 = 0.
 */
export function computeCuspCatastrophe(state: OpticalState): CuspCatastropheResult {
  const a = clamp(state.cuspA, -1.8, 1.2);
  const b = clamp(state.cuspB, -1.2, 1.2);
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);

  const cuspCurveUpper: Point2D[] = [];
  const cuspCurveLower: Point2D[] = [];
  for (let i = 0; i <= 80; i++) {
    const aVal = -(i / 80) * 1.9;
    const bMag = Math.sqrt((-4 * aVal * aVal * aVal) / 27);
    cuspCurveUpper.push({x: aVal, y: bMag});
    cuspCurveLower.push({x: aVal, y: -bMag});
  }

  const stationaryRoots = cuspRealRoots(a, b);
  const branchCount = stationaryRoots.length;

  const phiProfile: {t: number; phi: number}[] = [];
  for (let i = 0; i <= 100; i++) {
    const t = -2.1 + (4.2 * i) / 100;
    const phi = 0.25 * Math.pow(t, 4) + 0.5 * a * t * t + b * t;
    phiProfile.push({t, phi});
  }

  // Family of rays tangent to the cusp caustic: b = -t^3 - a_ray * t
  const sampleRays: {t: number; start: Point2D; end: Point2D; branchIndex: number}[] = [];
  for (let i = 0; i < 27; i++) {
    const u = -1 + (2 * i) / 26;
    const t = u * 1.18 * aperture;
    const a1 = -1.85;
    const a2 = 0.75;
    sampleRays.push({
      t,
      start: {x: a1, y: -t * t * t - a1 * t},
      end: {x: a2, y: -t * t * t - a2 * t},
      branchIndex: t < -0.35 ? 0 : t > 0.35 ? 2 : 1,
    });
  }

  return {
    cuspCurveUpper,
    cuspCurveLower,
    probePoint: {x: a, y: b},
    stationaryRoots,
    branchCount,
    phiProfile,
    sampleRays,
  };
}

export interface EvoluteResult {
  reflectorPoints: Point2D[];
  evolutePoints: Point2D[];
  normals: {origin: Point2D; center: Point2D; isCuspCandidate: boolean}[];
  obliqueRays: {origin: Point2D; end: Point2D}[];
  isNormalIncidence: boolean;
}

/**
 * Computes the exact evolute of a curvature-modulated parabolic/elliptical
 * reflector Gamma and highlights departure under oblique incidence.
 */
export function computeEvoluteDuality(state: OpticalState): EvoluteResult {
  const mod = clamp(state.curvatureModulation, 0, 0.45);
  const kappa = clamp(state.interfaceCurvatureKappa, -1.2, 1.2);
  const theta = degToRad(clamp(state.incidenceAngleDeg, -45, 45));
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);

  const a = 0.55 + 0.2 * kappa;
  const gamma = (u: number): Point2D => {
    const y = u * aperture * 1.1;
    const x = 1.25 - a * y * y - mod * 0.28 * Math.cos(3.4 * u);
    return {x, y};
  };

  const eps = 2e-3;
  const deriv1 = (u: number): Point2D => {
    const p1 = gamma(u + eps);
    const p0 = gamma(u - eps);
    return {x: (p1.x - p0.x) / (2 * eps), y: (p1.y - p0.y) / (2 * eps)};
  };
  const deriv2 = (u: number): Point2D => {
    const p1 = gamma(u + eps);
    const pm = gamma(u);
    const p0 = gamma(u - eps);
    return {
      x: (p1.x - 2 * pm.x + p0.x) / (eps * eps),
      y: (p1.y - 2 * pm.y + p0.y) / (eps * eps),
    };
  };

  const reflectorPoints: Point2D[] = [];
  const evolutePoints: Point2D[] = [];
  const normals: {origin: Point2D; center: Point2D; isCuspCandidate: boolean}[] = [];
  const obliqueRays: {origin: Point2D; end: Point2D}[] = [];

  const total = 100;
  let prevK = 0;
  const cosD = Math.cos(theta);
  const sinD = Math.sin(theta);

  for (let i = 0; i <= total; i++) {
    const u = -1 + (2 * i) / total;
    const p = gamma(u);
    const d1 = deriv1(u);
    const d2 = deriv2(u);
    reflectorPoints.push(p);

    const speed2 = d1.x * d1.x + d1.y * d1.y;
    const cross = d1.x * d2.y - d1.y * d2.x;
    const curK = cross / Math.pow(Math.max(1e-6, speed2), 1.5);

    if (Math.abs(cross) > 1e-4) {
      const factor = speed2 / cross;
      const cx = p.x - d1.y * factor;
      const cy = p.y + d1.x * factor;
      if (Math.abs(cx) < 5 && Math.abs(cy) < 4) {
        evolutePoints.push({x: cx, y: cy});
        if (i % 5 === 0) {
          const isCuspCandidate = i > 0 && Math.abs(curK) > Math.abs(prevK) * 1.05;
          normals.push({origin: p, center: {x: cx, y: cy}, isCuspCandidate});
        }
      }
    }
    prevK = curK;

    if (i % 6 === 0) {
      const len = Math.hypot(d1.x, d1.y) || 1;
      // Inward normal pointing toward centers of curvature (-x side for concave reflector)
      const nx = -d1.y / len;
      const ny = d1.x / len;
      // Incoming conformal normal-wavefront ray tilted by deltaTheta relative to -n,
      // reflecting specularly to angle -deltaTheta relative to +n (exact evolute at deltaTheta = 0).
      const rx = nx * cosD + ny * sinD;
      const ry = -nx * sinD + ny * cosD;
      obliqueRays.push({origin: p, end: {x: p.x + rx * 2.2, y: p.y + ry * 2.2}});
    }
  }

  return {
    reflectorPoints,
    evolutePoints,
    normals,
    obliqueRays,
    isNormalIncidence: Math.abs(state.incidenceAngleDeg) < 2,
  };
}
