import type {ChapterContent, LemmaContent, LemmaId} from '../types/optics';
import {NEW_LEMMAS} from './curriculumExtensions';
import {FOUNDATION_LEMMAS} from './curriculumFoundations';

export const CHAPTERS: ChapterContent[] = [
  {
    id: 'ray_and_paraxial_basics',
    navLabel: 'Ray Basics',
    title: 'Ray Optics, Fresnel Reflection & Paraxial Systems',
    overviewGoal:
      'Establish how light bends and splits at planar boundaries, then linearize refraction into 2×2 ABCD matrices for lenses and resonators.',
    keyRelationLatex: 'n_1\\sin\\theta_i = n_2\\sin\\theta_t, \\quad AD - BC = n_1/n_2',
    lemmas: [
      'snell_fresnel_reflection',
      'paraxial_abcd_matrices',
    ],
  },
  {
    id: 'variational_foundations',
    navLabel: 'Variational',
    title: 'Variational Foundations and Wavefront Geometry',
    overviewGoal:
      'Generalize rays from Snell’s law to Fermat stationary paths, normal wavefront congruences, GRIN ducts, and focal Gouy phase jumps.',
    keyRelationLatex: '\\delta\\!\\int n\\,\\mathrm{d}s = 0, \\quad \\nabla S = n\\hat{\\mathbf{t}}',
    lemmas: [
      'fermat_stationary_deformation',
      'malus_dupin_orthogonality',
      'eikonal_and_luneburg_trajectories',
      'gouy_phase_and_conjugate_jumps',
    ],
  },
  {
    id: 'huygens_and_diffraction_envelopes',
    navLabel: 'Huygens',
    title: 'Huygens Envelopes and Diffraction Limits',
    overviewGoal:
      'Transition from geometric rays to interfering waves via Huygens wavelets, Fresnel half-period zones, Fraunhofer apertures, Airy caustics, and angular spectra.',
    keyRelationLatex: 'E(x,z) = \\int \\tilde{E}(k_x) e^{i(k_x x + k_z z)}\\,\\mathrm{d}k_x',
    lemmas: [
      'huygens_envelope_construction',
      'fresnel_zones_and_phasors',
      'fraunhofer_aperture_diffraction',
      'airy_diffraction_envelopes',
      'angular_spectrum_truncation',
    ],
  },
  {
    id: 'caustics_and_catastrophe_geometry',
    navLabel: 'Caustics',
    title: 'Caustics and Catastrophe Singularities',
    overviewGoal:
      'Analyze bright envelopes where ray maps turn singular: fold (A₂) Jacobians, cusp (A₃) unfolding, reflector evolutes, and Descartes rainbow orders.',
    keyRelationLatex: 'J(u,s) = \\det\\frac{\\partial(x,y)}{\\partial(u,s)} = 0',
    lemmas: [
      'caustic_fold_singularity',
      'caustic_cusp_singularity',
      'evolute_caustic_duality',
      'rainbow_descartes_and_order_caustics',
    ],
  },
  {
    id: 'aberration_surfaces_and_ray_bundles',
    navLabel: 'Aberrations',
    title: 'Aberration Surfaces and Ray Bundles',
    overviewGoal:
      'Connect exit-pupil phase errors W(ρ,θ) directly to transverse spot diagrams, astigmatic focal lines, the 60° coma wedge, and spherical caustic horns.',
    keyRelationLatex: '\\delta\\mathbf{r} = \\tfrac{R}{n}\\nabla_p W(\\rho,\\theta)',
    lemmas: [
      'seidel_wavefront_surfaces',
      'astigmatism_and_coma_bundles',
      'spherical_aberration_caustic_horn',
    ],
  },
  {
    id: 'anisotropic_and_grin_media',
    navLabel: 'Anisotropic',
    title: 'Anisotropic Crystals & Chromatic Dispersion',
    overviewGoal:
      'Lift isotropy and single-frequency assumptions to track birefringent walk-off in uniaxial crystals, Cauchy dispersion, group velocity, and prism spectra.',
    keyRelationLatex: 'n_g = n - \\lambda\\,\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda}, \\quad \\mathbf{S} \\perp \\text{index surface}',
    lemmas: [
      'uniaxial_walkoff_and_double_refraction',
      'dispersion_group_velocity',
    ],
  },
];

const BASE_LEMMAS: Record<
  | 'fermat_stationary_deformation'
  | 'malus_dupin_orthogonality'
  | 'huygens_envelope_construction'
  | 'fresnel_zones_and_phasors'
  | 'airy_diffraction_envelopes'
  | 'caustic_fold_singularity'
  | 'caustic_cusp_singularity'
  | 'evolute_caustic_duality'
  | 'seidel_wavefront_surfaces'
  | 'astigmatism_and_coma_bundles',
  LemmaContent
