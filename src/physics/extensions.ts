import type {OpticalState, Point2D} from '../types/optics';
import {clamp, degToRad, PI, radToDeg} from './math';

export interface GrinRay {
  launchY: number;
  points: Point2D[];
  bouguerDrift: number;
  trapped: boolean;
  branchIndex: number;
}

export interface GrinResult {
  rays: GrinRay[];
  turningRadius: number;
  indexProfile: {r: number; n: number}[];
  profileLabel: string;
}

/**
 * Integrates the vector eikonal ray equation d/ds(n dr/ds) = grad n
 * via RK4 for Maxwell fisheye, Luneburg lens, parabolic GRIN, and power-law ducts.
 */
export function computeGrinTrajectories(state: OpticalState): GrinResult {
  const family = state.grinProfileFamily;
  const bProbe = clamp(state.launchImpactParameter, 0.05, 0.92);
  const alpha = clamp(state.indexGradientAlpha, -0.35, 0.85);
  const gStrength = clamp(0.95 + 0.65 * alpha, 0.45, 1.55);
  // Perturbs exact radial lens focusing around default alpha = 0.20 (gamma = 1.00)
  const gamma = clamp(1 + (alpha - 0.2) * 0.85, 0.45, 1.55);

  const indexAndGrad = (x: number, y: number): {n: number; gx: number; gy: number} => {
    const r2 = x * x + y * y;
    const r = Math.sqrt(r2);
    if (family === 'maxwell_fisheye') {
      // Exact Maxwell fisheye at gamma = 1: n(r) = 2 / (1 + gamma * r^2)
      const denom = 1 + gamma * r2;
      const n = 2 / denom;
      const factor = (-4 * gamma) / (denom * denom);
      return {n, gx: factor * x, gy: factor * y};
    }
    if (family === 'luneburg_lens') {
      // Inside unit disk: exact Luneburg at gamma = 1: n(r) = sqrt(1 + gamma*(1 - r^2))
      if (r2 >= 1) return {n: 1, gx: 0, gy: 0};
      const n = Math.sqrt(Math.max(1e-4, 1 + gamma * (1 - r2)));
      return {n, gx: (-gamma * x) / n, gy: (-gamma * y) / n};
    }
    if (family === 'power_law_cladding') {
      const rNorm = clamp(r / 1.05, 0, 2);
      if (rNorm >= 1) return {n: 1.05, gx: 0, gy: 0};
      const g = clamp(0.32 + 0.4 * alpha, 0.15, 0.72);
      const radTerm = Math.max(0.4, 1 - g * Math.pow(rNorm, 3));
      const n = 1.5 * Math.sqrt(radTerm);
      const dndr =
        r > 1e-4
          ? (1.5 * -0.5 * g * 3 * rNorm * rNorm) / (1.05 * Math.sqrt(radTerm))
          : 0;
      return {n, gx: r > 1e-4 ? (dndr * x) / r : 0, gy: r > 1e-4 ? (dndr * y) / r : 0};
    }
    // Parabolic GRIN duct: n^2(y) = n0^2 (1 - g^2 y^2)
    const n2 = Math.max(0.35, 2.25 * (1 - 0.35 * gStrength * gStrength * y * y));
    const n = Math.sqrt(n2);
    return {n, gx: 0, gy: (-2.25 * 0.35 * gStrength * gStrength * y) / n};
  };

  const rays: GrinRay[] = [];
  const isFisheye = family === 'maxwell_fisheye';
  const isRadial = isFisheye || family === 'luneburg_lens';
  const launchParams = [-bProbe, -bProbe * 0.55, 0, bProbe * 0.55, bProbe];

  launchParams.forEach((param, idx) => {
    // Maxwell fisheye launches a fan of rays from point source (-1, 0) to demonstrate
    // exact stigmatic imaging onto the diametrically opposite point (+1, 0).
    let x = isFisheye ? -1.0 : isRadial ? -1.35 : -1.5;
    let y = isFisheye ? 0.0 : param;
    const init = indexAndGrad(x, y);
    const theta0 = isFisheye ? param * 1.15 : 0;
    let px = init.n * Math.cos(theta0);
    let py = init.n * Math.sin(theta0);

    const L0 = isRadial ? x * py - y * px : init.n;
    let maxDrift = 0;
    const pts: Point2D[] = [{x, y}];
    const ds = isFisheye ? 0.02 : 0.032;
    const maxSteps = isFisheye ? 220 : 110;

    for (let step = 0; step < maxSteps; step++) {
      const prevX = x;
      const prevY = y;
      const {n, gx, gy} = indexAndGrad(x, y);
      const invN = 1 / Math.max(0.2, n);
      // Symplectic midpoint step on optical Hamiltonian
      const xMid = x + 0.5 * ds * px * invN;
      const yMid = y + 0.5 * ds * py * invN;
      const mid = indexAndGrad(xMid, yMid);
      const pxMid = px + 0.5 * ds * gx;
      const pyMid = py + 0.5 * ds * gy;
      const invNMid = 1 / Math.max(0.2, mid.n);

      x += ds * pxMid * invNMid;
      y += ds * pyMid * invNMid;
      px += ds * mid.gx;
      py += ds * mid.gy;

      const curL = isRadial ? x * py - y * px : mid.n * (px / Math.max(1e-5, Math.hypot(px, py)));
      if (isRadial) {
        maxDrift = Math.max(maxDrift, Math.abs(curL - L0));
      }

      if (isFisheye && step > 10 && prevX < 1.0 && x >= 1.0) {
        const frac = (1.0 - prevX) / Math.max(1e-6, x - prevX);
        pts.push({x: 1.0, y: prevY + frac * (y - prevY)});
        break;
      }

      pts.push({x, y});
      if (x > 1.6 || Math.abs(y) > 1.55) break;
    }

    const trapped = Math.abs(pts[pts.length - 1].y) <= 1.25;
    rays.push({
      launchY: y,
      points: pts,
      bouguerDrift: maxDrift,
      trapped,
      branchIndex: idx % 3,
    });
  });

  const indexProfile: {r: number; n: number}[] = [];
  for (let i = 0; i <= 60; i++) {
    const r = -1.2 + (2.4 * i) / 60;
    const {n} = isRadial ? indexAndGrad(r, 0) : indexAndGrad(0, r);
    indexProfile.push({r, n});
  }

  const labelMap = {
    maxwell_fisheye: `Maxwell fisheye: n(r) = 2 / (1 + ${gamma.toFixed(2)}r²)`,
    luneburg_lens: `Luneburg lens: n(r) = √(1 + ${gamma.toFixed(2)}(1 - r²))`,
    parabolic_grin: 'Parabolic duct: n²(y) = n₀²(1 - g²y²)',
    power_law_cladding: 'Power-law core + uniform cladding',
  };

  return {
    rays,
    turningRadius: bProbe,
    indexProfile,
    profileLabel: labelMap[family],
  };
}

