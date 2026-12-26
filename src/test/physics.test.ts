import {describe, expect, it} from 'vitest';
import {DEFAULT_OPTICAL_STATE} from '../hooks/useOpticalState';
import {computeAstigmatismAndComa, computeSeidelSurface, evaluateSeidelW} from '../physics/aberrations';
import {computeCuspCatastrophe, computeEvoluteDuality, computeFoldCaustic} from '../physics/caustics';
import {computeAiryEnvelope, computeFresnelZones, computeHuygensEnvelope} from '../physics/huygens';
import {airyAi, branchColor, clamp, cuspRealRoots, fresnelIntegrals} from '../physics/math';
import {computeFermatAnalysis, computeMalusDupin, integratePathOpl} from '../physics/variational';

describe('Physics math helpers (Blue & Red Pill)', () => {
  it('evaluates Fresnel integrals approaching (0.5, 0.5) for large w', () => {
    const res = fresnelIntegrals(7.2);
    expect(res.c).toBeCloseTo(0.5, 1);
    expect(res.s).toBeCloseTo(0.5, 1);
  });

  it('handles odd symmetry of Fresnel integrals and zero input', () => {
    expect(fresnelIntegrals(0)).toEqual({c: 0, s: 0});
    const pos = fresnelIntegrals(1.5);
    const neg = fresnelIntegrals(-1.5);
    expect(neg.c).toBeCloseTo(-pos.c, 6);
    expect(neg.s).toBeCloseTo(-pos.s, 6);
  });

  it('evaluates Airy Ai(0) accurately and decays exponentially for positive z', () => {
    expect(airyAi(0)).toBeCloseTo(0.355028, 4);
    expect(airyAi(4)).toBeLessThan(0.002);
    expect(airyAi(4)).toBeGreaterThan(0);
    // Oscillatory negative side
    expect(airyAi(-1.02)).toBeGreaterThan(airyAi(0));
  });

  it('clamps NaN, Infinity, and inverted bounds safely (Red Pill)', () => {
    expect(clamp(Number.NaN, -1, 1)).toBe(-1);
    expect(clamp(Number.POSITIVE_INFINITY, -1, 1)).toBe(-1);
    expect(clamp(5, 10, 2)).toBe(10);
    expect(cuspRealRoots(Number.NaN, Number.POSITIVE_INFINITY)).toHaveLength(1);
    expect(branchColor(-7)).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it('returns 3 real roots inside cusp cone and 1 outside', () => {
    expect(cuspRealRoots(-1.5, 0)).toHaveLength(3);
    expect(cuspRealRoots(0.5, 0)).toHaveLength(1);
    expect(cuspRealRoots(-0.5, 1.0)).toHaveLength(1);
    expect(cuspRealRoots(0, 0)).toHaveLength(1);
  });
});

describe('Variational & Malus-Dupin engines', () => {
  it('flips second variation sign across the focal conjugate plane and matches true integrated OPL', () => {
    const before = computeFermatAnalysis({...DEFAULT_OPTICAL_STATE, receiverZ: 0.1, pathPerturbation: 0.5});
    const after = computeFermatAnalysis({...DEFAULT_OPTICAL_STATE, receiverZ: 2.0, pathPerturbation: 0.5});
    expect(before.secondVariation).toBeGreaterThan(0);
    expect(before.morseIndex).toBe(0);
    expect(after.secondVariation).toBeLessThan(0);
    expect(after.morseIndex).toBe(1);

    // Drawn trial path integrated directly must match the OPL curve profile
    const directOpl = integratePathOpl(before.trialPath, before.gradientG);
    const nearest = before.oplProfile.reduce((best, p) =>
      Math.abs(p.u - 0.5) < Math.abs(best.u - 0.5) ? p : best
    );
    expect(directOpl).toBeCloseTo(nearest.opl, 3);
  });

  it('detects total internal reflection when n2 < n1 past critical angle', () => {
    const normal = computeMalusDupin({...DEFAULT_OPTICAL_STATE, indexRatio: 1.5, incidenceAngleDeg: 0});
    expect(normal.tirCount).toBe(0);
    expect(normal.criticalAngleDeg).toBeNull();

    const tir = computeMalusDupin({...DEFAULT_OPTICAL_STATE, indexRatio: 0.65, incidenceAngleDeg: 50});
    expect(tir.tirCount).toBeGreaterThan(0);
    expect(tir.criticalAngleDeg).toBeCloseTo((Math.asin(0.65) * 180) / Math.PI, 2);
  });
});

describe('Huygens, Fresnel, and Airy engines', () => {
  it('detects envelope self-crossing for concave wavefronts at large dt', () => {
    const smooth = computeHuygensEnvelope({
      ...DEFAULT_OPTICAL_STATE,
      interfaceCurvatureKappa: 0.2,
      propagationDt: 0.4,
    });
    const folded = computeHuygensEnvelope({
      ...DEFAULT_OPTICAL_STATE,
      interfaceCurvatureKappa: 1.15,
      propagationDt: 1.4,
    });
    expect(smooth.cuspOverlap).toBe(false);
    expect(folded.cuspOverlap).toBe(true);
  });

  it('computes exact circular Fresnel zone intensities (4, 0, 4, 0), Arago spot, zone plate, and 1D Cornu edge', () => {
    const z1 = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'open', fresnelZones: 1});
    const z2 = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'open', fresnelZones: 2});
    const z3 = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'open', fresnelZones: 3});
    const z4 = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'open', fresnelZones: 4});
    expect(z1.isCornu).toBe(false);
    expect(z1.relativeIntensity).toBeCloseTo(3.94, 1);
    expect(z2.relativeIntensity).toBeLessThan(0.05);
    expect(z3.relativeIntensity).toBeCloseTo(3.83, 1);
    expect(z4.relativeIntensity).toBeLessThan(0.05);

    const edge = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'half_plane', fresnelZones: 4});
    expect(edge.isCornu).toBe(true);
    expect(edge.relativeIntensity).toBeCloseTo(0.25, 2);

    const disk = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'opaque_disk', fresnelZones: 6});
    const plate = computeFresnelZones({...DEFAULT_OPTICAL_STATE, obstructionMode: 'zone_plate', fresnelZones: 8});
    expect(disk.relativeIntensity).toBeGreaterThan(0.7);
    expect(disk.relativeIntensity).toBeLessThanOrEqual(1.0);
    expect(plate.relativeIntensity).toBeGreaterThan(50);
  });

  it('scales Airy boundary-layer width positively with wavelength and fold radius', () => {
    const blue = computeAiryEnvelope({...DEFAULT_OPTICAL_STATE, wavelengthNm: 400, foldCurvatureR: 0.8});
    const red = computeAiryEnvelope({...DEFAULT_OPTICAL_STATE, wavelengthNm: 700, foldCurvatureR: 2.2});
    expect(red.boundaryLayerWidth).toBeGreaterThan(blue.boundaryLayerWidth);
    expect(blue.peakEnhancement).toBeGreaterThan(red.peakEnhancement);
  });
});

