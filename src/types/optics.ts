export type ChapterId =
  | 'ray_and_paraxial_basics'
  | 'variational_foundations'
  | 'huygens_and_diffraction_envelopes'
  | 'caustics_and_catastrophe_geometry'
  | 'aberration_surfaces_and_ray_bundles'
  | 'anisotropic_and_grin_media';

export type LemmaId =
  | 'snell_fresnel_reflection'
  | 'paraxial_abcd_matrices'
  | 'fermat_stationary_deformation'
  | 'malus_dupin_orthogonality'
  | 'eikonal_and_luneburg_trajectories'
  | 'gouy_phase_and_conjugate_jumps'
  | 'huygens_envelope_construction'
  | 'fresnel_zones_and_phasors'
  | 'fraunhofer_aperture_diffraction'
  | 'airy_diffraction_envelopes'
  | 'angular_spectrum_truncation'
  | 'caustic_fold_singularity'
  | 'caustic_cusp_singularity'
  | 'evolute_caustic_duality'
  | 'rainbow_descartes_and_order_caustics'
  | 'seidel_wavefront_surfaces'
  | 'astigmatism_and_coma_bundles'
  | 'spherical_aberration_caustic_horn'
  | 'uniaxial_walkoff_and_double_refraction'
  | 'dispersion_group_velocity';

export type PageView = 'overview' | LemmaId;

export type MirrorProfile = 'circular_arc' | 'parabolic_tilt' | 'sinusoidal_ripple';
export type ObstructionMode = 'open' | 'opaque_disk' | 'zone_plate' | 'half_plane';
export type GrinProfileFamily =
  | 'maxwell_fisheye'
  | 'luneburg_lens'
  | 'parabolic_grin'
  | 'power_law_cladding';
export type FocusDimensionality = 'line_focus_1d' | 'point_focus_2d' | 'astigmatic_split';
export type VerificationHookId =
  | 'check_snell_and_eikonal_continuity'
  | 'check_jacobian_sign_vs_branch_count'
  | 'check_energy_flux_conservation'
  | 'check_asymptotic_scaling_exponents';

export type BoundaryProbeId =
  | 'paraxial'
  | 'caustic'
  | 'grazing'
  | 'zero_curvature'
  | 'infinite_conjugate';

export interface OverlayVisibility {
  rays: boolean;
  wavefronts: boolean;
  caustic: boolean;
  referenceSphere: boolean;
  normals: boolean;
  multiplicityHeatmap: boolean;
}

/**
 * Single unified optical state (schema v1.2.0) shared across all 6 chapters
 * and 20 concept pages. Switching pages updates active overlays and diagnostic
 * views without resetting the underlying optical geometry parameters.
 */