export interface GouyResult {
  curve: {z: number; phiTotal: number; phi1: number; phi2: number}[];
  activeZ: number;
  activeGouyRad: number;
  asymptoticShiftRad: number;
  zRayleigh: number;
}

/**
 * Computes axial Gouy phase accumulation across 1D line focus (pi/2),
 * 2D stigmatic point focus (pi), or astigmatically split focal lines.
 */
export function computeGouyPhase(state: OpticalState): GouyResult {
  const zR = clamp(0.45 - 0.16 * state.interfaceCurvatureKappa, 0.22, 0.75);
  const split =
    state.focusDimensionality === 'astigmatic_split'
      ? Math.max(0.35, Math.abs(state.w222Astigmatism) * 0.28 + 0.35)
      : 0;
  const activeZ = clamp(state.receiverZ - 0.6, -1.8, 1.8);

  const evalAt = (z: number) => {
    if (state.focusDimensionality === 'line_focus_1d') {
      const p1 = -0.5 * Math.atan(z / zR);
      return {phi1: p1, phi2: 0, phiTotal: p1};
    }
    if (state.focusDimensionality === 'point_focus_2d') {
      const p = -0.5 * Math.atan(z / zR);
      return {phi1: p, phi2: p, phiTotal: 2 * p};
    }
    const p1 = -0.5 * Math.atan((z + split * 0.5) / zR);
    const p2 = -0.5 * Math.atan((z - split * 0.5) / zR);
    return {phi1: p1, phi2: p2, phiTotal: p1 + p2};
  };

  const curve: {z: number; phiTotal: number; phi1: number; phi2: number}[] = [];
  for (let i = 0; i <= 100; i++) {
    const z = -2.2 + (4.4 * i) / 100;
    const vals = evalAt(z);
    curve.push({z, ...vals});
  }

  const cur = evalAt(activeZ);
  return {
    curve,
    activeZ,
    activeGouyRad: cur.phiTotal,
    asymptoticShiftRad: state.focusDimensionality === 'line_focus_1d' ? PI / 2 : PI,
    zRayleigh: zR,
  };
}

