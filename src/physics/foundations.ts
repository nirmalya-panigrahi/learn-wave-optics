import type {OpticalState, Point2D} from '../types/optics';
import {clamp, degToRad, PI, radToDeg} from './math';

export interface FresnelReflectionResult {
  thetaIDeg: number;
  thetaTDeg: number | null;
  isTir: boolean;
  brewsterDeg: number;
  criticalDeg: number | null;
  rS: number; // s-polarized reflectance R_s = |r_s|^2
  rP: number; // p-polarized reflectance R_p = |r_p|^2
  tS: number;
  tP: number;
  tirPhaseShiftSDeg: number;
  tirPhaseShiftPDeg: number;
  curve: {angleDeg: number; rS: number; rP: number}[];
}

/**
 * Evaluates exact Fresnel amplitude/intensity reflection coefficients for s and p
 * polarizations, Brewster angle, critical angle, and TIR Goos-Hanchen phase shifts.
 */
export function computeFresnelReflection(state: OpticalState): FresnelReflectionResult {
  const n1 = 1.0;
  const n2 = clamp(state.indexRatio, 0.55, 2.2);
  const absDeg = Math.abs(clamp(state.incidenceAngleDeg, -85, 85));
  const evalAt = (deg: number) => {
    const thI = degToRad(clamp(deg, 0, 89.5));
    const cosI = Math.cos(thI);
    const sinI = Math.sin(thI);
    const sinT = (n1 / n2) * sinI;
    if (sinT >= 1.0) {
      const root = Math.sqrt(Math.max(0, sinI * sinI - (n2 / n1) ** 2));
      const phiS = 2 * Math.atan2(root, cosI);
      const phiP = 2 * Math.atan2(root, (n2 / n1) ** 2 * cosI);
      return {
        isTir: true,
        thT: null,
        rS: 1,
        rP: 1,
        tS: 0,
        tP: 0,
        phiS: radToDeg(phiS),
        phiP: radToDeg(phiP),
      };
    }
    const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
    const rsAmp = (n1 * cosI - n2 * cosT) / Math.max(1e-6, n1 * cosI + n2 * cosT);
    const rpAmp = (n2 * cosI - n1 * cosT) / Math.max(1e-6, n2 * cosI + n1 * cosT);
    const tsAmp = (2 * n1 * cosI) / Math.max(1e-6, n1 * cosI + n2 * cosT);
    const tpAmp = (2 * n1 * cosI) / Math.max(1e-6, n2 * cosI + n1 * cosT);
    const fluxFactor = (n2 * cosT) / Math.max(1e-6, n1 * cosI);
    const rS = clamp(rsAmp * rsAmp, 0, 1);
    const rP = clamp(rpAmp * rpAmp, 0, 1);
    const tS = fluxFactor * tsAmp * tsAmp;
    const tP = fluxFactor * tpAmp * tpAmp;
    return {
      isTir: false,
      thT: radToDeg(Math.asin(clamp(sinT, 0, 1))),
      rS,
      rP,
      tS,
      tP,
      phiS: n2 > n1 ? 180 : 0,
      phiP: rpAmp < 0 ? 180 : 0,
    };
  };

  const cur = evalAt(absDeg);
  const curve: {angleDeg: number; rS: number; rP: number}[] = [];
  for (let d = 0; d <= 88; d += 2) {
    const res = evalAt(d);
    curve.push({angleDeg: d, rS: res.rS, rP: res.rP});
  }

  return {
    thetaIDeg: absDeg,
    thetaTDeg: cur.thT,
    isTir: cur.isTir,
    brewsterDeg: radToDeg(Math.atan(n2 / n1)),
    criticalDeg: n2 < n1 ? radToDeg(Math.asin(clamp(n2 / n1, 0, 1))) : null,
    rS: cur.rS,
    rP: cur.rP,
    tS: cur.tS,
    tP: cur.tP,
    tirPhaseShiftSDeg: cur.phiS,
    tirPhaseShiftPDeg: cur.phiP,
    curve,
  };
}

export interface AbcdResult {
  f: number;
  sObj: number;
  sImg: number | null;
  magnification: number | null;
  matrix: [[number, number], [number, number]];
  determinant: number;
  cavityMatrix: [[number, number], [number, number]];
  cavityDet: number;
  cavityTraceSum: number;
  stabilityParam: number;
  isStableCavity: boolean;
  rayTraces: Point2D[][];
  virtualRayExtensions: Point2D[][];
  cavityTrace: {x: number; y: number}[];
}

/**
 * Computes thin-lens imaging & 2x2 ABCD ray-transfer matrix for a symmetric
 * optical resonator / lens pair (spacing L, focal length f), tracking det(M)=1
 * and exact full round-trip resonator stability 0 <= (1 - L/2f)^2 <= 1.
 */