export interface OpticalState {
  // Primary launch coordinate probe u in [-1, 1]
  probeU: number;
  // Shared boundary geometry Gamma
  interfaceCurvatureKappa: number; // [-1.2, 1.2]
  mirrorProfile: MirrorProfile;
  curvatureModulation: number; // [0, 0.45]
  // Medium and beam geometry
  indexRatio: number; // n2 / n1 in [0.55, 2.2]
  indexGradientAlpha: number; // GRIN parameter alpha in [-0.45, 0.85]
  incidenceAngleDeg: number; // [-85, 85]
  apertureRadius: number; // normalized D/2 in [0.25, 1.0]
  sourceDistance: number; // [0.8, 12.0]
  receiverZ: number; // [-0.8, 2.4]
  // Wave & dispersion parameters
  wavelengthNm: number; // [380, 780]
  wavenumberScale: number; // [1.0, 12.0]
  dispersionSlope: number; // dn/dlambda in [-0.25, 0.0]
  // Fermat trial path deformation
  pathPerturbation: number; // [-1, 1]
  // Paraxial ABCD parameters
  focalLengthF: number; // [0.4, 2.5]
  cavitySpacingL: number; // [0.5, 4.0]
  // GRIN & Gouy parameters
  grinProfileFamily: GrinProfileFamily;
  launchImpactParameter: number; // [0.0, 0.95]
  focusDimensionality: FocusDimensionality;
  // Huygens, Fresnel, Fraunhofer & Angular Spectrum parameters
  propagationDt: number; // [0.15, 1.45]
  waveletCount: number; // [5, 25]
  obliquityWeighted: boolean;
  fresnelZones: number; // [0.5, 12.0]
  obstructionMode: ObstructionMode;
  slitWidthMm: number; // [0.05, 0.6]
  apertureShape: 'single_slit' | 'circular_disk';
  foldCurvatureR: number; // [0.4, 3.0]
  cutoffFrequencyRatio: number; // k_cut / k in [0.2, 2.0]
  propagationDistanceZ: number; // [0.1, 4.0]
  // Catastrophe unfolding (A_3 cusp) & rainbow orders
  cuspA: number; // [-1.8, 1.2]
  cuspB: number; // [-1.2, 1.2]
  rainbowOrderP: number; // [1, 5]
  dropletIndexN: number; // [1.15, 1.95]
  // Seidel aberration coefficients (in waves lambda)
  w040Spherical: number; // [-2.0, 3.0]
  w131Coma: number; // [-2.5, 2.5]
  w222Astigmatism: number; // [-2.5, 2.5]
  w20Defocus: number; // [-2.5, 2.5]
  fieldAngleH: number; // [0.0, 1.0]
  stopPositionZ: number; // [-1.0, 1.0]
  // Anisotropic uniaxial crystal & dispersion parameters
  opticAxisAngleDeg: number; // [0, 90]
  birefringenceDeltaN: number; // n_e - n_o in [-0.35, 0.35]
  prismApexDeg: number; // [20, 75]
  // Synchronized visual overlays
  overlays: OverlayVisibility;
}

export interface ControlSpec {
  key: keyof Omit<OpticalState, 'overlays'>;
  labelLatex: string;
  labelText: string;
  type: 'slider' | 'toggle' | 'select';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: {value: string; label: string}[];
}

export interface RegimeNote {
  id: BoundaryProbeId;
  title: string;
  summary: string;
  formulaLatex: string;
  probePatch: Partial<Omit<OpticalState, 'overlays'>>;
}

export interface DerivationStep {
  label: string;
  explanation: string;
  formulaLatex?: string;
}

export interface OlympiadProblem {
  id: string;
  title: string;
  difficulty: 'Foundational' | 'National' | 'IPhO';
  sourceNote: string;
  statement: string;
  hint: string;
  solutionSteps: string[];
  finalAnswerLatex: string;
}

export interface LemmaContent {
  id: LemmaId;
  chapterId: ChapterId;
  index: number; // 1..20 editorial index
  shortTab: string;
  title: string;
  subtitle: string;
  statementLatex: string;
  statementProse: string;
  defaultOverlays: OverlayVisibility;
  diagnosticTitle: string;
  diagnosticFormulaLatex: string;
  controls: ControlSpec[];
  invariants: {title: string; detail: string; formulaLatex: string}[];
  derivationSteps: DerivationStep[];
  regimes: RegimeNote[];
  useCases: string[];
  pitfalls: string[];
  verificationChecks: VerificationHookId[];
  hasDraggableHandle?: boolean;
  canvasHint: string;
}

export interface ChapterContent {
  id: ChapterId;
  navLabel: string;
  title: string;
  overviewGoal: string;
  keyRelationLatex: string;
  lemmas: LemmaId[];
}

export interface PointerReadout {
  u: number;
  x: number;
  y: number;
  opl: number;
  phaseRad: number;
  jacobian: number | null;
  branchCount: number | null;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface VerificationResult {
  id: VerificationHookId;
  label: string;
  status: 'pass' | 'boundary';
  metric: string;
  detail: string;
}