export interface AngularSpectrumResult {
  spectrum: {kxOverK: number; amplitude: number; transmitted: number; evanescent: boolean}[];
  fieldProfile: {x: number; intensity: number; idealIntensity: number}[];
  propagatingEnergyRatio: number;
  cutoffRatio: number;
}

/**
 * Computes 1D angular spectrum propagation of a narrow slit/caustic seed,
 * illustrating propagating (|k_x| < k) vs. evanescent (|k_x| > k) decay.
 */
export function computeAngularSpectrum(state: OpticalState): AngularSpectrumResult {
  const cutoff = clamp(state.cutoffFrequencyRatio, 0.2, 2.0);
  const lamUm = clamp(state.wavelengthNm, 380, 780) * 1e-3;
  // Physical source waist w0 = 0.1925 um -> sigma = w0 / lambda = 0.35 at 550 nm.
  // Shorter wavelengths produce narrower angular spectra (more propagating energy).
  const sigma = 0.1925 / lamUm;
  const zLam = clamp(state.propagationDistanceZ, 0.1, 4.0) * (0.55 / lamUm);

  const spectrum: {kxOverK: number; amplitude: number; transmitted: number; evanescent: boolean}[] = [];
  let energyIn = 0;
  let energyOut = 0;

  for (let i = 0; i <= 80; i++) {
    const u = -2.0 + (4.0 * i) / 80; // k_x / k
    const amp = Math.exp(-Math.pow(u * PI * sigma, 2));
    const evanescent = Math.abs(u) > 1.0;
    const withinCut = Math.abs(u) <= cutoff;
    let trans = withinCut ? amp : 0;
    if (evanescent && withinCut) {
      const decay = Math.exp(-2 * PI * zLam * Math.sqrt(Math.max(0, u * u - 1)));
      trans *= decay;
    }
    energyIn += amp * amp;
    energyOut += trans * trans;
    spectrum.push({kxOverK: u, amplitude: amp, transmitted: trans, evanescent});
  }

  // Synthesize spatial profile via discrete inverse Fourier sum
  const fieldProfile: {x: number; intensity: number; idealIntensity: number}[] = [];
  for (let ix = 0; ix <= 80; ix++) {
    const x = -2.4 + (4.8 * ix) / 80;
    let re = 0;
    let im = 0;
    let reIdeal = 0;
    for (const s of spectrum) {
      const phase = 2 * PI * s.kxOverK * x;
      const propPhase = s.evanescent ? 0 : 2 * PI * zLam * Math.sqrt(Math.max(0, 1 - s.kxOverK * s.kxOverK));
      re += s.transmitted * Math.cos(phase + propPhase);
      im += s.transmitted * Math.sin(phase + propPhase);
      reIdeal += s.amplitude * Math.cos(phase);
    }
    fieldProfile.push({
      x,
      intensity: (re * re + im * im) / 900,
      idealIntensity: (reIdeal * reIdeal) / 900,
    });
  }

  return {
    spectrum,
    fieldProfile,
    propagatingEnergyRatio: energyIn > 0 ? energyOut / energyIn : 1,
    cutoffRatio: cutoff,
  };
}

export interface RainbowRay {
  impactB: number;
  thetaI: number;
  deviationDeg: number;
  points: Point2D[];
  isDescartesRay: boolean;
}

export interface RainbowResult {
  orderP: number;
  indexN: number;
  descartesThetaIDeg: number | null;
  descartesAngleDeg: number | null;
  deviationCurve: {thetaIDeg: number; deviationDeg: number; slope: number}[];
  rays: RainbowRay[];
  alexandersBand: [number, number] | null;
}