export function computeAbcdMatrix(state: OpticalState): AbcdResult {
  const f = clamp(state.focalLengthF, 0.4, 2.5);
  const sObj = clamp(state.sourceDistance * 0.25, 0.35, 3.0);
  const L = clamp(state.cavitySpacingL, 0.5, 4.5);

  const invSImg = 1 / f - 1 / sObj;
  const sImg = Math.abs(invSImg) > 1e-3 ? 1 / invSImg : null;
  const magnification = sImg !== null ? -sImg / sObj : null;

  // Symmetric cavity stability parameter g = 1 - L / (2f)
  const g = 1 - L / (2 * f);
  const stabilityParam = g * g;
  const isStableCavity = stabilityParam >= 0 && stabilityParam <= 1;

  // Thin-lens imaging matrix L(f) * T(sObj)
  const A = 1;
  const B = sObj;
  const C = -1 / f;
  const D = 1 - sObj / f;
  const determinant = A * D - B * C;

  // Principal ray traces for thin-lens diagram (lens at x = 0, object at exact xObj = -sObj)
  const hObj = 0.55 * clamp(state.apertureRadius, 0.35, 1.0);
  const xObj = -sObj;
  const xEnd = 3.2;

  const parallelRay: Point2D[] = [
    {x: xObj, y: hObj},
    {x: 0, y: hObj},
    {x: xEnd, y: hObj * (1 - xEnd / f)},
  ];
  const chiefRay: Point2D[] = [
    {x: xObj, y: hObj},
    {x: 0, y: 0},
    {x: xEnd, y: (-hObj / sObj) * xEnd},
  ];
  // Line from (-sObj, hObj) through (-f, 0) intersects the lens x = 0 at y = hObj * f / (xObj + f)
  const atFocus = Math.abs(xObj + f) <= 0.04;
  const yFocalAtLens = atFocus ? hObj : (hObj * f) / (xObj + f);
  const focalRay: Point2D[] = atFocus
    ? [
        {x: xObj, y: hObj},
        {x: 0, y: hObj},
        {x: xEnd, y: hObj},
      ]
    : [
        {x: xObj, y: hObj},
        {x: 0, y: yFocalAtLens},
        {x: xEnd, y: yFocalAtLens},
      ];

  const rayTraces: Point2D[][] = [parallelRay, chiefRay, focalRay];

  // Virtual image dashed back-extensions when object lies inside focal point (sImg < 0)
  const virtualRayExtensions: Point2D[][] = [];
  if (sImg !== null && sImg < 0) {
    const hImg = -hObj * (sImg / sObj);
    virtualRayExtensions.push(
      [
        {x: 0, y: hObj},
        {x: sImg, y: hImg},
      ],
      [
        {x: 0, y: 0},
        {x: sImg, y: hImg},
      ]
    );
    if (!atFocus) {
      virtualRayExtensions.push([
        {x: 0, y: yFocalAtLens},
        {x: sImg, y: hImg},
      ]);
    }
  }

  // Full round-trip matrix M = H^2 where H = L(f) * T(L) = [[1, L], [-1/f, 1 - L/f]]
  // M = L(f) * T(L) * L(f) * T(L) gives trace = 4g^2 - 2 and det(M) = 1.
  const mA = 1 - L / f;
  const mB = L * (2 - L / f);
  const mC = (-1 / f) * (2 - L / f);
  const mD = (1 - L / f) * (1 - L / f) - L / f;
  const cavityDet = mA * mD - mB * mC;
  const cavityTraceSum = mA + mD;

  // Round-trip stability trace heights over 14 full round trips
  const cavityTrace: {x: number; y: number}[] = [];
  let y = 0.35;
  let th = 0.05;
  for (let pass = 0; pass <= 14; pass++) {
    cavityTrace.push({x: pass, y: clamp(y, -3.5, 3.5)});
    const yNext = mA * y + mB * th;
    const thNext = mC * y + mD * th;
    y = yNext;
    th = thNext;
  }

  return {
    f,
    sObj,
    sImg,
    magnification,
    matrix: [
      [A, B],
      [C, D],
    ],
    determinant,
    cavityMatrix: [
      [mA, mB],
      [mC, mD],
    ],
    cavityDet,
    cavityTraceSum,
    stabilityParam,
    isStableCavity,
    rayTraces,
    virtualRayExtensions,
    cavityTrace,
  };
}

export interface FraunhoferResult {
  profile: {thetaDeg: number; intensity: number}[];
  firstZeroDeg: number;
  rayleighCriterionDeg: number;
  peakRatio: number;
  measuredPeakRatio: number;
}

/**
 * Evaluates Fraunhofer far-field diffraction intensity for a 1D single slit
 * (sinc^2) or circular aperture (Airy disk [2 J1(x)/x]^2).
 */
function besselJ1(x: number): number {
  const ax = Math.abs(x);
  if (ax < 1e-6) return 0.5 * x;
  if (ax < 8) {
    // Accurate convergent series for J1(x)
    let sum = 0;
    let term = x / 2;
    const x2 = (x * x) / 4;
    for (let k = 0; k < 20; k++) {
      sum += term;
      term *= -x2 / ((k + 1) * (k + 2));
      if (Math.abs(term) < 1e-11) break;
    }
    return sum;
  }
  return Math.sqrt(2 / (PI * ax)) * Math.cos(ax - (3 * PI) / 4) * (x < 0 ? -1 : 1);
}

