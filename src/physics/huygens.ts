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
  cornuPoints: {v: number; x: number; y: number}[];
  activeStart: {x: number; y: number};
  activeEnd: {x: number; y: number};
  resultantAmplitude: number;
  relativeIntensity: number;
  phaseRad: number;
  zoneRadii: number[];
}

/**
 * Computes the Cornu spiral, Fresnel zone radii, and obstructed complex
 * amplitude for open aperture, opaque disk (Arago spot), zone plate, or half plane.
 */
export function computeFresnelZones(state: OpticalState): FresnelResult {
  const N = clamp(state.fresnelZones, 0.5, 12.0);
  const lambdaFactor = clamp(state.wavelengthNm / 550, 0.65, 1.45);
  const cornuPoints: {v: number; x: number; y: number}[] = [];

  for (let i = -80; i <= 80; i++) {
    const v = (i / 80) * 3.6;
    const {c, s} = fresnelIntegrals(v);
    cornuPoints.push({v, x: c, y: s});
  }

  const vEdge = Math.sqrt(Math.max(0.1, N));
  let activeStart = {x: 0, y: 0};
  let activeEnd = {x: 0, y: 0};
  let dx = 0;
  let dy = 0;

  if (state.obstructionMode === 'open') {
    const p1 = fresnelIntegrals(-vEdge);
    const p2 = fresnelIntegrals(vEdge);
    activeStart = {x: p1.c, y: p1.s};
    activeEnd = {x: p2.c, y: p2.s};
    dx = p2.c - p1.c;
    dy = p2.s - p1.s;
  } else if (state.obstructionMode === 'half_plane') {
    const p1 = fresnelIntegrals(0);
    const p2 = fresnelIntegrals(Math.min(3.5, vEdge * 1.4));
    activeStart = {x: p1.c, y: p1.s};
    activeEnd = {x: p2.c, y: p2.s};
    dx = p2.c - p1.c;
    dy = p2.s - p1.s;
  } else if (state.obstructionMode === 'opaque_disk') {
    // Arago-Poisson spot: circular symmetry gives E_axis ≈ 0.5 * E_{k+1} * cos(delta_obliq),
    // nearly matching the unobstructed amplitude even when central zones are blocked.
    const inner = fresnelIntegrals(Math.sqrt(Math.max(0.2, N * 0.45)));
    activeStart = {x: inner.c, y: inner.s};
    activeEnd = {x: 0.5, y: 0.5};
    const obliquityTaper = 1 / (1 + 0.03 * N);
    dx = 0.92 * obliquityTaper;
    dy = 0.92 * obliquityTaper;
  } else {
    // Fresnel zone plate: constructive sum of odd half-period zones
    const totalZones = Math.max(1, Math.floor(N));
    const oddCount = Math.ceil(totalZones / 2);
    activeStart = {x: 0, y: 0};
    activeEnd = {x: 0, y: oddCount * 0.45};
    dx = activeEnd.x;
    dy = activeEnd.y;
  }

  const freeAmp = Math.SQRT2; // Distance between (-0.5,-0.5) and (0.5,0.5)
  const resultantAmplitude = Math.hypot(dx, dy);
  const relativeIntensity = Math.pow(resultantAmplitude / freeAmp, 2);
  const phaseRad = Math.atan2(dy, dx);

  const maxRings = Math.max(2, Math.min(12, Math.ceil(N)));
  const zoneRadii: number[] = [];
  for (let m = 1; m <= maxRings; m++) {
    zoneRadii.push(Math.sqrt(m * lambdaFactor) * 0.3);
  }

  return {
    cornuPoints,
    activeStart,
    activeEnd,
    resultantAmplitude,
    relativeIntensity,
    phaseRad,
    zoneRadii,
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