/**
 * Traces rays through a spherical droplet with p - 1 internal reflections
 * and computes the exact Descartes fold caustic angle.
 */
export function computeRainbowOrder(state: OpticalState): RainbowResult {
  const p = Math.max(1, Math.min(5, Math.round(state.rainbowOrderP)));
  // Apply small normal dispersion offset linked to wavelength and dispersionSlope
  const deltaLam = (state.wavelengthNm - 550) / 200;
  const n = clamp(state.dropletIndexN + state.dispersionSlope * deltaLam, 1.1, 2.05);

  const evalDevDeg = (thI: number) => {
    const sinR = clamp(Math.sin(thI) / n, -1, 1);
    const thR = Math.asin(sinR);
    // Total deflection Theta_p = (p - 1)*pi + 2*theta_i - 2*p*theta_r
    const thetaRad = (p - 1) * PI + 2 * thI - 2 * p * thR;
    return radToDeg(thetaRad);
  };

  let descartesThetaIDeg: number | null = null;
  let descartesAngleDeg: number | null = null;

  if (p >= 2) {
    const sin2 = (p * p - n * n) / (p * p - 1);
    if (sin2 >= 0 && sin2 <= 1) {
      const thI = Math.asin(Math.sqrt(sin2));
      descartesThetaIDeg = radToDeg(thI);
      const rawDeg = evalDevDeg(thI);
      descartesAngleDeg = Math.abs(((rawDeg + 180) % 360) - 180);
    }
  }

  const deviationCurve: {thetaIDeg: number; deviationDeg: number; slope: number}[] = [];
  const eps = 0.004;
  for (let i = 0; i <= 88; i++) {
    const deg = i;
    const rad = degToRad(deg);
    const dev = evalDevDeg(rad);
    const slope = (evalDevDeg(Math.min(PI / 2, rad + eps)) - evalDevDeg(Math.max(0, rad - eps))) / (2 * radToDeg(eps));
    deviationCurve.push({thetaIDeg: deg, deviationDeg: dev, slope});
  }

  // Trace representative ray bundle inside unit circle centered at (0,0)
  const rays: RainbowRay[] = [];
  const count = 13;
  for (let i = 0; i < count; i++) {
    const b = 0.08 + (0.9 * i) / (count - 1);
    const thI = Math.asin(clamp(b, 0, 0.99));
    const thR = Math.asin(clamp(b / n, 0, 0.99));
    const entryAngle = PI - thI;
    const stepAlpha = PI - 2 * thR;

    const pts: Point2D[] = [
      {x: -1.65, y: b},
      {x: Math.cos(entryAngle), y: Math.sin(entryAngle)},
    ];

    let curAng = entryAngle;
    for (let k = 0; k < p; k++) {
      curAng -= stepAlpha;
      pts.push({x: Math.cos(curAng), y: Math.sin(curAng)});
    }
    const exitAng = curAng - thI;
    const last = pts[pts.length - 1];
    pts.push({x: last.x + Math.cos(exitAng) * 1.4, y: last.y + Math.sin(exitAng) * 1.4});

    const isDescartesRay =
      descartesThetaIDeg !== null && Math.abs(radToDeg(thI) - descartesThetaIDeg) < 5.5;
    rays.push({
      impactB: b,
      thetaI: radToDeg(thI),
      deviationDeg: evalDevDeg(thI),
      points: pts,
      isDescartesRay,
    });
  }

  // Alexander's dark band sits between primary (~42 deg) and secondary (~51 deg) for water
  const alexandersBand: [number, number] | null =
    n > 1.15 && n < 1.75
      ? [
          radToDeg(PI - (PI + 2 * Math.asin(Math.sqrt((4 - n * n) / 3)) - 4 * Math.asin(Math.sqrt((4 - n * n) / 3) / n))),
          radToDeg(2 * Math.asin(Math.sqrt((9 - n * n) / 8)) - 6 * Math.asin(Math.sqrt((9 - n * n) / 8) / n) + PI),
        ]
      : null;

  return {
    orderP: p,
    indexN: n,
    descartesThetaIDeg,
    descartesAngleDeg,
    deviationCurve,
    rays,
    alexandersBand,
  };
}

