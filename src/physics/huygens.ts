import type {OpticalState, Point2D} from '../types/optics';
import {airyAi, clamp, fresnelIntegrals, PI} from './math';

export interface WaveletSource {
  u: number;
  center: Point2D;
  radius: number;
  normal: Point2D;
}

export interface HuygensResult {
  seedCurve: Point2D[];
  wavelets: WaveletSource[];
  envelopeFront: Point2D[];
  envelopeBack: Point2D[];
  cuspOverlap: boolean;
}

/**
 * Generates Huygens secondary wavelets from the initial wavefront Sigma_0
 * curved by interfaceCurvatureKappa and advances them by propagationDt.
 */
export function computeHuygensEnvelope(state: OpticalState): HuygensResult {
  const kappa = clamp(state.interfaceCurvatureKappa, -1.2, 1.2);
  const dt = clamp(state.propagationDt, 0.15, 1.45);
  const count = Math.max(5, Math.min(25, Math.round(state.waveletCount)));
  const aperture = clamp(state.apertureRadius, 0.25, 1.0);

  // Curved seed wavefront Sigma_0: x(y) = -0.75 + 0.52 * kappa * y^2
  // For kappa > 0, the wavefront bows toward the left/opens rightward so forward normals converge at focus R = 1/(1.04*kappa).
  const seedCurve: Point2D[] = [];
  for (let i = 0; i <= 70; i++) {
    const y = -aperture * 1.05 + (2 * aperture * 1.05 * i) / 70;
    seedCurve.push({x: -0.75 + 0.52 * kappa * y * y, y});
  }

  const wavelets: WaveletSource[] = [];
  const envelopeFront: Point2D[] = [];
  const envelopeBack: Point2D[] = [];

  for (let i = 0; i < count; i++) {
    const u = -1 + (2 * i) / (count - 1);
    const y = u * aperture * 0.95;
    const x = -0.75 + 0.52 * kappa * y * y;
    // Unit forward normal pointing right (+x) into the medium
    const dxDy = 1.04 * kappa * y;
    const len = Math.hypot(1, -dxDy);
    const normal = {x: 1 / len, y: -dxDy / len};

    wavelets.push({
      u,
      center: {x, y},
      radius: dt,
      normal,
    });
    envelopeFront.push({
      x: x + normal.x * dt,
      y: y + normal.y * dt,
    });
    envelopeBack.push({
      x: x - normal.x * dt,
      y: y - normal.y * dt,
    });
  }

  // Detect envelope self-intersection (cusp/focus crossing) when curvature focus R < dt
  let cuspOverlap = false;
  for (let i = 1; i < envelopeFront.length; i++) {
    if (envelopeFront[i].y < envelopeFront[i - 1].y) {
      cuspOverlap = true;
      break;
    }
  }

  return {
    seedCurve,
    wavelets,
    envelopeFront,
    envelopeBack,
    cuspOverlap,
  };
}

export interface FresnelResult {
  isCornu: boolean;
  blockedZones: number;
  spiralPoints: {u: number; x: number; y: number}[];
  cornuPoints: {v: number; x: number; y: number}[];
  activeStart: {x: number; y: number};
  activeEnd: {x: number; y: number};
  resultantAmplitude: number;
  relativeIntensity: number;
  phaseRad: number;
  zoneRadii: number[];
  straightEdgeOffset: number;
}

/**
 * Computes exact circular Fresnel half-period zone integrals for open apertures,
 * opaque disks (Arago-Poisson spot), and zone plates, and the genuine 1D Cornu
 * spiral integral strictly for straight-edge half-plane diffraction.
 */
