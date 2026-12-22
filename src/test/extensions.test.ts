import {describe, expect, it} from 'vitest';
import {DEFAULT_OPTICAL_STATE} from '../hooks/useOpticalState';
import {
  computeAngularSpectrum,
  computeGouyPhase,
  computeGrinTrajectories,
  computeRainbowOrder,
  computeSphericalHorn,
  computeUniaxialWalkoff,
} from '../physics/extensions';
import {runVerificationHook} from '../physics/verification';

describe('Schema v1.1.0 physics extensions (Blue & Red Pill)', () => {
  it('traces Luneburg and parabolic GRIN rays cleanly', () => {
    const luneburg = computeGrinTrajectories({
      ...DEFAULT_OPTICAL_STATE,
      grinProfileFamily: 'luneburg_lens',
      launchImpactParameter: 0.7,
    });
    const duct = computeGrinTrajectories({
      ...DEFAULT_OPTICAL_STATE,
      grinProfileFamily: 'parabolic_grin',
      launchImpactParameter: 0.6,
    });
    expect(luneburg.rays).toHaveLength(5);
    expect(duct.rays.every((r) => r.trapped)).toBe(true);
  });

  it('tracks exact Gouy asymptotic phase shifts for 1D vs 2D focus', () => {
    const line = computeGouyPhase({...DEFAULT_OPTICAL_STATE, focusDimensionality: 'line_focus_1d'});
    const point = computeGouyPhase({...DEFAULT_OPTICAL_STATE, focusDimensionality: 'point_focus_2d'});
    expect(line.asymptoticShiftRad).toBeCloseTo(Math.PI / 2, 5);
    expect(point.asymptoticShiftRad).toBeCloseTo(Math.PI, 5);
  });

  it('enforces energy bound on angular spectrum truncation', () => {
    const clipped = computeAngularSpectrum({
      ...DEFAULT_OPTICAL_STATE,
      cutoffFrequencyRatio: 0.5,
      propagationDistanceZ: 2.0,
    });
    const wide = computeAngularSpectrum({
      ...DEFAULT_OPTICAL_STATE,
      cutoffFrequencyRatio: 1.8,
      propagationDistanceZ: 0.1,
    });
    expect(clipped.propagatingEnergyRatio).toBeLessThan(wide.propagatingEnergyRatio);
    expect(wide.propagatingEnergyRatio).toBeLessThanOrEqual(1.001);
  });

  it('computes exact Descartes primary water rainbow incidence angle (~59.4 deg) and guards p=1', () => {
    const p1 = computeRainbowOrder({...DEFAULT_OPTICAL_STATE, rainbowOrderP: 1, dropletIndexN: 4 / 3, dispersionSlope: 0});
    const p2 = computeRainbowOrder({...DEFAULT_OPTICAL_STATE, rainbowOrderP: 2, dropletIndexN: 4 / 3, dispersionSlope: 0});
    expect(p1.descartesThetaIDeg).toBeNull();
    expect(p2.descartesThetaIDeg).toBeCloseTo(59.39, 1);
    expect(p2.descartesAngleDeg).toBeGreaterThan(40);
  });

  it('computes spherical aberration caustic horn with 3/4 best-focus placement', () => {
    const under = computeSphericalHorn({...DEFAULT_OPTICAL_STATE, w040Spherical: 2.0, apertureRadius: 0.9});
    expect(under.lsa).toBeGreaterThan(0);
    expect(under.bestFocusX).toBeCloseTo(under.paraxialFocusX - 0.75 * under.lsa, 5);
  });

  it('vanishes uniaxial walk-off along optic axis and splits rays when tilted', () => {
    const aligned = computeUniaxialWalkoff({
      ...DEFAULT_OPTICAL_STATE,
      opticAxisAngleDeg: 0,
      incidenceAngleDeg: 0,
      birefringenceDeltaN: -0.17,
    });
    const tilted = computeUniaxialWalkoff({
      ...DEFAULT_OPTICAL_STATE,
      opticAxisAngleDeg: 45,
      incidenceAngleDeg: 0,
      birefringenceDeltaN: -0.17,
      indexRatio: 1.658,
    });
    expect(Math.abs(aligned.walkoffAngleDeg)).toBeLessThan(0.01);
    expect(Math.abs(tilted.walkoffAngleDeg)).toBeGreaterThan(3);
    expect(tilted.tangentialMatchError).toBeLessThan(1e-4);
  });

  it('evaluates live verification hooks without NaN under hostile inputs (Red Pill)', () => {
    const hostile = {
      ...DEFAULT_OPTICAL_STATE,
      dropletIndexN: 9,
      rainbowOrderP: 99,
      birefringenceDeltaN: -99,
      cutoffFrequencyRatio: -5,
    };
    const r1 = runVerificationHook('check_snell_and_eikonal_continuity', 'uniaxial_walkoff_and_double_refraction', hostile);
    const r2 = runVerificationHook('check_energy_flux_conservation', 'angular_spectrum_truncation', hostile);
    const r3 = runVerificationHook('check_jacobian_sign_vs_branch_count', 'rainbow_descartes_and_order_caustics', hostile);
    expect(r1.metric).toBeTruthy();
    expect(r2.metric).not.toContain('NaN');
    expect(r3.metric).toBeTruthy();
  });
});