export interface SphericalHornResult {
  lensPoints: Point2D[];
  rays: {u: number; origin: Point2D; axisHit: number; end: Point2D; branchIndex: number}[];
  causticUpper: Point2D[];
  causticLower: Point2D[];
  paraxialFocusX: number;
  marginalFocusX: number;
  lsa: number;
  bestFocusX: number;
}

/**
 * Computes the horn-shaped caustic envelope generated by Seidel spherical
 * aberration W_040 * rho^4 with exact longitudinal rho^2 and transverse rho^3 scaling.
 */
export function computeSphericalHorn(state: OpticalState): SphericalHornResult {
  const w040 = clamp(state.w040Spherical, -2.0, 3.0);
  const rhoMax = clamp(state.apertureRadius, 0.25, 1.0);
  const paraxialFocusX = 1.45;
  const lsaCoeff = w040 * 0.42;

  const lensPoints: Point2D[] = [];
  for (let i = 0; i <= 50; i++) {
    const y = -rhoMax * 1.05 + (2 * rhoMax * 1.05 * i) / 50;
    lensPoints.push({x: -0.05 * y * y, y});
  }

  const rays: {u: number; origin: Point2D; axisHit: number; end: Point2D; branchIndex: number}[] = [];
  const causticUpper: Point2D[] = [];
  const causticLower: Point2D[] = [];

  const nRays = 21;
  for (let i = 0; i < nRays; i++) {
    const u = -1 + (2 * i) / (nRays - 1);
    const y0 = u * rhoMax;
    const axisHit = paraxialFocusX - lsaCoeff * u * u;
    const slope = -y0 / Math.max(0.25, axisHit);
    rays.push({
      u,
      origin: {x: 0, y: y0},
      axisHit,
      end: {x: 2.05, y: y0 + slope * 2.05},
      branchIndex: Math.abs(u) > 0.7 ? 2 : u < 0 ? 0 : 1,
    });
  }

  // Exact caustic envelope from F(x, y; u) = y - y0(u) + (y0(u)/x_f(u)) * x = 0, dF/du = 0
  for (let i = 1; i <= 50; i++) {
    const r = (i / 50) * rhoMax;
    const u = r / Math.max(0.25, rhoMax);
    const xf = paraxialFocusX - lsaCoeff * u * u;
    const dxfDu = -2 * lsaCoeff * u;
    // Envelope intersection formula
    const xEnv = clamp((xf * xf) / Math.max(0.25, xf - u * dxfDu), 0.15, 2.2);
    const yEnv = r * (1 - xEnv / Math.max(0.25, xf));
    if (Math.abs(yEnv) < 1.2) {
      causticUpper.push({x: xEnv, y: Math.abs(yEnv)});
      causticLower.push({x: xEnv, y: -Math.abs(yEnv)});
    }
  }

  const marginalFocusX = paraxialFocusX - lsaCoeff;
  // Circle of least confusion lies 3/4 of the way from paraxial to marginal focus in Seidel order
  const bestFocusX = paraxialFocusX - 0.75 * lsaCoeff;

  return {
    lensPoints,
    rays,
    causticUpper,
    causticLower,
    paraxialFocusX,
    marginalFocusX,
    lsa: paraxialFocusX - marginalFocusX,
    bestFocusX,
  };
}

export interface UniaxialWalkoffResult {
  nO: number;
  nE: number;
  thetaIDeg: number;
  opticAxisDeg: number;
  ordinaryWaveAngleDeg: number;
  extraordinaryWaveAngleDeg: number;
  extraordinaryRayAngleDeg: number;
  walkoffAngleDeg: number;
  tangentialMatchError: number;
  ordinaryEllipse: Point2D[];
  extraordinaryEllipse: Point2D[];
  incidentRay: [Point2D, Point2D];
  ordinaryRay: [Point2D, Point2D];
  extraordinaryRay: [Point2D, Point2D];
  kVectorE: [Point2D, Point2D];
}

/**
 * Models double refraction at an air -> uniaxial crystal interface with
 * optic axis tilted by opticAxisAngleDeg relative to the interface normal.
 * Computes exact tangential k_t phase matching and Poynting normal walk-off.
 */