export function computeFraunhofer(state: OpticalState): FraunhoferResult {
  const lamMm = clamp(state.wavelengthNm, 380, 780) * 1e-6;
  const widthMm = clamp(state.slitWidthMm, 0.05, 0.6);
  const isCirc = state.apertureShape === 'circular_disk';

  const firstZeroRad = isCirc ? (1.2197 * lamMm) / widthMm : lamMm / widthMm;
  const firstZeroDeg = radToDeg(firstZeroRad);

  const profile: {thetaDeg: number; intensity: number}[] = [];
  const maxDeg = clamp(firstZeroDeg * 3.8, 0.35, 3.0);

  for (let i = 0; i <= 180; i++) {
    const deg = -maxDeg + (2 * maxDeg * i) / 180;
    const sinTh = Math.sin(degToRad(deg));
    let intensity = 1;
    if (isCirc) {
      const arg = (PI * widthMm * sinTh) / lamMm;
      const val = Math.abs(arg) < 1e-5 ? 1 : (2 * besselJ1(arg)) / arg;
      intensity = clamp(val * val, 0, 1);
    } else {
      const beta = (PI * widthMm * sinTh) / lamMm;
      const val = Math.abs(beta) < 1e-5 ? 1 : Math.sin(beta) / beta;
      intensity = clamp(val * val, 0, 1);
    }
    profile.push({thetaDeg: deg, intensity});
  }

  // Measure the actual first secondary lobe peak directly from the sampled profile
  let measuredPeakRatio = 0;
  for (const pt of profile) {
    if (pt.thetaDeg > firstZeroDeg && pt.thetaDeg < firstZeroDeg * 2.0) {
      if (pt.intensity > measuredPeakRatio) measuredPeakRatio = pt.intensity;
    }
  }

  return {
    profile,
    firstZeroDeg,
    rayleighCriterionDeg: firstZeroDeg,
    peakRatio: isCirc ? 0.0175 : 0.0472, // Analytical 1st secondary maximum
    measuredPeakRatio,
  };
}

export interface DispersionResult {
  indexN: number;
  vPhase: number; // c / n
  vGroup: number; // c / n_g
  groupIndexNg: number;
  abbeNumber: number;
  minDeviationDeg: number | null;
  nCurve: {lamNm: number; n: number; nGroup: number}[];
  prismAngles: {lamNm: number; devDeg: number; color: string}[];
}

/**
 * Models normal Cauchy-like chromatic dispersion n(lambda), group velocity
 * v_g = c / (n - lambda dn/dlambda), Abbe number V_d, and prism minimum deviation.
 */
export function computeDispersion(state: OpticalState): DispersionResult {
  const apex = clamp(state.prismApexDeg, 20, 75);
  const n0 = clamp(state.indexRatio, 1.35, 1.9);
  const B = Math.abs(clamp(state.dispersionSlope, -0.25, -0.005)) * 0.14; // Cauchy B in um^2

  const evalN = (lamNm: number) => {
    const lamUm = clamp(lamNm, 350, 820) * 1e-3;
    return n0 - 0.03 + B / (lamUm * lamUm);
  };
  const evalNg = (lamNm: number) => {
    const lamUm = clamp(lamNm, 350, 820) * 1e-3;
    const n = evalN(lamNm);
    const dnDLam = (-2 * B) / Math.pow(lamUm, 3);
    return n - lamUm * dnDLam;
  };

  const nCur = evalN(state.wavelengthNm);
  const ngCur = evalNg(state.wavelengthNm);

  const nF = evalN(486.1);
  const nD = evalN(587.6);
  const nC = evalN(656.3);
  const abbeNumber = (nD - 1) / Math.max(1e-4, nF - nC);

  const calcMinDev = (nVal: number): number | null => {
    const arg = nVal * Math.sin(degToRad(apex / 2));
    if (arg >= 1) return null;
    return 2 * radToDeg(Math.asin(arg)) - apex;
  };

  const nCurve: {lamNm: number; n: number; nGroup: number}[] = [];
  for (let lam = 380; lam <= 780; lam += 10) {
    nCurve.push({lamNm: lam, n: evalN(lam), nGroup: evalNg(lam)});
  }

  const spectralLines: [number, string][] = [
    [420, '#4F46E5'],
    [490, '#0284C7'],
    [550, '#0F766E'],
    [600, '#D97706'],
    [680, '#C2410C'],
  ];
  const prismAngles = spectralLines
    .map(([lamNm, color]) => {
      const devDeg = calcMinDev(evalN(lamNm));
      return devDeg !== null ? {lamNm, devDeg, color} : null;
    })
    .filter((v): v is {lamNm: number; devDeg: number; color: string} => v !== null);

  return {
    indexN: nCur,
    vPhase: 1 / nCur,
    vGroup: 1 / ngCur,
    groupIndexNg: ngCur,
    abbeNumber,
    minDeviationDeg: calcMinDev(nCur),
    nCurve,
    prismAngles,
  };
}