> = {
  fermat_stationary_deformation: {
    id: 'fermat_stationary_deformation',
    chapterId: 'variational_foundations',
    index: 3,
    shortTab: 'Fermat Paths',
    title: 'Fermat Stationary-Path Deformation',
    subtitle: 'First variation, second-variation curvature, and focal conjugate points',
    statementLatex:
      'S[\\gamma] = \\int_{\\gamma} n(\\mathbf{r})\\,\\mathrm{d}s, \\qquad \\delta S[\\gamma] = 0',
    statementProse:
      'Physical rays extremize the optical path length (OPL) between fixed endpoints or from an initial wavefront $\\Sigma_0$ to a detector. For any small transverse deformation $\\delta\\gamma$, the first-order change $\\delta S$ vanishes. The sign of the second variation $\\delta^2 S$ tells you whether the ray is a minimum, a degenerate focal conjugate, or a saddle point.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: [
      'check_snell_and_eikonal_continuity',
      'check_jacobian_sign_vs_branch_count',
    ],
    diagnosticTitle: 'Optical Path Profile',
    diagnosticFormulaLatex: '\\Delta S(u) = S(u) - S_0',
    canvasHint: 'Drag horizontally/vertically on the plot to deform the trial ray path.',
    hasDraggableHandle: true,
    controls: [
      {
        key: 'pathPerturbation',
        labelLatex: '\\delta\\gamma',
        labelText: 'Path perturbation',
        type: 'slider',
        min: -1,
        max: 1,
        step: 0.02,
      },
      {
        key: 'receiverZ',
        labelLatex: 'z_{\\text{obs}}',
        labelText: 'Receiver position',
        type: 'slider',
        min: -0.5,
        max: 2.1,
        step: 0.02,
      },
      {
        key: 'indexGradientAlpha',
        labelLatex: '\\alpha',
        labelText: 'Index gradient',
        type: 'slider',
        min: -0.45,
        max: 0.85,
        step: 0.02,
      },
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa',
        labelText: 'Boundary curvature',
        type: 'slider',
        min: -1.2,
        max: 1.2,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Stationarity of geometric rays',
        detail: 'First-order path changes produce zero first-order phase shift.',
        formulaLatex: '\\delta S = 0 \\implies \\frac{\\mathrm{d}}{\\mathrm{d}s}(n\\hat{\\mathbf{t}}) = \\nabla n',
      },
      {
        title: 'Morse index counts conjugates',
        detail:
          'Each focal conjugate crossed along a ray turns one positive curvature direction of $S[\\gamma]$ negative, adding $\\pi/2$ phase advance (Gouy-like shift).',
        formulaLatex: '\\text{index}(\\delta^2 S) = \\#\\{\\text{conjugate points crossed}\\}',
      },
      {
        title: 'Stationary phase coalescence',
        detail: 'At a caustic, adjacent stationary paths merge so both first and second derivatives vanish.',
        formulaLatex: '\\frac{\\partial S}{\\partial u} = 0, \\quad \\frac{\\partial^2 S}{\\partial u^2} = 0',
      },
    ],
    derivationSteps: [
      {
        label: 'Why rays need not be shortest paths',
        explanation:
          'Textbooks often say light takes the path of least time. In reality, Fermat only requires a stationary path. Inside an elliptical cavity or past the focal point of a concave mirror, a slight bend can make the optical path shorter, meaning the true ray is a local maximum or saddle point rather than a minimum.',
        formulaLatex: 'S(u) \\approx S_0 + \\tfrac{1}{2} S\'\'(0)\\,u^2 + \\tfrac{1}{24} S^{(4)}(0)\\,u^4',
      },
      {
        label: 'Crossing the conjugate plane',
        explanation:
          'When you slide $z_{\\text{obs}}$ forward past the conjugate focus $z_c$, the parabola $\\Delta S(u)$ flattens at $z_{\\text{obs}} = z_c$ and then inverts. Every nearby path with the same endpoint now has shorter OPL than the axial ray, flipping $\\delta^2 S$ from positive to negative.',
      },
      {
        label: 'Connection to wave interference',
        explanation:
          'In Kirchhoff-Feynman diffraction, each trial path contributes $\\exp(ikS[\\gamma])$. Away from stationarity, rapid phase oscillations cancel. Near $\\delta S = 0$, phases add constructively. When $\\delta^2 S = 0$ too, the quadratic stationary-phase integral diverges and cubic terms take over.',
        formulaLatex: '\\psi \\sim \\int e^{i k S(u)}\\,\\mathrm{d}u',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Paraxial minimum',
        summary: 'Receiver sits ahead of the focus; $\\delta^2 S > 0$ makes the axial ray a strict minimum.',
        formulaLatex: 'z_{\\text{obs}} < z_c,\\; \\delta^2 S > 0',
        probePatch: {receiverZ: 0.05, interfaceCurvatureKappa: 0.35, indexGradientAlpha: 0.2, pathPerturbation: 0.45},
      },
      {
        id: 'caustic',
        title: 'Conjugate caustic',
        summary: 'Receiver lands right on $z_c = \\pi/g$; $\\delta^2 S \\approx 0$ and neighboring paths arrive nearly in phase.',
        formulaLatex: 'z_{\\text{obs}} + 0.85 = z_c,\\; \\delta^2 S \\approx 0',
        probePatch: {receiverZ: 1.36, interfaceCurvatureKappa: 0.35, indexGradientAlpha: 0.2, pathPerturbation: 0.6},
      },
      {
        id: 'grazing',
        title: 'Post-conjugate saddle',
        summary: 'Beyond the conjugate focus, $\\delta^2 S < 0$ so curved trial paths have shorter integrated OPL.',
        formulaLatex: 'x_{\\text{target}} > z_c,\\; \\delta^2 S < 0',
        probePatch: {receiverZ: 1.95, interfaceCurvatureKappa: 0.55, indexGradientAlpha: 0.35, pathPerturbation: 0.55},
      },
    ],
    useCases: [
      'Deriving Snell\'s law and eikonal trajectories in graded-index (GRIN) media with fixed endpoints.',
      'Determining the $\\pi/2$ phase shift when a beam crosses a line focus (or $\\pi$ across a point focus).',
    ],
    pitfalls: [
      'Assuming Fermat\'s principle always minimizes travel time; concave reflectors routinely yield maxima or saddles.',
      'Forgetting endpoint transversality when rays terminate on a curved wavefront instead of a fixed point.',
    ],
  },

  malus_dupin_orthogonality: {
    id: 'malus_dupin_orthogonality',
    chapterId: 'variational_foundations',
    index: 4,
    shortTab: 'Malus-Dupin',
    title: 'Malus-Dupin Wavefront Orthogonality',
    subtitle: 'Normal congruences remain orthogonal to equiphase sheets after refraction',
    statementLatex:
      '\\nabla S(\\mathbf{r}) = n(\\mathbf{r})\\,\\hat{\\mathbf{t}}, \\qquad \\Delta S(\\Sigma_0 \\to \\Sigma_1) = \\text{const}',
    statementProse:
      'If a bundle of rays leaves a single wavefront $\\Sigma_0$ perpendicularly (a normal congruence), then after any finite number of reflections or refractions at smooth interfaces in isotropic media, the rays remain strictly perpendicular to a new family of equiphase surfaces $\\Sigma(S)$.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: false,
      referenceSphere: false,
      normals: true,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Optical Path Difference Across Aperture',
    diagnosticFormulaLatex: 'S_{\\text{hit}}(u) = n_1 L_1(u)',
    canvasHint: 'Hover over any ray to inspect local optical path S and phase Φ = kS.',
    controls: [
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa',
        labelText: 'Interface curvature',
        type: 'slider',
        min: -1.2,
        max: 1.2,
        step: 0.02,
      },
      {
        key: 'indexRatio',
        labelLatex: 'n_2 / n_1',
        labelText: 'Index ratio',
        type: 'slider',
        min: 0.55,
        max: 2.2,
        step: 0.02,
      },
      {
        key: 'incidenceAngleDeg',
        labelLatex: '\\theta_i',
        labelText: 'Incidence angle',
        type: 'slider',
        min: -60,
        max: 60,
        step: 1,
        unit: '°',
      },
      {
        key: 'apertureRadius',
        labelLatex: 'D / 2',
        labelText: 'Aperture radius',
        type: 'slider',
        min: 0.25,
        max: 1.0,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Tangential wavevector continuity',
        detail: 'Along any smooth interface $\\Gamma$, the tangential component of $n\\hat{\\mathbf{t}}$ is unchanged.',
        formulaLatex: 'n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2',
      },
      {
        title: 'Constant OPL between wavefronts',
        detail: 'Every ray connecting $\\Sigma_0$ to a later wavefront $\\Sigma_1$ accumulates the exact same optical path length.',
        formulaLatex: '\\int_{\\gamma_1} n\\,\\mathrm{d}s = \\int_{\\gamma_2} n\\,\\mathrm{d}s',
      },
    ],
    derivationSteps: [
      {
        label: 'Why orthogonality survives bending',
        explanation:
          'Because $\\nabla S = n\\hat{\\mathbf{t}}$ holds everywhere inside each homogeneous medium, the circulation $\\oint n\\hat{\\mathbf{t}} \\cdot \\mathrm{d}\\mathbf{r}$ vanishes around any closed loop. Across an interface, Snell\'s law enforces continuity of the tangential component of $\\nabla S$, so the loop integral remains zero on the transmitted side.',
        formulaLatex: '\\nabla \\times (n\\hat{\\mathbf{t}}) = 0',
      },
      {
        label: 'Total internal reflection breaks transmission',
        explanation:
          'When $n_2 < n_1$ and $\\sin\\theta_i > n_2/n_1$, no real refracted angle exists. The transmitted wave becomes evanescent and the physical ray reflects internally (highlighted in amber), forming a separate reflected congruence.',
      },
      {
        label: 'Self-intersecting sheets',
        explanation:
          'Curving the boundary strongly can cause transmitted normals to cross, creating a cusped wavefront. Orthogonality still holds on each individual smooth sheet, even where two sheets overlap in space.',
      },
    ],
    regimes: [
      {
        id: 'zero_curvature',
        title: 'Flat interface',
        summary: 'Zero curvature preserves planar wavefronts tilted by Snell\'s law.',
        formulaLatex: '\\kappa = 0',
        probePatch: {interfaceCurvatureKappa: 0, incidenceAngleDeg: 18, indexRatio: 1.5},
      },
      {
        id: 'caustic',
        title: 'Strong convergence',
        summary: 'High curvature folds equiphase sheets past a caustic overlap.',
        formulaLatex: '\\kappa = 1.15',
        probePatch: {interfaceCurvatureKappa: 1.15, incidenceAngleDeg: 0, indexRatio: 1.75},
      },
      {
        id: 'grazing',
        title: 'Grazing & TIR',
        summary: 'High angle with $n_2 < n_1$ crosses the critical angle into total internal reflection.',
        formulaLatex: '\\sin\\theta_i \\ge n_2/n_1',
        probePatch: {incidenceAngleDeg: 48, indexRatio: 0.68, interfaceCurvatureKappa: 0.45},
      },
    ],
    useCases: [
      'Constructing exact aplanatic or stigmatic lenses (Cartesian ovals) directly from constant-OPL equations.',
      'Testing whether a proposed family of rays can originate from a single coherent wavefront.',
    ],
    pitfalls: [
      'Assuming Malus-Dupin applies to extraordinary rays in anisotropic crystals where ray velocity and wave normal differ.',
      'Treating skew rays from an extended source as a single normal congruence.',
    ],
  },

  huygens_envelope_construction: {
    id: 'huygens_envelope_construction',
    chapterId: 'huygens_and_diffraction_envelopes',
    index: 7,
    shortTab: 'Huygens Envelopes',
    title: 'Huygens Secondary-Wavelet Envelopes',
    subtitle: 'Advancing wavefronts as the tangent envelope of spherical wavelets',
    statementLatex:
      'F(\\mathbf{r}, t; u) = \\|\\mathbf{r} - \\mathbf{r}_0(u)\\| - c\\,\\Delta t = 0, \\qquad \\frac{\\partial F}{\\partial u} = 0',
    statementProse:
      'Every point on a wavefront $\\Sigma_0(u)$ acts as the center of a secondary spherical wavelet expanding at the local speed $c/n$. After time $\\Delta t$, the new wavefront is the common tangent envelope solving $F = 0$ and $\\partial F/\\partial u = 0$.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: true,
      referenceSphere: false,
      normals: true,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Wavelet Overlap & Envelope Fold',
    diagnosticFormulaLatex: 'x_{\\text{env}}(u) = x_0(u) + c\\Delta t\\,\\hat{n}_x(u)',
    canvasHint: 'Increase propagation step Δt past the curvature radius to watch the envelope fold.',
    controls: [
      {
        key: 'propagationDt',
        labelLatex: 'c\\,\\Delta t',
        labelText: 'Propagation step',
        type: 'slider',
        min: 0.15,
        max: 1.45,
        step: 0.02,
      },
      {
        key: 'waveletCount',
        labelLatex: 'N',
        labelText: 'Wavelet count',
        type: 'slider',
        min: 5,
        max: 25,
        step: 1,
      },
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa',
        labelText: 'Seed curvature',
        type: 'slider',
        min: -1.2,
        max: 1.2,
        step: 0.02,
      },
      {
        key: 'obliquityWeighted',
        labelLatex: 'K(\\theta)',
        labelText: 'Obliquity factor',
        type: 'toggle',
      },
    ],
    invariants: [
      {
        title: 'Envelope tangency conditions',
        detail: 'Both the radius equation and its derivative along the seed wavefront vanish simultaneously.',
        formulaLatex: 'F = 0 \\;\\text{and}\\; \\partial_u F = 0',
      },
      {
        title: 'Phase advance matches eikonal',
        detail: 'Along the forward envelope, every wavelet contributes an identical phase increment $k c \\Delta t$.',
        formulaLatex: '\\Delta \\Phi = k c\\,\\Delta t \\pmod{2\\pi}',
      },
    ],
    derivationSteps: [
      {
        label: 'Why the backward envelope is suppressed',
        explanation:
          'Purely geometric circles touch both a forward and a backward envelope. Toggle the obliquity factor $K(\\theta) = \\frac{1}{2}(1 + \\cos\\theta)$ to see how Kirchhoff-Fresnel theory smoothly dims backward emission ($\\theta = \\pi \\implies K = 0$) while preserving the forward crest.',
        formulaLatex: 'K(\\theta) = \\tfrac{1}{2}(1 + \\cos\\theta)',
      },
      {
        label: 'Folding across a focus',
        explanation:
          'For a concave seed wavefront ($\\kappa > 0$), when $c\\Delta t$ exceeds the local radius of curvature $R$, neighboring wavelets cross over. The envelope develops a bow-tie cusp where amplitude concentrates sharply.',
      },
    ],
    regimes: [
      {
        id: 'zero_curvature',
        title: 'Planar wavefront',
        summary: 'Zero curvature yields parallel tangent envelopes spaced by $c\\Delta t$.',
        formulaLatex: '\\kappa = 0',
        probePatch: {interfaceCurvatureKappa: 0, propagationDt: 0.65, waveletCount: 13},
      },
      {
        id: 'caustic',
        title: 'Envelope self-crossing',
        summary: 'Concave seed with large $c\\Delta t$ pushes the envelope past its center of curvature.',
        formulaLatex: 'c\\Delta t > R',
        probePatch: {interfaceCurvatureKappa: 1.15, propagationDt: 1.38, waveletCount: 17},
      },
      {
        id: 'paraxial',
        title: 'Fresnel limit',
        summary: 'Small step with high wavelet density smooths into a clean parabolic sheet.',
        formulaLatex: 'c\\Delta t \\ll R',
        probePatch: {interfaceCurvatureKappa: 0.35, propagationDt: 0.38, waveletCount: 21},
      },
    ],
    useCases: [
      'Constructing extraordinary-ray wavefronts in uniaxial crystals using ellipsoidal wavelets.',
      'Visualizing shadow boundaries and cylindrical edge-diffracted waves around sharp screens.',
    ],
    pitfalls: [
      'Thinking geometric tangency alone explains zero back-propagation without the obliquity factor.',
      'Confusing the geometric envelope with the exact Helmholtz solution inside narrow apertures.',
    ],
  },

  fresnel_zones_and_phasors: {
    id: 'fresnel_zones_and_phasors',
    chapterId: 'huygens_and_diffraction_envelopes',
    index: 8,
    shortTab: 'Fresnel & Cornu',
    title: 'Fresnel Half-Period Zones & Phasor Spirals',
    subtitle: 'Circular zone interference (4, 0, 4, 0), Arago-Poisson spot, zone plates, and 1D Cornu edge',
    statementLatex:
      'E_{\\text{circ}}(0, N) = 1 - e^{(i\\pi - \\alpha)N}, \\qquad C(w) + iS(w) = \\int_0^w e^{i\\frac{\\pi}{2}t^2}\\,\\mathrm{d}t',
    statementProse:
      'For **circular apertures, disks, and zone plates**, annular half-period rings add in alternating phase along a circular phasor spiral converging to $E_0 = 1$, giving on-axis intensities $I/I_0 \\approx 4, 0, 4, 0$ for $N = 1, 2, 3, 4$ open zones. The **Cornu spiral** $(C(w), S(w))$ applies specifically to **1D straight edges and slits**, where the half-plane mode gives $I/I_0 = 0.25$ at the shadow edge.',
    defaultOverlays: {
      rays: false,
      wavefronts: true,
      caustic: false,
      referenceSphere: true,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_asymptotic_scaling_exponents'],
    diagnosticTitle: 'Zone Phasor / Cornu Spiral',
    diagnosticFormulaLatex: 'E_{\\text{circ}}(N) \\;\\text{vs.}\\; C(w) + iS(w)',
    canvasHint: 'Switch obstruction modes to compare circular zone phasors against the 1D Cornu straight edge.',
    controls: [
      {
        key: 'fresnelZones',
        labelLatex: 'N_F',
        labelText: 'Fresnel zones',
        type: 'slider',
        min: 0.5,
        max: 12,
        step: 0.1,
      },
      {
        key: 'obstructionMode',
        labelLatex: '\\text{mask}',
        labelText: 'Obstruction mode',
        type: 'select',
        options: [
          {value: 'open', label: 'Open aperture'},
          {value: 'opaque_disk', label: 'Opaque disk (Arago spot)'},
          {value: 'zone_plate', label: 'Fresnel zone plate'},
          {value: 'half_plane', label: 'Half-plane straight edge'},
        ],
      },
      {
        key: 'wavelengthNm',
        labelLatex: '\\lambda',
        labelText: 'Wavelength',
        type: 'slider',
        min: 380,
        max: 780,
        step: 5,
        unit: 'nm',
      },
    ],
    invariants: [
      {
        title: 'Nearly equal zone areas',
        detail: 'In the paraxial regime every half-period zone shares the same area regardless of ring index $m$.',
        formulaLatex: 'A_m \\approx \\frac{\\pi \\lambda r_0 d}{r_0 + d}',
      },
      {
        title: 'Free-field sum equals half the first zone',
        detail: 'Because amplitudes taper slowly with obliquity, the alternating series converges to $\\frac{1}{2} E_1$.',
        formulaLatex: 'E_{\\text{open}} = E_1 - E_2 + E_3 - \\cdots \\approx \\tfrac{1}{2} E_1',
      },
    ],
    derivationSteps: [
      {
        label: 'Why an opaque disk still shows a bright center',
        explanation:
          'When a circular disk blocks the first $k$ zones, the remaining series starts at zone $k+1$ and converges to $\\frac{1}{2} E_{k+1}$. For smooth obliquity taper, $E_{k+1} \\approx E_1$, so the intensity on axis equals the unobstructed value—the famous Arago-Poisson spot.',
      },
      {
        label: 'Turning cancellation into gain with a zone plate',
        explanation:
          'Blocking every even zone leaves only in-phase odd contributions $E_1 + E_3 + E_5 + \\cdots$. Instead of hovering around $\\frac{1}{2} E_1$, the phasors stack vertically so intensity grows quadratically with the number of open zones.',
        formulaLatex: 'I_{\\text{zone plate}} \\propto \\left(\\sum_{\\text{odd}} |E_m|\\right)^2',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Single open zone',
        summary: 'Exposing just $N_F = 1$ gives peak on-axis constructive amplitude ($4\\times$ free intensity).',
        formulaLatex: 'N_F = 1 \\implies I \\approx 4 I_0',
        probePatch: {fresnelZones: 1.0, obstructionMode: 'open'},
      },
      {
        id: 'caustic',
        title: 'Arago-Poisson spot',
        summary: 'Central opaque disk removes inner zones yet leaves a bright on-axis phasor.',
        formulaLatex: 'I_{\\text{axis}} \\approx I_0',
        probePatch: {fresnelZones: 5.0, obstructionMode: 'opaque_disk'},
      },
      {
        id: 'grazing',
        title: 'Zone plate amplification',
        summary: 'Blocking even zones aligns every remaining phasor in phase.',
        formulaLatex: 'I \\propto N_{\\text{odd}}^2',
        probePatch: {fresnelZones: 8.0, obstructionMode: 'zone_plate'},
      },
    ],
    useCases: [
      'Computing intensities behind circular disks, slits, and straight-edge shadows in IPhO optics.',
      'Designing focal lengths and phase-reversal steps of Fresnel zone plates.',
    ],
    pitfalls: [
      'Applying the $\\frac{1}{2} E_1$ rule when the aperture is smaller than a single Fresnel zone.',
      'Forgetting the $\\pi/2$ phase offset between the resultant phasor and the initial zone tangent.',
    ],
  },

  airy_diffraction_envelopes: {
    id: 'airy_diffraction_envelopes',
    chapterId: 'huygens_and_diffraction_envelopes',
    index: 10,
    shortTab: 'Airy Scaling',
    title: 'Airy Diffraction Envelopes at a Fold',
    subtitle: 'Why caustic brightness stays finite and scales with k^(2/3)',
    statementLatex:
      '\\psi(\\zeta) \\propto k^{1/6}\\,\\mathrm{Ai}(\\zeta), \\qquad \\zeta = \\left(\\frac{2k^2}{R}\\right)^{1/3} x_{\\perp}',
    statementProse:
      'Geometric optics predicts infinite ray density right at a fold caustic. Full-wave diffraction replaces that singularity with the smooth Airy function $\\mathrm{Ai}(\\zeta)$: oscillatory two-beam fringes on the illuminated side ($\\zeta < 0$) and exponential decay into the dark shadow ($\\zeta > 0$).',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_asymptotic_scaling_exponents', 'check_energy_flux_conservation'],
    diagnosticTitle: 'Airy Intensity vs. Ray Density',
    diagnosticFormulaLatex: '|\\mathrm{Ai}(\\zeta)|^2 \\;\\text{vs.}\\; |x_{\\perp}|^{-1/2}',
    canvasHint: 'Compare the solid cerulean Airy curve against the dashed divergent geometric estimate.',
    controls: [
      {
        key: 'wavelengthNm',
        labelLatex: '\\lambda',
        labelText: 'Wavelength',
        type: 'slider',
        min: 380,
        max: 780,
        step: 5,
        unit: 'nm',
      },
      {
        key: 'foldCurvatureR',
        labelLatex: 'R',
        labelText: 'Caustic radius',
        type: 'slider',
        min: 0.4,
        max: 3.0,
        step: 0.05,
      },
    ],
    invariants: [
      {
        title: 'Boundary-layer fringe width',
        detail: 'Fringe spacing near a fold does not obey $\\lambda f / D$; it obeys the two-thirds power law.',
        formulaLatex: 'w_{\\text{fold}} \\sim \\lambda^{2/3} R^{1/3}',
      },
      {
        title: 'Peak intensity enhancement',
        detail: 'The maximum intensity sits slightly inside the bright side ($\\zeta \\approx -1.02$) and grows as $k^{1/3}$.',
        formulaLatex: 'I_{\\text{peak}} \\propto k^{1/3} \\quad (\\text{cusp: } k^{1/2})',
      },
    ],
    derivationSteps: [
      {
        label: 'From cubic phase to the Airy integral',
        explanation:
          'At a fold caustic the quadratic phase term vanishes, so the lowest surviving curvature is cubic: $\\Phi(t) = t^3/3 + \\zeta t$. Evaluating the stationary-phase integral yields the canonical Airy integral.',
        formulaLatex: '\\mathrm{Ai}(\\zeta) = \\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} e^{i(t^3/3 + \\zeta t)}\\,\\mathrm{d}t',
      },
      {
        label: 'Supernumerary bows in rainbows',
        explanation:
          'Just inside the Descartes rainbow angle, two rays with slightly different impact parameters interfere. Those extra pale arcs are literally the negative-$\\zeta$ oscillations of $\\mathrm{Ai}(\\zeta)$ visible across the sky.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Short-wave tight fold',
        summary: 'Blue light ($\\lambda = 400\\text{ nm}$) compresses the boundary layer and boosts peak height.',
        formulaLatex: '\\lambda = 400\\text{ nm},\\; R = 0.7',
        probePatch: {wavelengthNm: 400, foldCurvatureR: 0.7},
      },
      {
        id: 'caustic',
        title: 'Broad red supernumeraries',
        summary: 'Longer wavelength and gentler caustic curvature spread the Airy fringes wide.',
        formulaLatex: '\\lambda = 700\\text{ nm},\\; R = 2.4',
        probePatch: {wavelengthNm: 700, foldCurvatureR: 2.4},
      },
      {
        id: 'zero_curvature',
        title: 'Flat limit warning',
        summary: 'As $R \\to \\infty$ the fold flattens out and fringe scale diverges toward a wide beam.',
        formulaLatex: 'R \\to \\infty',
        probePatch: {wavelengthNm: 550, foldCurvatureR: 3.0},
      },
    ],
    useCases: [
      'Explaining supernumerary rainbow bands just inside the geometric Descartes angle.',
      'Estimating finite peak irradiance and fringe spacing near curved mirror caustics.',
    ],
    pitfalls: [
      'Treating geometric ray density ($\\propto |x|^{-1/2}$) as the actual optical intensity at the caustic.',
      'Using Fraunhofer slit scaling $\\lambda / D$ to estimate fold-caustic fringe width.',
    ],
  },

  caustic_fold_singularity: {
    id: 'caustic_fold_singularity',
    chapterId: 'caustics_and_catastrophe_geometry',
    index: 12,
    shortTab: 'Fold (A₂)',
    title: 'Fold Caustics and Jacobian Degeneracy',
    subtitle: 'Where the ray-map determinant vanishes and ray branches coalesce',
    statementLatex:
      'J(u, s) = \\det\\!\\left(\\frac{\\partial(x, y)}{\\partial(u, s)}\\right) = 0',
    statementProse:
      'A fold caustic ($A_2$ catastrophe) is the bright envelope formed where the Jacobian determinant of the ray mapping $(u, s) \\mapsto (x, y)$ passes through zero. Rays remain strictly tangent to this locus, and crossing it changes the number of real rays reaching a detector by $\\Delta N = \\pm 2$.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_jacobian_sign_vs_branch_count'],
    diagnosticTitle: 'Jacobian Determinant Along Aperture',
    diagnosticFormulaLatex: 'J(u, z_{\\text{obs}}) = \\det\\frac{\\partial(x,y)}{\\partial(u,s)}',
    canvasHint: 'Switch mirror profiles to see nephroid-like folds, tilted parabolas, and rippled multi-folds.',
    controls: [
      {
        key: 'mirrorProfile',
        labelLatex: '\\Gamma',
        labelText: 'Mirror profile',
        type: 'select',
        options: [
          {value: 'circular_arc', label: 'Circular arc'},
          {value: 'parabolic_tilt', label: 'Tilted parabola'},
          {value: 'sinusoidal_ripple', label: 'Sinusoidal ripple'},
        ],
      },
      {
        key: 'sourceDistance',
        labelLatex: 'z_s',
        labelText: 'Source distance',
        type: 'slider',
        min: 0.8,
        max: 12.0,
        step: 0.2,
      },
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa',
        labelText: 'Mirror curvature',
        type: 'slider',
        min: -1.2,
        max: 1.2,
        step: 0.02,
      },
      {
        key: 'receiverZ',
        labelLatex: 's_{\\text{slice}}',
        labelText: 'Jacobian slice plane',
        type: 'slider',
        min: -0.5,
        max: 2.0,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Sign flip across the caustic',
        detail: 'An infinitesimal bundle reverses orientation when passing through a fold ($J$ flips sign).',
        formulaLatex: 'J = 0,\\quad \\nabla J \\neq 0',
      },
      {
        title: 'Branch jump of two',
        detail: 'Two real rays merge tangentially on the bright side and disappear into complex rays on the dark side.',
        formulaLatex: '\\Delta N = \\pm 2',
      },
    ],
    derivationSteps: [
      {
        label: 'Geometric meaning of the Jacobian',
        explanation:
          'Write each ray as $\\mathbf{X}(u, s) = \\mathbf{p}(u) + s\\,\\hat{\\mathbf{r}}(u)$. The cross product $(\\partial_u \\mathbf{X}) \\times \\hat{\\mathbf{r}}$ measures the perpendicular width of an infinitesimal ray tube. Whenever that width shrinks to zero, $J = 0$ and the ray lies on the caustic.',
        formulaLatex: 'J(u, s) = (\\mathbf{p}\'(u) \\times \\hat{\\mathbf{r}}) + s\\,(\\hat{\\mathbf{r}}\'(u) \\times \\hat{\\mathbf{r}})',
      },
      {
        label: 'Solving directly for the caustic',
        explanation:
          'Because $J(u, s)$ is linear in arc length $s$, setting $J = 0$ gives the exact distance $s_c(u)$ along each ray to its point of tangency with the caustic envelope.',
      },
    ],
    regimes: [
      {
        id: 'infinite_conjugate',
        title: 'Collimated circular caustic',
        summary: 'Parallel rays inside a circular mirror trace the classic nephroid cusp caustic.',
        formulaLatex: 'z_s \\to \\infty',
        probePatch: {mirrorProfile: 'circular_arc', sourceDistance: 12.0, incidenceAngleDeg: 0, interfaceCurvatureKappa: 0.4},
      },
      {
        id: 'caustic',
        title: 'Rippled multi-fold',
        summary: 'Sinusoidal surface modulation splits the Jacobian into multiple sign reversals.',
        formulaLatex: 'J(u) = 0 \\text{ (multiple roots)}',
        probePatch: {mirrorProfile: 'sinusoidal_ripple', curvatureModulation: 0.35, sourceDistance: 9.0},
      },
      {
        id: 'grazing',
        title: 'Oblique tilted fold',
        summary: 'Tilting a parabolic mirror shifts the fold asymmetrically off-axis.',
        formulaLatex: '\\theta_i = 28^\\circ',
        probePatch: {mirrorProfile: 'parabolic_tilt', incidenceAngleDeg: 28, sourceDistance: 8.0},
      },
    ],
    useCases: [
      'Deriving the cardioid and nephroid caustics seen inside coffee cups and circular mirrors.',
      'Counting how many distinct reflected rays reach a detector placed on either side of a caustic.',
    ],
    pitfalls: [
      'Confusing a caustic with arbitrary pairwise ray intersections instead of the tangent envelope.',
      'Drawing rays perpendicular to the caustic instead of tangent to it.',
    ],
  },

  caustic_cusp_singularity: {
    id: 'caustic_cusp_singularity',
    chapterId: 'caustics_and_catastrophe_geometry',
    index: 13,
    shortTab: 'Cusp (A₃)',
    title: 'Cusp Caustics and Branch Multiplicity',
    subtitle: 'Quartic unfolding potential, three-to-one ray jumps, and control space',
    statementLatex:
      '\\Phi(t; a, b) = \\frac{t^4}{4} + \\frac{a\\,t^2}{2} + b\\,t, \\qquad 4a^3 + 27b^2 = 0',
    statementProse:
      'Two fold branches meet at a sharp vertex called a cusp ($A_3$ catastrophe). Stationary rays satisfy $\\Phi\'(t) = t^3 + a t + b = 0$. Inside the cusp cone ($4a^3 + 27b^2 < 0$) three real rays interfere; outside, only a single real ray survives.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: true,
    },
    verificationChecks: [
      'check_jacobian_sign_vs_branch_count',
      'check_asymptotic_scaling_exponents',
    ],
    diagnosticTitle: 'Generating Potential Φ(t; a, b)',
    diagnosticFormulaLatex: '\\Phi\'(t) = t^3 + a t + b = 0',
    canvasHint: 'Click or drag inside the (a, b) control plane to jump between 1-ray and 3-ray regions.',
    hasDraggableHandle: true,
    controls: [
      {
        key: 'cuspA',
        labelLatex: 'a',
        labelText: 'Quadratic unfolding',
        type: 'slider',
        min: -1.8,
        max: 1.2,
        step: 0.02,
      },
      {
        key: 'cuspB',
        labelLatex: 'b',
        labelText: 'Tilt asymmetry',
        type: 'slider',
        min: -1.2,
        max: 1.2,
        step: 0.02,
      },
      {
        key: 'apertureRadius',
        labelLatex: 'D / 2',
        labelText: 'Ray fan width',
        type: 'slider',
        min: 0.35,
        max: 1.0,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Discriminant boundary curve',
        detail: 'The two fold branches trace the semicubical parabola $4a^3 + 27b^2 = 0$.',
        formulaLatex: 'b = \\pm\\sqrt{-\\tfrac{4}{27}a^3}',
      },
      {
        title: 'Three-ray to one-ray jump',
        detail: 'Crossing either fold curve merges two local extrema of $\\Phi(t)$ into an inflection point.',
        formulaLatex: 'N = 1 \\;(\\text{outside}) \\longleftrightarrow N = 3 \\;(\\text{inside})',
      },
    ],
    derivationSteps: [
      {
        label: 'Reading the potential plot',
        explanation:
          'Every horizontal flat spot on $\\Phi(t)$ corresponds to a real geometric ray reaching the observation point $(a, b)$. Inside the cusp, $\\Phi(t)$ forms a double well (two minima separated by one maximum = 3 rays). Outside, it has only a single trough (1 ray).',
      },
      {
        label: 'Why the cusp tip needs Pearcey diffraction',
        explanation:
          'At $(a, b) = (0, 0)$ all three stationary points coalesce into a single quartic minimum $t^4/4$. The Airy fold formula breaks down and is replaced by the 2D Pearcey diffraction integral with $k^{1/2}$ peak enhancement.',
      },
    ],
    regimes: [
      {
        id: 'caustic',
        title: 'Inside cusp (3 rays)',
        summary: 'Deep inside the double-well regime ($a = -1.25, b = 0$), three symmetric rays interfere.',
        formulaLatex: '4a^3 + 27b^2 < 0',
        probePatch: {cuspA: -1.25, cuspB: 0},
      },
      {
        id: 'paraxial',
        title: 'Cusp vertex',
        summary: 'Exact coalescence of all three stationary points at the origin.',
        formulaLatex: 'a = 0,\\; b = 0',
        probePatch: {cuspA: 0, cuspB: 0},
      },
      {
        id: 'grazing',
        title: 'Outside fold (1 ray)',
        summary: 'Large tilt destroys the secondary well, leaving only a single real branch.',
        formulaLatex: '4a^3 + 27b^2 > 0',
        probePatch: {cuspA: -0.6, cuspB: 0.78},
      },
    ],
    useCases: [
      'Counting ray multiplicities inside spherical-aberration focus cones.',
      'Mapping caustic networks generated by curved liquid menisci and graded-index fibers.',
    ],
    pitfalls: [
      'Assuming peak brightness always sits exactly at the geometric cusp vertex rather than slightly inside it.',
      'Miscounting rays when total internal reflection or an aperture clips one branch.',
    ],
  },

  evolute_caustic_duality: {
    id: 'evolute_caustic_duality',
    chapterId: 'caustics_and_catastrophe_geometry',
    index: 14,
    shortTab: 'Evolute Duality',
    title: 'Evolute-Involute Duality',
    subtitle: 'Conformal normal-wavefront caustics equal the evolute of the reflecting curve',
    statementLatex:
      '\\mathbf{C}(u) = \\mathbf{\\Gamma}(u) + \\frac{1}{\\kappa(u)}\\,\\hat{\\mathbf{n}}(u), \\qquad \\Delta s_{\\text{evolute}} = |R_2 - R_1|',
    statementProse:
      'When an incoming **curved wavefront conforms to the reflector** so every ray strikes along the local surface normal ($\\hat{\\mathbf{k}}_{\\text{in}} = -\\hat{\\mathbf{n}}$ everywhere, *not* a flat parallel axial beam), every reflected ray retraces the normal. The locus of centers of curvature—the evolute—is then the exact caustic. By contrast, a flat parallel beam along the axis strikes a parabolic mirror obliquely and focuses to a single point $(f, 0)$, whereas the parabola’s evolute is a semicubical curve with its cusp at $(2f, 0)$.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: true,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Curvature κ(u) Along Reflector',
    diagnosticFormulaLatex: '\\kappa(u) = \\frac{x\'y\'\' - y\'x\'\'}{(x\'^2 + y\'^2)^{3/2}}',
    canvasHint: 'Set δθ = 0° for a conformal normal wavefront (exact evolute); tilt δθ to detach rays.',
    controls: [
      {
        key: 'curvatureModulation',
        labelLatex: '\\epsilon_{\\kappa}',
        labelText: 'Curvature modulation',
        type: 'slider',
        min: 0,
        max: 0.45,
        step: 0.01,
      },
      {
        key: 'incidenceAngleDeg',
        labelLatex: '\\delta\\theta',
        labelText: 'Deviation from normal',
        type: 'slider',
        min: -45,
        max: 45,
        step: 1,
        unit: '°',
      },
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa_0',
        labelText: 'Base curvature',
        type: 'slider',
        min: -0.6,
        max: 1.2,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Extrema of curvature generate cusps',
        detail: 'Whenever $\\kappa\'(u) = 0$ on the mirror, the evolute stops and reverses direction in a sharp cusp.',
        formulaLatex: '\\kappa\'(u) = 0 \\implies \\text{cusp on evolute}',
      },
      {
        title: 'String-length involute law',
        detail: 'Unwinding a taut string from the caustic traces the family of orthogonal wavefronts.',
        formulaLatex: '\\mathrm{d}s_{\\text{evolute}} = \\mathrm{d}R',
      },
    ],
    derivationSteps: [
      {
        label: 'Why conformal normals trace the evolute',
        explanation:
          'When each ray strikes locally perpendicular to $\\Gamma$ (for example, waves emitted from an involute wavefront or from the center of a circle), incoming and outgoing rays follow $\\hat{\\mathbf{n}}(u)$. Neighboring normals cross at the center of the osculating circle, located distance $R(u) = 1/\\kappa(u)$ along $\\hat{\\mathbf{n}}(u)$.',
      },
      {
        label: 'Why a parallel axial beam does not trace the evolute',
        explanation:
          'A flat parallel beam hits a curved mirror obliquely everywhere except at the vertex. For a parabola $x = y^2/(4f)$, parallel rays focus stigmatically to $(f, 0)$, completely distinct from the parabola’s evolute $27 f y^2 = 4(x - 2f)^3$ whose cusp lies at $(2f, 0)$.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Normal wavefront',
        summary: 'Exact duality: rays with $\\delta\\theta = 0^\\circ$ relative to $\\hat{\\mathbf{n}}$ graze the evolute.',
        formulaLatex: '\\delta\\theta = 0^\\circ',
        probePatch: {incidenceAngleDeg: 0, curvatureModulation: 0.14},
      },
      {
        id: 'caustic',
        title: 'Modulated cusps',
        summary: 'Adding ripple modulation creates extra curvature extrema and multiple evolute cusps.',
        formulaLatex: '\\epsilon_{\\kappa} = 0.38',
        probePatch: {incidenceAngleDeg: 0, curvatureModulation: 0.38},
      },
      {
        id: 'grazing',
        title: 'Normal tilt departure',
        summary: 'Rotating rays away from the local normal detaches the reflected caustic from the evolute.',
        formulaLatex: '\\delta\\theta = 34^\\circ',
        probePatch: {incidenceAngleDeg: 34, curvatureModulation: 0.14},
      },
    ],
    useCases: [
      'Sketching normal-congruence caustics quickly from local maxima and minima of surface curvature.',
      'Connecting mirror surface-figure ripple tolerances directly to focal cusp formation.',
    ],
    pitfalls: [
      'Claiming a flat parallel axial beam strikes a curved mirror at normal incidence—it does not.',
    ],
  },

  seidel_wavefront_surfaces: {
    id: 'seidel_wavefront_surfaces',
    chapterId: 'aberration_surfaces_and_ray_bundles',
    index: 16,
    shortTab: 'Seidel Map',
    title: 'Seidel Wavefront Aberration Surfaces',
    subtitle: 'Exit-pupil phase deviation W(ρ, θ) and the ray-aberration gradient law',
    statementLatex:
      'W(\\rho, \\theta) = W_{20}\\rho^2 + W_{040}\\rho^4 + W_{131}H\\rho^3\\cos\\theta + W_{222}H^2\\rho^2\\cos^2\\theta',
    statementProse:
      'Aberrations measure the optical path deviation $W(\\rho, \\theta)$ between the actual exit wavefront and an ideal Gaussian reference sphere. Because rays are normal to the actual wavefront, transverse ray hits in the image plane follow the pupil gradient $\\delta\\mathbf{r} = \\frac{R}{n}\\nabla_p W$.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: false,
      referenceSphere: true,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Transverse Spot Diagram',
    diagnosticFormulaLatex: '\\delta x = \\tfrac{R}{n}\\partial_{x_p}W,\\quad \\delta y = \\tfrac{R}{n}\\partial_{y_p}W',
    canvasHint: 'Balance defocus W₂₀ against spherical aberration W₀₄₀ to minimize RMS wavefront error.',
    controls: [
      {
        key: 'w040Spherical',
        labelLatex: 'W_{040}',
        labelText: 'Spherical',
        type: 'slider',
        min: -2.0,
        max: 3.0,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'w131Coma',
        labelLatex: 'W_{131}',
        labelText: 'Coma',
        type: 'slider',
        min: -2.5,
        max: 2.5,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'w222Astigmatism',
        labelLatex: 'W_{222}',
        labelText: 'Astigmatism',
        type: 'slider',
        min: -2.5,
        max: 2.5,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'w20Defocus',
        labelLatex: 'W_{20}',
        labelText: 'Defocus',
        type: 'slider',
        min: -2.5,
        max: 2.5,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'fieldAngleH',
        labelLatex: 'H',
        labelText: 'Normalized field',
        type: 'slider',
        min: 0,
        max: 1,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Gradient maps wavefront to ray spot',
        detail: 'Where the wavefront tilts steeply, rays strike far from the ideal image center.',
        formulaLatex: '\\delta\\mathbf{r} = \\frac{R}{n}\\,\\nabla_{\\text{pupil}} W',
      },
      {
        title: 'Minimum-RMS spherical balancing',
        detail: 'Choosing $W_{20} = -W_{040}$ minimizes the variance of $W$ across a circular pupil (Maréchal optimum).',
        formulaLatex: 'W_{20} = -W_{040} \\implies \\sigma_{\\text{min}} = \\frac{|W_{040}|}{6\\sqrt{5}}',
      },
    ],
    derivationSteps: [
      {
        label: 'Scalar path error vs. vector slope error',
        explanation:
          'The left contour map plots $W$ directly in wavelengths $\\lambda$. The right spot diagram plots its spatial gradient $(\\partial_{x_p} W, \\partial_{y_p} W)$. Notice how pure defocus ($W_{20}\\rho^2$) merely shifts the focal plane into a uniform disk.',
      },
      {
        label: 'Balancing spherical aberration',
        explanation:
          'With pure $W_{040} = 1.5\\lambda$, marginal rays overshoot violently. Adding $W_{20} = -1.5\\lambda$ folds the outer rim back toward the reference sphere, shrinking the RMS error by a factor of four.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Balanced focus',
        summary: 'Setting $W_{20} = -W_{040}$ minimizes RMS error across the circular pupil.',
        formulaLatex: 'W_{20} = -W_{040}',
        probePatch: {w040Spherical: 1.5, w20Defocus: -1.5, w131Coma: 0, w222Astigmatism: 0, fieldAngleH: 0.5},
      },
      {
        id: 'caustic',
        title: 'Comatic flare',
        summary: 'Strong off-axis $W_{131}$ breaks rotational symmetry into a bright cusp vertex.',
        formulaLatex: 'W_{131} = 1.8\\lambda',
        probePatch: {w040Spherical: 0, w20Defocus: 0, w131Coma: 1.8, w222Astigmatism: 0, fieldAngleH: 0.9},
      },
      {
        id: 'grazing',
        title: 'Pure astigmatism',
        summary: 'Saddle-shaped $W_{222}\\rho^2\\cos^2\\theta$ pulls horizontal and vertical rays to separate planes.',
        formulaLatex: 'W_{222} = 2.0\\lambda',
        probePatch: {w040Spherical: 0, w20Defocus: -0.9, w131Coma: 0, w222Astigmatism: 2.0, fieldAngleH: 0.95},
      },
    ],
    useCases: [
      'Linking Rayleigh $\\lambda/4$ wavefront tolerances directly to image-plane spot spread.',
      'Choosing best focus plane by balancing defocus against primary spherical aberration.',
    ],
    pitfalls: [
      'Confusing scalar wavefront error $W$ with transverse ray displacement $\\delta r$.',
      'Applying Maréchal\'s Strehl formula $\\exp[-(2\\pi\\sigma_W)^2]$ to huge multi-wave caustic aberrations.',
    ],
  },

  astigmatism_and_coma_bundles: {
    id: 'astigmatism_and_coma_bundles',
    chapterId: 'aberration_surfaces_and_ray_bundles',
    index: 17,
    shortTab: 'Astigmatism & Coma',
    title: 'Astigmatic Focal Lines & Comatic Cone',
    subtitle: 'Tangential vs. sagittal foci and the exact 60° full comatic wedge',
    statementLatex:
      '\\Delta x = W_{131} H \\rho^2 \\sin(2\\theta), \\qquad \\Delta y = W_{131} H \\rho^2\\bigl(2 + \\cos(2\\theta)\\bigr)',
    statementProse:
      'Off-axis rays experience asymmetric curvatures in two perpendicular planes. Astigmatism splits the beam into separated tangential ($T$) and sagittal ($S$) focal lines bracketing the circle of least confusion. Coma displaces concentric pupil rings linearly in $\\rho^2$, wrapping every ring inside an exact cone of half-angle $30^\\circ$ ($60^\\circ$ full wedge).',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: true,
    },
    verificationChecks: ['check_jacobian_sign_vs_branch_count'],
    diagnosticTitle: 'Exact Coma Ring Envelope',
    diagnosticFormulaLatex: '\\sin\\theta_{\\text{half}} = \\frac{r_c}{2r_c} = \\frac{1}{2} \\implies 2\\theta_{\\text{half}} = 60^\\circ',
    canvasHint: 'Raise field angle H to widen the tangential–sagittal astigmatic focal separation.',
    controls: [
      {
        key: 'fieldAngleH',
        labelLatex: 'H',
        labelText: 'Field angle',
        type: 'slider',
        min: 0.0,
        max: 1.0,
        step: 0.02,
      },
      {
        key: 'w131Coma',
        labelLatex: 'W_{131}',
        labelText: 'Coma coefficient',
        type: 'slider',
        min: -2.5,
        max: 2.5,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'w222Astigmatism',
        labelLatex: 'W_{222}',
        labelText: 'Astigmatism coeff.',
        type: 'slider',
        min: -2.5,
        max: 2.5,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'stopPositionZ',
        labelLatex: 'z_{\\text{stop}}',
        labelText: 'Stop position',
        type: 'slider',
        min: -1.0,
        max: 1.0,
        step: 0.05,
      },
    ],
    invariants: [
      {
        title: 'Quadratic field scaling of astigmatism',
        detail: 'Distance between the tangential ($T$) and sagittal ($S$) focal lines grows as $H^2$.',
        formulaLatex: '\\Delta z_{TS} = z_S - z_T \\propto H^2',
      },
      {
        title: 'Exact coma caustic wedge angle',
        detail: 'Each pupil ring of radius $\\rho$ maps to a circle of radius $r_c = W_{131}H\\rho^2$ centered at distance $2 r_c$ from the tip.',
        formulaLatex: '\\sin\\theta_{\\text{half}} = \\frac{r_c}{2 r_c} = \\frac{1}{2} \\;\\Rightarrow\\; \\theta_{\\text{half}} = 30^\\circ',
      },
    ],
    derivationSteps: [
      {
        label: 'Deriving the 60° full comatic wedge directly from W₁₃₁',
        explanation:
          'Differentiating $W = W_{131} H (x_p^2 + y_p^2) y_p$ yields $\\Delta x = r_c\\sin(2\\theta)$ and $\\Delta y = r_c(2 + \\cos 2\\theta)$ with $r_c = W_{131}H\\rho^2$. The factor $2\\theta$ traces each ring twice as a circle of radius $r_c$ centered at $(0, 2r_c)$. Any tangent ray drawn from the vertex $(0, 0)$ forms a right triangle with opposite side $r_c$ and hypotenuse $2r_c$, giving $\\theta_{\\text{half}} = \\arcsin(1/2) = 30^\\circ$ and a full opening angle of $60^\\circ$.',
        formulaLatex: '\\partial_{x_p} W = 2 W_{131} H x_p y_p, \\quad \\partial_{y_p} W = W_{131} H (x_p^2 + 3 y_p^2)',
      },
      {
        label: 'Tangential vs. sagittal focal lines',
        explanation:
          'In the side-view bundle, meridional (tangential) rays converge first at $z_T$ while perpendicular (sagittal) rays focus later at $z_S$. Midway lies the circle of least confusion where the bundle cross-section is nearly circular.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'On-axis stigmatic',
        summary: 'At $H = 0$ both focal lines collapse onto a single clean image plane.',
        formulaLatex: 'H = 0 \\implies z_T = z_S',
        probePatch: {fieldAngleH: 0.0, w222Astigmatism: 1.5, w131Coma: 1.4},
      },
      {
        id: 'caustic',
        title: 'Wide off-axis split',
        summary: 'High field angle separates $z_T$ and $z_S$ strongly with clear flare rings.',
        formulaLatex: 'H = 0.95',
        probePatch: {fieldAngleH: 0.95, w222Astigmatism: 2.1, w131Coma: 1.8},
      },
      {
        id: 'grazing',
        title: 'Shifted stop plane',
        summary: 'Moving the aperture stop shifts the axial astigmatic waist along $z$.',
        formulaLatex: 'z_{\\text{stop}} = 0.9',
        probePatch: {fieldAngleH: 0.85, stopPositionZ: 0.9, w222Astigmatism: 1.8},
      },
    ],
    useCases: [
      'Locating the optimal image plane between $T$ and $S$ focal surfaces in off-axis spectroscopy.',
      'Checking exact coma cone geometry directly by differentiating $W_{131}$ instead of guessing.',
    ],
    pitfalls: [
      'Assuming the geometric circle of least confusion always yields maximum peak diffraction irradiance.',
      'Repeating approximate cone angles without checking the pupil derivative of $W_{131}$.',
    ],
  },
};

export const LEMMAS: Record<LemmaId, LemmaContent> = {
  ...FOUNDATION_LEMMAS,
  ...BASE_LEMMAS,
  ...NEW_LEMMAS,
};

export const ORDERED_LEMMA_IDS: LemmaId[] = CHAPTERS.flatMap((ch) => ch.lemmas);
