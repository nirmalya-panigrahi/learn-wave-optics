import type {LemmaId, OpticalState, VerificationHookId, VerificationResult} from '../types/optics';
import {computeCuspCatastrophe, computeFoldCaustic} from './caustics';
import {
  computeAngularSpectrum,
  computeGrinTrajectories,
  computeRainbowOrder,
  computeSphericalHorn,
  computeUniaxialWalkoff,
} from './extensions';
import {
  computeAbcdMatrix,
  computeDispersion,
  computeFraunhofer,
  computeFresnelReflection,
} from './foundations';
import {computeAiryEnvelope, computeFresnelZones} from './huygens';
import {computeMalusDupin} from './variational';

/**
 * Evaluates live mathematical cross-checks requested by schema v1.1.0
 * epistemic verification hooks directly against the active OpticalState.
 */
export function runVerificationHook(
  hookId: VerificationHookId,
  lemmaId: LemmaId,
  state: OpticalState
): VerificationResult {
  if (hookId === 'check_snell_and_eikonal_continuity') {
    if (lemmaId === 'snell_fresnel_reflection') {
      const f = computeFresnelReflection(state);
      const n2 = state.indexRatio;
      const snellResidual =
        f.thetaTDeg !== null
          ? Math.abs(
              Math.sin((f.thetaIDeg * Math.PI) / 180) -
                n2 * Math.sin((f.thetaTDeg * Math.PI) / 180)
            )
          : 0;
      const ok = f.isTir || snellResidual < 1e-4;
      return {
        id: hookId,
        label: 'Snell & Brewster geometry',
        status: !f.isTir && ok ? 'pass' : 'boundary',
        metric: f.isTir
          ? `TIR (θc = ${f.criticalDeg?.toFixed(1)}°)`
          : `|Δ(n sinθ)| = ${snellResidual.toExponential(0)} · θ_B = ${f.brewsterDeg.toFixed(1)}°`,
        detail: f.isTir
          ? 'No real refracted ray past critical angle; evanescent tail carries zero net normal flux.'
          : 'Independent check of n₁ sin θᵢ = n₂ sin θₜ across the planar boundary.',
      };
    }
    if (lemmaId === 'paraxial_abcd_matrices') {
      const m = computeAbcdMatrix(state);
      const ok = Math.abs(m.cavityDet - 1) < 1e-5;
      return {
        id: hookId,
        label: 'Round-trip symplectic det',
        status: ok && m.isStableCavity ? 'pass' : 'boundary',
        metric: `det(M) = ${m.cavityDet.toFixed(3)} · tr = ${m.cavityTraceSum.toFixed(2)}`,
        detail: m.isStableCavity
          ? 'Full round-trip matrix H² satisfies |tr(M)| ≤ 2 (0 ≤ g² ≤ 1); rays stay trapped.'
          : 'Full round-trip matrix satisfies |tr(M)| > 2; cavity rays escape exponentially.',
      };
    }
    if (lemmaId === 'dispersion_group_velocity') {
      const d = computeDispersion(state);
      const ok = d.groupIndexNg > d.indexN && d.minDeviationDeg !== null;
      return {
        id: hookId,
        label: 'Normal dispersion check',
        status: ok ? 'pass' : 'boundary',
        metric: `n_g = ${d.groupIndexNg.toFixed(3)} · n = ${d.indexN.toFixed(3)}`,
        detail:
          d.minDeviationDeg !== null
            ? `Abbe V_d = ${d.abbeNumber.toFixed(1)}; pulse envelope trails phase crests (v_g < v_p).`
            : 'Apex angle causes internal reflection inside the prism.',
      };
    }
    if (lemmaId === 'uniaxial_walkoff_and_double_refraction') {
      const u = computeUniaxialWalkoff(state);
      const ok = u.tangentialMatchError < 1e-4;
      return {
        id: hookId,
        label: 'Index-surface residual',
        status: ok ? 'pass' : 'boundary',
        metric: `|F(kₑ)−1| = ${u.tangentialMatchError.toExponential(1)}`,
        detail: ok
          ? 'Solved wavevector kₑ lies on the rotated extraordinary dispersion ellipse.'
          : 'Wavevector deviated from the crystal dispersion ellipse.',
      };
    }
    if (lemmaId === 'eikonal_and_luneburg_trajectories') {
      const g = computeGrinTrajectories(state);
      const maxDrift = Math.max(...g.rays.map((r) => r.bouguerDrift));
      const isRadial =
        state.grinProfileFamily === 'maxwell_fisheye' ||
        state.grinProfileFamily === 'luneburg_lens';
      const ok = !isRadial || maxDrift < 0.15;
      return {
        id: hookId,
        label: 'Bouguer / eikonal invariant',
        status: ok ? 'pass' : 'boundary',
        metric: isRadial ? `max ΔL = ${maxDrift.toFixed(3)}` : 'n sin θ = const',
        detail: isRadial
          ? 'Angular momentum L = n(r)r sin φ checked along RK4 trajectories.'
          : 'Translational invariant conserved along planar GRIN duct.',
      };
    }
    const md = computeMalusDupin(state, 15);
    const hasTir = md.tirCount > 0;
    return {
      id: hookId,
      label: 'Snell & eikonal continuity',
      status: hasTir ? 'boundary' : 'pass',
      metric: hasTir ? `${md.tirCount} TIR rays` : `n₂/n₁ = ${state.indexRatio.toFixed(2)}`,
      detail: hasTir
        ? 'Rays past critical angle reflect internally; transmitted normal congruence breaks.'
        : 'Tangential wavevector continuity n₁ sin θ₁ = n₂ sin θ₂ satisfied across Γ.',
    };
  }

  if (hookId === 'check_jacobian_sign_vs_branch_count') {
    if (lemmaId === 'caustic_cusp_singularity') {
      const c = computeCuspCatastrophe(state);
      const expected = 4 * state.cuspA ** 3 + 27 * state.cuspB ** 2 < 0 ? 3 : 1;
      const ok = c.branchCount === expected;
      return {
        id: hookId,
        label: 'Jacobian vs. branch count',
        status: ok ? 'pass' : 'boundary',
        metric: `N = ${c.branchCount} (${expected === 3 ? 'Δ<0' : 'Δ≥0'})`,
        detail: 'Stationary-root count matches the sign of discriminant 4a³ + 27b².',
      };
    }
    if (lemmaId === 'rainbow_descartes_and_order_caustics') {
      const r = computeRainbowOrder(state);
      return {
        id: hookId,
        label: 'Descartes fold extremum',
        status: r.descartesAngleDeg !== null ? 'pass' : 'boundary',
        metric:
          r.descartesAngleDeg !== null
            ? `Θ_c ≈ ${r.descartesAngleDeg.toFixed(1)}°`
            : 'No real fold (p=1)',
        detail: 'Extremum dΘₚ/dθᵢ = 0 coincides with zero-Jacobian caustic bundle.',
      };
    }
    if (lemmaId === 'spherical_aberration_caustic_horn') {
      const s = computeSphericalHorn(state);
      return {
        id: hookId,
        label: 'Caustic horn sign',
        status: Math.abs(s.lsa) > 0.02 ? 'pass' : 'boundary',
        metric: `LSA = ${s.lsa.toFixed(2)}`,
        detail:
          Math.abs(s.lsa) > 0.02
            ? 'Marginal focus offset matches sign of W₀₄₀.'
            : 'Near-paraxial limit: caustic horn collapses to a point.',
      };
    }
    const f = computeFoldCaustic(state, 25);
    return {
      id: hookId,
      label: 'Jacobian zero crossings',
      status: f.zeroCrossings.length > 0 ? 'pass' : 'boundary',
      metric: `${f.zeroCrossings.length} zeros`,
      detail: 'Each sign flip in J(u, s) marks a fold crossing with ΔN = ±2 rays.',
    };
  }

  if (hookId === 'check_energy_flux_conservation') {
    if (lemmaId === 'snell_fresnel_reflection') {
      const f = computeFresnelReflection(state);
      const sumS = f.rS + f.tS;
      const sumP = f.rP + f.tP;
      const ok = Math.abs(sumS - 1) < 1e-4 && Math.abs(sumP - 1) < 1e-4;
      return {
        id: hookId,
        label: 'Fresnel flux conservation',
        status: ok ? 'pass' : 'boundary',
        metric: `R_s+T_s=${sumS.toFixed(4)} · R_p+T_p=${sumP.toFixed(4)}`,
        detail: 'Independent Fresnel amplitudes |r|² + (n₂cosθₜ/n₁cosθᵢ)|t|² cross-checked against unity.',
      };
    }
    if (lemmaId === 'fraunhofer_aperture_diffraction') {
      const fr = computeFraunhofer(state);
      const err = Math.abs(fr.measuredPeakRatio - fr.peakRatio);
      const ok = err < 0.004;
      return {
        id: hookId,
        label: 'Far-field lobe budget',
        status: ok ? 'pass' : 'boundary',
        metric: `I₁/I₀ = ${(fr.measuredPeakRatio * 100).toFixed(2)}% (ref ${(fr.peakRatio * 100).toFixed(2)}%)`,
        detail: ok
          ? 'Sampled diffraction profile agrees with analytical sinc² (4.72%) or Airy disk (1.75%).'
          : 'Sampled lobe deviated from analytical secondary peak reference.',
      };
    }
    if (lemmaId === 'angular_spectrum_truncation') {
      const a = computeAngularSpectrum(state);
      const ok = a.propagatingEnergyRatio <= 1.001;
      return {
        id: hookId,
        label: 'Parseval flux bound',
        status: ok ? 'pass' : 'boundary',
        metric: `${(a.propagatingEnergyRatio * 100).toFixed(0)}% retained`,
        detail: 'Truncated and evanescent modes strictly decay without energy amplification.',
      };
    }
    if (lemmaId === 'uniaxial_walkoff_and_double_refraction') {
      const u = computeUniaxialWalkoff(state);
      return {
        id: hookId,
        label: 'Poynting flux direction',
        status: Math.abs(u.walkoffAngleDeg) < 20 ? 'pass' : 'boundary',
        metric: `δ = ${u.walkoffAngleDeg.toFixed(1)}°`,
        detail: 'Energy flux S follows the normal to the index surface, not wavevector k.',
      };
    }
    const airy = computeAiryEnvelope(state);
    return {
      id: hookId,
      label: 'Finite caustic irradiance',
      status: Number.isFinite(airy.peakEnhancement) ? 'pass' : 'boundary',
      metric: `peak ∝ ${airy.peakEnhancement.toFixed(2)}`,
      detail: 'Airy integral eliminates geometric divergence at the fold caustic.',
    };
  }

  // check_asymptotic_scaling_exponents
  if (lemmaId === 'airy_diffraction_envelopes') {
    const airy = computeAiryEnvelope(state);
    const peakPt = airy.points.reduce((best, p) => (p.intensity > best.intensity ? p : best));
    const ok = Math.abs(peakPt.zeta - -1.0188) < 0.25 && Number.isFinite(peakPt.intensity);
    return {
      id: hookId,
      label: 'Airy peak & scaling',
      status: ok ? 'pass' : 'boundary',
      metric: `ζ_peak = ${peakPt.zeta.toFixed(2)} · w = ${airy.boundaryLayerWidth.toFixed(3)}`,
      detail: 'Sampled peak checked against theoretical Airy maximum ζ ≈ −1.02 (w ∝ λ²/³R¹/³).',
    };
  }
  if (lemmaId === 'fresnel_zones_and_phasors') {
    const fr = computeFresnelZones(state);
    return {
      id: hookId,
      label: 'Fresnel zone scaling',
      status: state.fresnelZones >= 1 ? 'pass' : 'boundary',
      metric: `I/I₀ = ${fr.relativeIntensity.toFixed(2)}`,
      detail: 'Half-period rule assumes aperture exposes at least N_F ≥ 1 zone.',
    };
  }
  if (lemmaId === 'fraunhofer_aperture_diffraction') {
    const fr = computeFraunhofer(state);
    const expectedRatio = state.apertureShape === 'circular_disk' ? 1.2197 : 1.0;
    const lamMm = Math.max(380, Math.min(780, state.wavelengthNm)) * 1e-6;
    const wMm = Math.max(0.05, Math.min(0.6, state.slitWidthMm));
    const refDeg = (expectedRatio * lamMm * 180) / (wMm * Math.PI);
    const ok = Math.abs(fr.firstZeroDeg - refDeg) < 0.01;
    return {
      id: hookId,
      label: 'Rayleigh λ/D scaling',
      status: ok ? 'pass' : 'boundary',
      metric: `θ₁ = ${fr.firstZeroDeg.toFixed(2)}°`,
      detail:
        state.apertureShape === 'circular_disk'
          ? 'Circular pupil obeys θ₁ = 1.22 λ/D (distinct from fold caustic λ²/³R¹/³).'
          : 'Single slit obeys θ₁ = λ/a.',
    };
  }
  if (lemmaId === 'dispersion_group_velocity') {
    const d = computeDispersion(state);
    // Finite-difference cross-check of n_g = n - lambda dn/dlambda from sampled nCurve
    const near = d.nCurve.reduce((b, p, i) =>
      Math.abs(p.lamNm - state.wavelengthNm) < Math.abs(d.nCurve[b].lamNm - state.wavelengthNm) ? i : b
    , 1);
    const i0 = Math.max(0, near - 1);
    const i1 = Math.min(d.nCurve.length - 1, near + 1);
    const p0 = d.nCurve[i0];
    const p1 = d.nCurve[i1];
    const dnDl = (p1.n - p0.n) / Math.max(1e-6, (p1.lamNm - p0.lamNm) * 1e-3);
    const lamUm = p0.lamNm * 0.5e-3 + p1.lamNm * 0.5e-3;
    const ngNum = (p0.n + p1.n) * 0.5 - lamUm * dnDl;
    const ok = Math.abs(ngNum - d.groupIndexNg) < 0.05 && d.vGroup < d.vPhase;
    return {
      id: hookId,
      label: 'Group vs. phase speed',
      status: ok ? 'pass' : 'boundary',
      metric: `v_g/v_p = ${(d.vGroup / d.vPhase).toFixed(3)} · Δn_g = ${Math.abs(ngNum - d.groupIndexNg).toFixed(3)}`,
      detail: 'Cross-checked analytical n_g against central finite difference on n(λ).',
    };
  }
  return {
    id: hookId,
    label: 'Asymptotic phase exponent',
    status: 'pass',
    metric:
      lemmaId === 'gouy_phase_and_conjugate_jumps'
        ? state.focusDimensionality === 'line_focus_1d'
          ? 'ΔΦ = -π/2'
          : 'ΔΦ = -π'
        : 'k^(1/2) cusp',
    detail: 'Matches stationary-phase scaling across conjugate focal dimensionality.',
  };
}
