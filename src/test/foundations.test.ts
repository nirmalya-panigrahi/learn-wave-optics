import {describe, expect, it} from 'vitest';
import {CHAPTERS, LEMMAS, ORDERED_LEMMA_IDS} from '../data/curriculum';
import {OLYMPIAD_PROBLEMS} from '../data/olympiadProblems';
import {DEFAULT_OPTICAL_STATE} from '../hooks/useOpticalState';
import {
  computeAbcdMatrix,
  computeDispersion,
  computeFraunhofer,
  computeFresnelReflection,
} from '../physics/foundations';
import {runVerificationHook} from '../physics/verification';

describe('Foundations bridge physics & syllabus integrity', () => {
  it('computes Fresnel energy conservation, Brewster null, and TIR phase shifts (Blue Pill)', () => {
    const normal = computeFresnelReflection({
      ...DEFAULT_OPTICAL_STATE,
      indexRatio: 1.5,
      incidenceAngleDeg: 0,
    });
    expect(normal.rS).toBeCloseTo(0.04, 5);
    expect(normal.rP).toBeCloseTo(0.04, 5);
    expect(normal.rS + normal.tS).toBeCloseTo(1, 6);
    expect(normal.rP + normal.tP).toBeCloseTo(1, 6);

    const brewsterAngle = (Math.atan(1.5) * 180) / Math.PI;
    const atBrewster = computeFresnelReflection({
      ...DEFAULT_OPTICAL_STATE,
      indexRatio: 1.5,
      incidenceAngleDeg: brewsterAngle,
    });
    expect(atBrewster.brewsterDeg).toBeCloseTo(56.31, 1);
    expect(atBrewster.rP).toBeLessThan(1e-4);
    expect(atBrewster.rS).toBeGreaterThan(0.1);

    const tir = computeFresnelReflection({
      ...DEFAULT_OPTICAL_STATE,
      indexRatio: 0.67,
      incidenceAngleDeg: 60,
    });
    expect(tir.isTir).toBe(true);
    expect(tir.thetaTDeg).toBeNull();
    expect(tir.rS).toBe(1);
    expect(tir.rP).toBe(1);
    expect(tir.tirPhaseShiftSDeg).not.toBeCloseTo(tir.tirPhaseShiftPDeg, 0);

    // Independent amplitude transmittance must satisfy R + T = 1 at oblique angles too
    const oblique = computeFresnelReflection({
      ...DEFAULT_OPTICAL_STATE,
      indexRatio: 1.5,
      incidenceAngleDeg: 35,
    });
    expect(oblique.rS + oblique.tS).toBeCloseTo(1, 6);
    expect(oblique.rP + oblique.tP).toBeCloseTo(1, 6);
  });

  it('maintains unimodular ABCD round-trip determinant, bounds f=1 L=3 cavity, and converges all 3 thin-lens rays', () => {
    const confocal = computeAbcdMatrix({
      ...DEFAULT_OPTICAL_STATE,
      focalLengthF: 1.0,
      cavitySpacingL: 2.0,
    });
    expect(confocal.determinant).toBeCloseTo(1, 6);
    expect(confocal.cavityDet).toBeCloseTo(1, 6);
    expect(confocal.stabilityParam).toBeCloseTo(0, 6);
    expect(confocal.isStableCavity).toBe(true);

    // Regression: f = 1, L = 3 lies inside 0 <= g^2 <= 1 and must remain strictly bounded
    const stableL3 = computeAbcdMatrix({
      ...DEFAULT_OPTICAL_STATE,
      focalLengthF: 1.0,
      cavitySpacingL: 3.0,
      sourceDistance: 10.0, // sObj = 2.5
    });
    expect(stableL3.isStableCavity).toBe(true);
    expect(stableL3.cavityDet).toBeCloseTo(1, 6);
    expect(stableL3.cavityTraceSum).toBeCloseTo(-1, 6);
    expect(Math.max(...stableL3.cavityTrace.map((p) => Math.abs(p.y)))).toBeLessThan(1.5);

    // All three thin-lens rays must meet at the exact real image (sImg, hImg)
    const evalLineAtX = (seg: {x: number; y: number}[], x: number) => {
      const p1 = seg[1];
      const p2 = seg[2];
      return p1.y + ((p2.y - p1.y) / (p2.x - p1.x)) * (x - p1.x);
    };
    const sImg = stableL3.sImg!;
    const y0 = evalLineAtX(stableL3.rayTraces[0], sImg);
    const y1 = evalLineAtX(stableL3.rayTraces[1], sImg);
    const y2 = evalLineAtX(stableL3.rayTraces[2], sImg);
    expect(y0).toBeCloseTo(y1, 5);
    expect(y1).toBeCloseTo(y2, 5);

    const unstable = computeAbcdMatrix({
      ...DEFAULT_OPTICAL_STATE,
      focalLengthF: 1.0,
      cavitySpacingL: 4.2,
    });
    expect(unstable.cavityDet).toBeCloseTo(1, 6);
    expect(unstable.stabilityParam).toBeGreaterThan(1);
    expect(unstable.isStableCavity).toBe(false);
    expect(Math.max(...unstable.cavityTrace.map((p) => Math.abs(p.y)))).toBeGreaterThan(2.0);
  });

  it('distinguishes Fraunhofer circular Airy disk (1.22 λ/D) from single slit (λ/a)', () => {
    const slit = computeFraunhofer({
      ...DEFAULT_OPTICAL_STATE,
      apertureShape: 'single_slit',
      slitWidthMm: 0.2,
      wavelengthNm: 550,
    });
    const disk = computeFraunhofer({
      ...DEFAULT_OPTICAL_STATE,
      apertureShape: 'circular_disk',
      slitWidthMm: 0.2,
      wavelengthNm: 550,
    });
    expect(disk.firstZeroDeg / slit.firstZeroDeg).toBeCloseTo(1.2197, 3);
    expect(disk.measuredPeakRatio).toBeCloseTo(0.0175, 2);
    expect(slit.measuredPeakRatio).toBeCloseTo(0.0472, 2);
  });

  it('enforces normal Cauchy dispersion n_g > n, v_g < v_p, and valid prism deviation', () => {
    const disp = computeDispersion({
      ...DEFAULT_OPTICAL_STATE,
      dispersionSlope: -0.1,
      prismApexDeg: 60,
      indexRatio: 1.55,
      wavelengthNm: 550,
    });
    expect(disp.groupIndexNg).toBeGreaterThan(disp.indexN);
    expect(disp.vGroup).toBeLessThan(disp.vPhase);
    expect(disp.abbeNumber).toBeGreaterThan(5);
    expect(disp.minDeviationDeg).not.toBeNull();
    expect(disp.prismAngles.length).toBeGreaterThanOrEqual(4);
  });

  it('clamps extreme/hostile inputs safely without NaN or Infinity (Red Pill)', () => {
    const hostile = {
      ...DEFAULT_OPTICAL_STATE,
      indexRatio: -5,
      incidenceAngleDeg: 999,
      focalLengthF: 0,
      cavitySpacingL: 999,
      slitWidthMm: 0,
      wavelengthNm: -100,
      prismApexDeg: 180,
      dispersionSlope: 5,
    };

    const f = computeFresnelReflection(hostile);
    expect(Number.isFinite(f.rS)).toBe(true);
    expect(Number.isFinite(f.rP)).toBe(true);

    const m = computeAbcdMatrix(hostile);
    expect(Number.isFinite(m.determinant)).toBe(true);

    const fr = computeFraunhofer(hostile);
    expect(Number.isFinite(fr.firstZeroDeg)).toBe(true);

    const d = computeDispersion(hostile);
    expect(Number.isFinite(d.indexN)).toBe(true);
    expect(Number.isFinite(d.groupIndexNg)).toBe(true);
  });

  it('keeps all 6 chapters, 20 sequential indices, verification hooks, and Olympiad problems complete', () => {
    expect(CHAPTERS.length).toBe(6);
    expect(ORDERED_LEMMA_IDS.length).toBe(20);

    ORDERED_LEMMA_IDS.forEach((id, idx) => {
      const lemma = LEMMAS[id];
      expect(lemma).toBeDefined();
      expect(lemma.index).toBe(idx + 1);
      expect(OLYMPIAD_PROBLEMS[id]?.length ?? 0).toBeGreaterThanOrEqual(1);
      lemma.verificationChecks.forEach((hook) => {
        const res = runVerificationHook(hook, id, DEFAULT_OPTICAL_STATE);
        expect(['pass', 'boundary']).toContain(res.status);
        expect(res.metric.length).toBeGreaterThan(0);
      });
    });
  });
});