describe('Caustic catastrophe engines', () => {
  it('generates Jacobian zero crossings for curved mirrors', () => {
    const res = computeFoldCaustic({...DEFAULT_OPTICAL_STATE, mirrorProfile: 'sinusoidal_ripple', curvatureModulation: 0.35});
    expect(res.rays.length).toBeGreaterThanOrEqual(7);
    expect(res.causticPoints.length).toBeGreaterThan(0);
    expect(res.zeroCrossings.length).toBeGreaterThan(0);
  });

  it('switches cusp branch multiplicity between 3 and 1', () => {
    const inside = computeCuspCatastrophe({...DEFAULT_OPTICAL_STATE, cuspA: -1.4, cuspB: 0});
    const outside = computeCuspCatastrophe({...DEFAULT_OPTICAL_STATE, cuspA: 0.8, cuspB: 0});
    expect(inside.branchCount).toBe(3);
    expect(outside.branchCount).toBe(1);
  });

  it('identifies normal vs oblique incidence in evolute duality', () => {
    const normal = computeEvoluteDuality({...DEFAULT_OPTICAL_STATE, incidenceAngleDeg: 0});
    const oblique = computeEvoluteDuality({...DEFAULT_OPTICAL_STATE, incidenceAngleDeg: 32});
    expect(normal.isNormalIncidence).toBe(true);
    expect(oblique.isNormalIncidence).toBe(false);
    expect(normal.evolutePoints.length).toBeGreaterThan(10);
  });
});

describe('Seidel aberrations, astigmatism & coma engines', () => {
  it('satisfies exact gradient relation for spherical aberration and defocus balance', () => {
    const unbalanced = computeSeidelSurface({
      ...DEFAULT_OPTICAL_STATE,
      w040Spherical: 1.5,
      w20Defocus: 0,
      w131Coma: 0,
      w222Astigmatism: 0,
      apertureRadius: 1.0,
    });
    const balanced = computeSeidelSurface({
      ...DEFAULT_OPTICAL_STATE,
      w040Spherical: 1.5,
      w20Defocus: -1.5,
      w131Coma: 0,
      w222Astigmatism: 0,
      apertureRadius: 1.0,
    });
    expect(balanced.rmsWaves).toBeLessThan(unbalanced.rmsWaves);

    const sample = evaluateSeidelW(0, 1, {
      w040Spherical: 1,
      w131Coma: 0,
      w222Astigmatism: 0,
      w20Defocus: 0,
      fieldAngleH: 0,
    });
    expect(sample.w).toBeCloseTo(1, 6);
    expect(sample.dWdy).toBeCloseTo(4, 6);
    expect(sample.dWdx).toBeCloseTo(0, 6);
  });

  it('collapses astigmatic focal lines on-axis and reports exact 30 deg coma half-angle', () => {
    const onAxis = computeAstigmatismAndComa({...DEFAULT_OPTICAL_STATE, fieldAngleH: 0});
    const offAxis = computeAstigmatismAndComa({...DEFAULT_OPTICAL_STATE, fieldAngleH: 0.9});
    expect(onAxis.zTangential).toBeCloseTo(onAxis.zSagittal, 6);
    expect(offAxis.zSagittal).toBeGreaterThan(offAxis.zTangential);
    expect(offAxis.comaHalfAngleDeg).toBeCloseTo(30, 4);
  });

  it('handles out-of-range hostile state inputs gracefully without NaN (Red Pill)', () => {
    const hostile = {
      ...DEFAULT_OPTICAL_STATE,
      apertureRadius: -5,
      indexRatio: 99,
      wavelengthNm: 0,
      w040Spherical: Number.NaN,
      cuspA: -999,
      fresnelZones: -10,
    };
    const f = computeFermatAnalysis(hostile);
    const s = computeSeidelSurface(hostile);
    const a = computeAiryEnvelope(hostile);
    const fr = computeFresnelZones(hostile);
    expect(Number.isFinite(f.secondVariation)).toBe(true);
    expect(Number.isFinite(s.rmsWaves)).toBe(true);
    expect(Number.isFinite(a.boundaryLayerWidth)).toBe(true);
    expect(Number.isFinite(fr.relativeIntensity)).toBe(true);
  });
});