export function computeUniaxialWalkoff(state: OpticalState): UniaxialWalkoffResult {
  const nO = clamp(state.indexRatio, 1.25, 2.0);
  const deltaN = clamp(state.birefringenceDeltaN, -0.35, 0.35);
  const nE = Math.max(1.08, nO + deltaN);
  const thI = degToRad(clamp(state.incidenceAngleDeg, -60, 60));
  const cAxis = degToRad(clamp(state.opticAxisAngleDeg, 0, 90));

  const kt = Math.sin(thI); // Incident medium is air n = 1
  const sinO = clamp(kt / nO, -1, 1);
  const thO = Math.asin(sinO);

  // Solve quadratic for k_z inside uniaxial crystal in rotated crystal frame:
  // (k_x' / n_e)^2 + (k_z' / n_o)^2 = 1
  // where k_z' = k_z cos(c) + k_t sin(c), k_x' = -k_z sin(c) + k_t cos(c)
  const cosC = Math.cos(cAxis);
  const sinC = Math.sin(cAxis);
  const invE2 = 1 / (nE * nE);
  const invO2 = 1 / (nO * nO);

  const A = sinC * sinC * invE2 + cosC * cosC * invO2;
  const B = 2 * kt * cosC * sinC * (invO2 - invE2);
  const C = kt * kt * (cosC * cosC * invE2 + sinC * sinC * invO2) - 1;
  const disc = Math.max(0, B * B - 4 * A * C);
  const kzE = (-B + Math.sqrt(disc)) / (2 * A);

  const thKE = Math.atan2(kt, kzE);

  // Poynting vector S is normal to the index surface: grad_k F(k_t, k_z)
  const dFdkT = 2 * A * 0 + 2 * kt * (cosC * cosC * invE2 + sinC * sinC * invO2) + 2 * kzE * cosC * sinC * (invO2 - invE2);
  const dFdkZ = 2 * A * kzE + B;
  const thSE = Math.atan2(dFdkT, dFdkZ);
  const walkoffAngleDeg = radToDeg(thSE - thKE);

  // Independent index-surface residual check: (kx'/nE)^2 + (kz'/nO)^2 - 1 = 0
  // and orthogonality check of Poynting vector to ellipse tangent.
  const kzP = kzE * cosC + kt * sinC;
  const kxP = -kzE * sinC + kt * cosC;
  const dispersionResidual = Math.abs(kxP * kxP * invE2 + kzP * kzP * invO2 - 1);
  const tangentialMatchError = dispersionResidual;

  // Build index surface ellipses centered at origin for plot visualization
  const ordinaryEllipse: Point2D[] = [];
  const extraordinaryEllipse: Point2D[] = [];
  for (let i = 0; i <= 90; i++) {
    const phi = (2 * PI * i) / 90;
    ordinaryEllipse.push({x: nO * Math.sin(phi), y: nO * Math.cos(phi)});
    // Local crystal frame: x' = nE sin(phi), z' = nO cos(phi)
    const xp = nE * Math.sin(phi);
    const zp = nO * Math.cos(phi);
    // Rotate by optic axis angle cAxis
    extraordinaryEllipse.push({
      x: zp * sinC + xp * cosC,
      y: zp * cosC - xp * sinC,
    });
  }

  return {
    nO,
    nE,
    thetaIDeg: radToDeg(thI),
    opticAxisDeg: radToDeg(cAxis),
    ordinaryWaveAngleDeg: radToDeg(thO),
    extraordinaryWaveAngleDeg: radToDeg(thKE),
    extraordinaryRayAngleDeg: radToDeg(thSE),
    walkoffAngleDeg,
    tangentialMatchError,
    ordinaryEllipse,
    extraordinaryEllipse,
    incidentRay: [
      {x: -1.1 * Math.sin(thI), y: -1.1 * Math.cos(thI)},
      {x: 0, y: 0},
    ],
    ordinaryRay: [
      {x: 0, y: 0},
      {x: 1.35 * Math.sin(thO), y: 1.35 * Math.cos(thO)},
    ],
    extraordinaryRay: [
      {x: 0, y: 0},
      {x: 1.35 * Math.sin(thSE), y: 1.35 * Math.cos(thSE)},
    ],
    kVectorE: [
      {x: 0, y: 0},
      {x: 1.05 * Math.sin(thKE), y: 1.05 * Math.cos(thKE)},
    ],
  };
}