export function computeFresnelZones(state: OpticalState): FresnelResult {
  const N = clamp(state.fresnelZones, 0.5, 12.0);
  const lambdaFactor = clamp(state.wavelengthNm / 550, 0.65, 1.45);

  // 1D Cornu spiral (strictly for straight-edge / slit geometry)
  const cornuPoints: {v: number; x: number; y: number}[] = [];
  for (let i = -80; i <= 80; i++) {
    const v = (i / 80) * 3.6;
    const {c, s} = fresnelIntegrals(v);
    cornuPoints.push({v, x: c, y: s});
  }

  // Exact circular Fresnel phasor curve normalized so E(0, inf) = 1 + 0i:
  // E(0, u) = 1 - exp((i*pi - alpha)*u), with small obliquity taper alpha.
  const alpha = 0.015;
  const evalCircleCumulative = (u: number) => {
    const mag = Math.exp(-alpha * u);
    return {
      x: 1 - mag * Math.cos(PI * u),
      y: -mag * Math.sin(PI * u),
    };
  };

  const spiralPoints: {u: number; x: number; y: number}[] = [];
  const uMax = Math.max(8, Math.ceil(N) + 1);
  const totalSteps = uMax * 24;
  for (let i = 0; i <= totalSteps; i++) {
    const u = (uMax * i) / totalSteps;
    const pt = evalCircleCumulative(u);
    spiralPoints.push({u, x: pt.x, y: pt.y});
  }

  const isCornu = state.obstructionMode === 'half_plane';
  let activeStart = {x: 0, y: 0};
  let activeEnd = {x: 1, y: 0};
  let dx = 1;
  let dy = 0;
  let blockedZones = 0;
  let straightEdgeOffset = 0;

  if (state.obstructionMode === 'open') {
    const end = evalCircleCumulative(N);
    activeStart = {x: 0, y: 0};
    activeEnd = end;
    dx = end.x;
    dy = end.y;
  } else if (state.obstructionMode === 'opaque_disk') {
    // Disk blocks the first k = floor(N) central zones; remaining zones k -> inf
    // sum to E(k, inf) = exp((i*pi - alpha)*k), giving Arago-Poisson spot I/I0 ≈ exp(-2*alpha*k) ≈ 1.
    blockedZones = Math.max(1, Math.floor(N));
    const start = evalCircleCumulative(blockedZones);
    activeStart = start;
    activeEnd = {x: 1, y: 0};
    dx = activeEnd.x - activeStart.x;
    dy = activeEnd.y - activeStart.y;
  } else if (state.obstructionMode === 'zone_plate') {
    // Opaque zone plate blocks even zones and sums odd zones m = 1, 3, 5, ... <= floor(N).
    const totalZones = Math.max(1, Math.floor(N));
    let sumX = 0;
    let sumY = 0;
    for (let m = 1; m <= totalZones; m += 2) {
      const p0 = evalCircleCumulative(m - 1);
      const p1 = evalCircleCumulative(m);
      sumX += p1.x - p0.x;
      sumY += p1.y - p0.y;
    }
    activeStart = {x: 0, y: 0};
    activeEnd = {x: sumX, y: sumY};
    dx = sumX;
    dy = sumY;
  } else {
    // Half-plane straight edge: genuine 1D Cornu integral from v0 to +inf.
    // v0 = 0 sits at the geometric shadow edge where I/I0 = 0.25 exactly.
    // Lower N pushes the edge past P into shadow; higher N pulls it into the lit region.
    const v0 = clamp((4.0 - N) * 0.45, -2.8, 2.8);
    straightEdgeOffset = v0;
    const pStart = fresnelIntegrals(v0);
    const pInf = {c: 0.5, s: 0.5};
    activeStart = {x: pStart.c, y: pStart.s};
    activeEnd = {x: pInf.c, y: pInf.s};
    // Normalize by unobstructed infinite wave length sqrt(2)
    dx = (pInf.c - pStart.c) / Math.SQRT2;
    dy = (pInf.s - pStart.s) / Math.SQRT2;
  }

  const resultantAmplitude = Math.hypot(dx, dy);
  const relativeIntensity = resultantAmplitude * resultantAmplitude;
  const phaseRad = Math.atan2(dy, dx);

  const maxRings = Math.max(2, Math.min(12, Math.ceil(N)));
  const zoneRadii: number[] = [];
  for (let m = 1; m <= maxRings; m++) {
    zoneRadii.push(Math.sqrt(m * lambdaFactor) * 0.3);
  }

  return {
    isCornu,
    blockedZones,
    spiralPoints,
    cornuPoints,
    activeStart,
    activeEnd,
    resultantAmplitude,
    relativeIntensity,
    phaseRad,
    zoneRadii,
    straightEdgeOffset,
  };
}

export interface AiryPoint {
  distance: number; // signed distance from fold caustic
  zeta: number;
  ai: number;
  intensity: number;
  geometricDensity: number;
}

export interface AiryEnvelopeResult {
  points: AiryPoint[];
  boundaryLayerWidth: number;
  peakEnhancement: number;
  firstMaxDistance: number;
}

/**
 * Computes the uniform Airy diffraction intensity profile near a fold caustic,
 * demonstrating lambda^(2/3) * R^(1/3) fringe scaling vs. divergent ray density.
 */
export function computeAiryEnvelope(state: OpticalState): AiryEnvelopeResult {
  const lambdaNorm = clamp(state.wavelengthNm / 550, 0.65, 1.45);
  const R = clamp(state.foldCurvatureR, 0.4, 3.0);
  const k = (2 * PI) / lambdaNorm;

  // Airy boundary-layer width w ~ lambda^(2/3) R^(1/3)
  const boundaryLayerWidth = Math.pow(lambdaNorm, 2 / 3) * Math.pow(R, 1 / 3) * 0.24;
  const peakEnhancement = Math.pow(k, 1 / 3);
  const scaleFactor = 1 / Math.max(0.08, boundaryLayerWidth);

  const points: AiryPoint[] = [];
  for (let i = 0; i <= 180; i++) {
    const distance = -1.6 + (2.6 * i) / 180; // negative = illuminated side, positive = dark side
    const zeta = distance * scaleFactor * 2.2;
    const ai = airyAi(zeta);
    const intensity = Math.pow(ai, 2) * peakEnhancement;
    const geometricDensity =
      distance < -0.02 ? Math.min(2.6, 0.28 / Math.sqrt(-distance)) : 0;

    points.push({distance, zeta, ai, intensity, geometricDensity});
  }

  // First maximum of Ai(zeta) occurs near zeta = -1.0188
  const firstMaxDistance = (-1.0188 * boundaryLayerWidth) / 2.2;

  return {
    points,
    boundaryLayerWidth,
    peakEnhancement,
    firstMaxDistance,
  };
}
