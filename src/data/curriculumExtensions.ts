import type {LemmaContent} from '../types/optics';

export const NEW_LEMMAS: Record<
  | 'eikonal_and_luneburg_trajectories'
  | 'gouy_phase_and_conjugate_jumps'
  | 'angular_spectrum_truncation'
  | 'rainbow_descartes_and_order_caustics'
  | 'spherical_aberration_caustic_horn'
  | 'uniaxial_walkoff_and_double_refraction',
  LemmaContent
> = {
  eikonal_and_luneburg_trajectories: {
    id: 'eikonal_and_luneburg_trajectories',
    chapterId: 'variational_foundations',
    index: 5,
    shortTab: 'GRIN Ducts',
    title: 'Eikonal Transport and Gradient-Index Ducts',
    subtitle: 'Curved rays in inhomogeneous media, Bouguer invariant, and exact radial lenses',
    statementLatex:
      '|\\nabla S|^2 = n(\\mathbf{r})^2, \\qquad \\frac{\\mathrm{d}}{\\mathrm{d}s}\\!\\left(n\\,\\frac{\\mathrm{d}\\mathbf{r}}{\\mathrm{d}s}\\right) = \\nabla n',
    statementProse:
      'In a medium whose refractive index varies smoothly with position, light curves continuously toward higher index. Radial index profiles conserve optical angular momentum (Bouguer’s invariant), folding parallel beams into exact spherical foci (Luneburg lens) or periodic guided ducts (parabolic GRIN fibers).',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Refractive Index Profile n(r)',
    diagnosticFormulaLatex: 'L = n(r)\\,r\\sin\\phi = \\text{const}',
    canvasHint: 'Switch profile families: Luneburg focuses parallel beams; Maxwell fisheye images P₀(−1,0) onto P₁(+1,0).',
    controls: [
      {
        key: 'grinProfileFamily',
        labelLatex: 'n(r)',
        labelText: 'Profile family',
        type: 'select',
        options: [
          {value: 'luneburg_lens', label: 'Luneburg lens'},
          {value: 'maxwell_fisheye', label: 'Maxwell fisheye (point source)'},
          {value: 'parabolic_grin', label: 'Parabolic GRIN duct'},
          {value: 'power_law_cladding', label: 'Power-law cladding'},
        ],
      },
      {
        key: 'launchImpactParameter',
        labelLatex: 'b',
        labelText: 'Launch impact / fan angle',
        type: 'slider',
        min: 0.05,
        max: 0.92,
        step: 0.02,
      },
      {
        key: 'indexGradientAlpha',
        labelLatex: '\\alpha',
        labelText: 'Gradient strength (exact at 0.20)',
        type: 'slider',
        min: -0.35,
        max: 0.85,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Bouguer’s optical angular momentum',
        detail: 'In any spherically symmetric profile $n(r)$, the product $n(r)r\\sin\\phi$ stays fixed along every ray.',
        formulaLatex: 'n(r)\\,r\\sin\\phi = \\text{const}',
      },
      {
        title: 'Translational Snell invariant',
        detail: 'Along a $z$-invariant GRIN duct $n(y)$, the axial component of optical momentum is conserved.',
        formulaLatex: 'n(y)\\cos\\theta_z = \\text{const}',
      },
    ],
    derivationSteps: [
      {
        label: 'Why the ray equation carries n inside the derivative',
        explanation:
          'Differentiating the eikonal identity $n\\hat{\\mathbf{t}} = \\nabla S$ along arc length $s$ yields $\\frac{\\mathrm{d}}{\\mathrm{d}s}(n\\frac{\\mathrm{d}\\mathbf{r}}{\\mathrm{d}s}) = \\nabla n$. Omitting $n$ inside $\\frac{\\mathrm{d}}{\\mathrm{d}s}$ misses the speed-scaling term that enforces unit tangent length.',
      },
      {
        label: 'Turning points form circular caustics',
        explanation:
          'At a ray’s closest approach $r_{\\min}$, the angle $\\phi = \\pi/2$, so Bouguer’s law gives $n(r_{\\min}) r_{\\min} = L$. All rays sharing $L$ graze that same circle, creating an internal caustic boundary.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Luneburg exact focus',
        summary: 'Collimated rays entering $n(r) = \\sqrt{2 - r^2}$ converge cleanly onto the opposite rim.',
        formulaLatex: 'n(r) = \\sqrt{2 - r^2}',
        probePatch: {grinProfileFamily: 'luneburg_lens', launchImpactParameter: 0.72, indexGradientAlpha: 0.2},
      },
      {
        id: 'caustic',
        title: 'Parabolic harmonic duct',
        summary: 'All paraxial rays refocus periodically along the duct with period $2\\pi/g$.',
        formulaLatex: 'n^2 = n_0^2(1 - g^2 y^2)',
        probePatch: {grinProfileFamily: 'parabolic_grin', launchImpactParameter: 0.65, indexGradientAlpha: 0.55},
      },
      {
        id: 'grazing',
        title: 'Cladding escape limit',
        summary: 'High impact parameters probe the step into the uniform cladding region.',
        formulaLatex: 'r \\ge r_{\\text{core}}',
        probePatch: {grinProfileFamily: 'power_law_cladding', launchImpactParameter: 0.88},
      },
    ],
    useCases: [
      'Computing exact imaging surfaces of Luneburg and Maxwell fisheye gradient lenses.',
      'Determining turning radii and numerical aperture limits in GRIN optical fibers.',
    ],
    pitfalls: [
      'Writing $\\mathrm{d}^2\\mathbf{r}/\\mathrm{d}s^2 = \\nabla n$ instead of $\\frac{\\mathrm{d}}{\\mathrm{d}s}(n\\frac{\\mathrm{d}\\mathbf{r}}{\\mathrm{d}s}) = \\nabla n$.',
      'Applying Bouguer’s invariant to eccentric or azimuthally asymmetric index profiles.',
    ],
  },

  gouy_phase_and_conjugate_jumps: {
    id: 'gouy_phase_and_conjugate_jumps',
    chapterId: 'variational_foundations',
    index: 6,
    shortTab: 'Gouy Phase',
    title: 'Gouy Phase Across Focal Conjugates',
    subtitle: 'Geometric phase anomaly of −π/2 per focal dimension crossed',
    statementLatex:
      '\\Phi_{\\text{total}}(z) = k\\,S_{\\text{geom}}(z) + \\Phi_G(z), \\qquad \\Delta\\Phi_G = -\\frac{m}{2}\\,\\pi',
    statementProse:
      'A focused beam gains an extra geometric phase relative to an unbounded plane wave whenever transverse confinement passes through a waist. Each focusing dimension adds $-\\pi/2$: a cylindrical line focus shifts phase by $-\\pi/2$, while a stigmatic point focus shifts phase by $-\\pi$.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_asymptotic_scaling_exponents'],
    diagnosticTitle: 'Cumulative Gouy Phase Φ_G(z)',
    diagnosticFormulaLatex: '\\Phi_G(z) = -\\arctan(z/z_R)',
    canvasHint: 'Sweep z_obs across the focal waist to observe the phase flip relative to a plane wave.',
    controls: [
      {
        key: 'focusDimensionality',
        labelLatex: 'm',
        labelText: 'Focus dimensionality',
        type: 'select',
        options: [
          {value: 'line_focus_1d', label: '1D line focus (−π/2)'},
          {value: 'point_focus_2d', label: '2D point focus (−π)'},
          {value: 'astigmatic_split', label: 'Astigmatic split (two −π/2)'},
        ],
      },
      {
        key: 'receiverZ',
        labelLatex: 'z',
        labelText: 'Axial scan position',
        type: 'slider',
        min: -0.5,
        max: 2.1,
        step: 0.02,
      },
      {
        key: 'interfaceCurvatureKappa',
        labelLatex: '\\kappa',
        labelText: 'Focusing tightness',
        type: 'slider',
        min: -1.0,
        max: 1.2,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Dimensional step rule',
        detail: 'Every transverse dimension passing through a waist contributes exactly $-\\pi/2$.',
        formulaLatex: 'm=1 \\to -\\pi/2, \\quad m=2 \\to -\\pi',
      },
      {
        title: 'Astigmatic splitting preserves total jump',
        detail: 'Separating the two foci yields two distinct $-\\pi/2$ steps whose total remains $-\\pi$.',
        formulaLatex: '\\Phi_G = -\\tfrac{1}{2}\\arctan\\!\\frac{z - z_T}{z_R} - \\tfrac{1}{2}\\arctan\\!\\frac{z - z_S}{z_R}',
      },
    ],
    derivationSteps: [
      {
        label: 'Physical origin from transverse confinement',
        explanation:
          'At a focus, squeezing the beam raises its spread in transverse wavevector $\\langle k_\\perp^2 \\rangle$. Because $k_z = \\sqrt{k^2 - k_\\perp^2} \\approx k - \\frac{k_\\perp^2}{2k}$, the effective axial phase velocity slightly exceeds $c$, producing a cumulative phase lag relative to a plane wave.',
      },
      {
        label: 'Observable fringe inversion',
        explanation:
          'Interfering a focused beam against an unfocused reference produces a bright center on one side of the focus and a dark center on the opposite side—a direct measurement of the $-\\pi$ Gouy shift.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Cylindrical line focus',
        summary: 'Single focusing dimension yields a smooth $-\\pi/2$ step across the waist.',
        formulaLatex: 'm = 1,\\; \\Delta\\Phi_G = -\\pi/2',
        probePatch: {focusDimensionality: 'line_focus_1d', receiverZ: 0.6},
      },
      {
        id: 'caustic',
        title: 'Stigmatic point focus',
        summary: 'Both transverse axes cross focus together, creating a full $-\\pi$ inversion.',
        formulaLatex: 'm = 2,\\; \\Delta\\Phi_G = -\\pi',
        probePatch: {focusDimensionality: 'point_focus_2d', receiverZ: 0.6, interfaceCurvatureKappa: 0.9},
      },
      {
        id: 'grazing',
        title: 'Astigmatic double step',
        summary: 'Separated tangential and sagittal waists split the transition into two plateaus.',
        formulaLatex: 'z_T \\neq z_S',
        probePatch: {focusDimensionality: 'astigmatic_split', receiverZ: 0.6, w222Astigmatism: 2.0},
      },
    ],
    useCases: [
      'Predicting bright-to-dark central fringe reversals in focused interferometers.',
      'Accounting for caustic phase jumps in WKB and stationary-phase optics problems.',
    ],
    pitfalls: [
      'Assigning a full $\\pi$ Gouy shift to a cylindrical lens or line caustic instead of $\\pi/2$.',
      'Double-counting the $\\pi$ phase flip from reflection off a denser medium.',
    ],
  },

  angular_spectrum_truncation: {
    id: 'angular_spectrum_truncation',
    chapterId: 'huygens_and_diffraction_envelopes',
    index: 11,
    shortTab: 'Angular Spectrum',
    title: 'Angular Spectrum & Evanescent Cutoff',
    subtitle: 'Propagating plane waves (|k⊥| < k), decaying tails (|k⊥| > k), and truncation ringing',
    statementLatex:
      'E(x, z) = \\int \\tilde{E}(k_x)\\,e^{i k_x x + i k_z z}\\,\\mathrm{d}k_x, \\qquad k_z = \\sqrt{k^2 - k_x^2}',
    statementProse:
      'Any monochromatic wavefront decomposes into plane waves labeled by transverse frequency $k_x$. Modes with $|k_x| < k$ propagate freely without loss; modes with $|k_x| > k$ have imaginary $k_z$ and decay exponentially away from the aperture, limiting sub-wavelength detail.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: false,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_energy_flux_conservation'],
    diagnosticTitle: 'Propagated Spatial Profile |E(x, z)|²',
    diagnosticFormulaLatex: '|k_x|/k \\le 1 \\;(\\text{prop.}), \\; >1 \\;(\\text{evan.})',
    canvasHint: 'Lower cutoff ratio k_cut/k below 1 or lengthen λ for a fixed waist w₀ ≈ 0.19 µm to broaden the beam.',
    controls: [
      {
        key: 'cutoffFrequencyRatio',
        labelLatex: 'k_{\\text{cut}} / k',
        labelText: 'Cutoff frequency',
        type: 'slider',
        min: 0.2,
        max: 2.0,
        step: 0.05,
      },
      {
        key: 'propagationDistanceZ',
        labelLatex: 'z / \\lambda',
        labelText: 'Propagation distance',
        type: 'slider',
        min: 0.1,
        max: 4.0,
        step: 0.1,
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
        title: 'Helmholtz dispersion circle',
        detail: 'Propagating components obey $k_x^2 + k_z^2 = k^2$; high-$k_x$ components become evanescent.',
        formulaLatex: 'k_z = i\\sqrt{k_x^2 - k^2} \\quad (|k_x| > k)',
      },
      {
        title: 'Parseval energy conservation',
        detail: 'Without truncation or evanescence, propagating plane waves conserve total transverse power.',
        formulaLatex: '\\int |E(x, z)|^2\\,\\mathrm{d}x = \\text{const}',
      },
    ],
    derivationSteps: [
      {
        label: 'Why the sign of imaginary k_z must be positive',
        explanation:
          'For forward propagation ($z > 0$), choosing $k_z = +i\\sqrt{k_x^2 - k^2}$ turns $e^{ik_z z}$ into $e^{-z\\sqrt{k_x^2-k^2}}$, which decays smoothly. Picking the negative sign gives unphysical exponential blow-up.',
      },
      {
        label: 'Truncation creates Gibbs ringing',
        explanation:
          'A sharp pupil edge abruptly clips $\\tilde{E}(k_x)$ at $k_{\\text{cut}}$, producing oscillatory side-lobes flanking focal spots and caustic ridges.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Near-field sub-wavelength',
        summary: 'Very small $z/\\lambda$ retains evanescent tails beyond $|k_x| = k$.',
        formulaLatex: 'z = 0.1\\lambda,\\; k_{\\text{cut}} = 1.8k',
        probePatch: {propagationDistanceZ: 0.1, cutoffFrequencyRatio: 1.8},
      },
      {
        id: 'caustic',
        title: 'Far-field natural limit',
        summary: 'At $z = 3\\lambda$, evanescent modes vanish completely even with wide cutoff.',
        formulaLatex: 'z = 3.0\\lambda',
        probePatch: {propagationDistanceZ: 3.0, cutoffFrequencyRatio: 1.8},
      },
      {
        id: 'grazing',
        title: 'Hard aperture clipping',
        summary: 'Restricting $k_{\\text{cut}} = 0.45k$ widens the beam and adds ringing fringes.',
        formulaLatex: 'k_{\\text{cut}} = 0.45k',
        probePatch: {cutoffFrequencyRatio: 0.45, propagationDistanceZ: 0.8},
      },
    ],
    useCases: [
      'Explaining the Abbe diffraction limit from the disappearance of evanescent modes.',
      'Checking spatial aliasing and bandwidth cutoffs in Fourier optics problems.',
    ],
    pitfalls: [
      'Choosing the wrong root sign for imaginary $k_z$ and predicting growing evanescent waves.',
      'Treating near-field exponential decay as an ordinary optical path difference.',
    ],
  },

  rainbow_descartes_and_order_caustics: {
    id: 'rainbow_descartes_and_order_caustics',
    chapterId: 'caustics_and_catastrophe_geometry',
    index: 15,
    shortTab: 'Rainbow Orders',
    title: 'Higher-Order Rainbow Caustics',
    subtitle: 'Descartes maximum-deflection fold angles for p − 1 internal reflections',
    statementLatex:
      '\\sin\\theta_i = \\sqrt{\\frac{p^2 - n^2}{p^2 - 1}}, \\qquad \\Theta_p = (p-1)\\pi + 2\\theta_i - 2p\\theta_r',
    statementProse:
      'Light entering a spherical droplet and undergoing $p-1$ internal reflections piles up near an extremum of deflection angle $\\Theta_p(\\theta_i)$. At this Descartes angle, $\\mathrm{d}\\Theta_p/\\mathrm{d}\\theta_i = 0$ marks a fold caustic whose exact angular position shifts with wavelength through $n(\\lambda)$.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: [
      'check_jacobian_sign_vs_branch_count',
      'check_energy_flux_conservation',
    ],
    diagnosticTitle: 'Deflection Curve Θₚ(θᵢ)',
    diagnosticFormulaLatex: '\\mathrm{d}\\Theta_p / \\mathrm{d}\\theta_i = 0',
    canvasHint: 'Step p between 2 (primary bow) and 3 (secondary bow) to see reversed angular parity.',
    controls: [
      {
        key: 'rainbowOrderP',
        labelLatex: 'p',
        labelText: 'Reflection order (p−1 bounces)',
        type: 'slider',
        min: 1,
        max: 5,
        step: 1,
      },
      {
        key: 'dropletIndexN',
        labelLatex: 'n',
        labelText: 'Droplet index',
        type: 'slider',
        min: 1.15,
        max: 1.95,
        step: 0.005,
      },
      {
        key: 'wavelengthNm',
        labelLatex: '\\lambda',
        labelText: 'Wavelength (dispersion)',
        type: 'slider',
        min: 380,
        max: 780,
        step: 5,
        unit: 'nm',
      },
    ],
    invariants: [
      {
        title: 'Descartes stationary deflection',
        detail: 'For $p \\ge 2$, the extremum satisfies $n\\cos\\theta_r = p\\cos\\theta_i$, yielding the exact impact angle.',
        formulaLatex: '\\cos^2\\theta_i = \\frac{n^2 - 1}{p^2 - 1}',
      },
      {
        title: 'Alexander’s dark band',
        detail: 'Between the primary ($\\approx 42^\\circ$) and secondary ($\\approx 51^\\circ$) bows, neither order sends geometric rays.',
        formulaLatex: '42^\\circ < \\theta < 51^\\circ \\;(n = 1.333)',
      },
    ],
    derivationSteps: [
      {
        label: 'Why p = 1 produces no rainbow fold',
        explanation:
          'For pure transmission ($p = 1$, zero internal reflections), deflection increases monotonically from $0$ to grazing incidence. There is no interior extremum, so no Descartes fold caustic forms.',
      },
      {
        label: 'Parity flip between primary and secondary bows',
        explanation:
          'At $p = 2$ (1 bounce), red light emerges at a larger angle from the anti-solar point ($\\sim 42^\\circ$) than violet ($\\sim 40^\\circ$). At $p = 3$ (2 bounces), the extra reflection reverses the order, putting violet on the outer edge of the secondary bow.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Primary water bow (p=2)',
        summary: 'One internal reflection in water ($n = 1.333$) creates the $42^\\circ$ caustic.',
        formulaLatex: 'p = 2,\\; \\theta_i \\approx 59.4^\\circ',
        probePatch: {rainbowOrderP: 2, dropletIndexN: 1.333},
      },
      {
        id: 'caustic',
        title: 'Secondary bow (p=3)',
        summary: 'Two internal reflections flip color order and sit near $51^\\circ$.',
        formulaLatex: 'p = 3,\\; \\theta_i \\approx 71.8^\\circ',
        probePatch: {rainbowOrderP: 3, dropletIndexN: 1.333},
      },
      {
        id: 'grazing',
        title: 'High-index glass bead',
        summary: 'Raising $n$ toward $1.85$ pulls the primary Descartes angle far backward.',
        formulaLatex: 'p = 2,\\; n = 1.85',
        probePatch: {rainbowOrderP: 2, dropletIndexN: 1.85},
      },
    ],
    useCases: [
      'Deriving primary and secondary rainbow angles and the angular width of Alexander’s dark band.',
      'Checking whether a given reflection order is observable for a chosen refractive index.',
    ],
    pitfalls: [
      'Applying the $p=2$ primary bow angle formula to higher-order bows.',
      'Assuming Alexander’s dark band receives zero light (it still contains weak reflected surface glare).',
    ],
  },

  spherical_aberration_caustic_horn: {
    id: 'spherical_aberration_caustic_horn',
    chapterId: 'aberration_surfaces_and_ray_bundles',
    index: 18,
    shortTab: 'Spherical Horn',
    title: 'Spherical Aberration Caustic Horn',
    subtitle: 'Longitudinal ρ² shift, transverse ρ³ blur, and paraxial focus cusp tip',
    statementLatex:
      '\\Delta z_{\\text{LSA}}(\\rho) \\propto W_{040}\\,\\rho^2, \\qquad \\Delta y_{\\text{TSA}}(\\rho) \\propto W_{040}\\,\\rho^3',
    statementProse:
      'In an uncorrected lens or spherical mirror with $W_{040} \\neq 0$, outer marginal rays bend too steeply and cross the optical axis ahead of paraxial rays. Their mutual intersections trace a rotationally symmetric horn-shaped caustic whose sharp cusp tip sits at the **paraxial focus**, flaring outward toward the marginal rays.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: true,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: [
      'check_jacobian_sign_vs_branch_count',
      'check_snell_and_eikonal_continuity',
    ],
    diagnosticTitle: 'Caustic Half-Width vs. z',
    diagnosticFormulaLatex: 'z_{\\text{best}} = z_p - \\tfrac{3}{4}\\,\\text{LSA}',
    canvasHint: 'Stop down D/2 to clip marginal rays and watch the caustic horn collapse to a point.',
    controls: [
      {
        key: 'w040Spherical',
        labelLatex: 'W_{040}',
        labelText: 'Spherical coeff.',
        type: 'slider',
        min: -2.0,
        max: 3.0,
        step: 0.05,
        unit: 'λ',
      },
      {
        key: 'apertureRadius',
        labelLatex: '\\rho_{\\max}',
        labelText: 'Stop radius',
        type: 'slider',
        min: 0.25,
        max: 1.0,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Marginal focus offset',
        detail: 'Axial intersection shift grows with the square of pupil height $\\rho$.',
        formulaLatex: 'z_f(\\rho) = z_p - c\\,\\rho^2',
      },
      {
        title: 'Three-quarter best-focus rule',
        detail: 'The geometric circle of least confusion lies 3/4 of the way from paraxial to marginal focus.',
        formulaLatex: 'z_{\\text{CLC}} = z_p - \\tfrac{3}{4}(z_p - z_m)',
      },
    ],
    derivationSteps: [
      {
        label: 'Why best focus is not the midpoint',
        explanation:
          'Because marginal rays slope three times steeper than intermediate rays near the crossing, the tightest waist shifts toward the marginal focus at $z_p - \\frac{3}{4}\\text{LSA}$, shrinking the blur diameter to one quarter of its paraxial-plane width.',
      },
      {
        label: 'Stopping down shrinks blur cubically',
        explanation:
          'Halving the aperture radius $\\rho_{\\max}$ cuts longitudinal shift by $4\\times$ and slashes transverse spherical blur by $8\\times$.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Stopped-down paraxial',
        summary: 'Narrow aperture collapses the caustic horn onto the paraxial focus.',
        formulaLatex: '\\rho_{\\max} = 0.30',
        probePatch: {apertureRadius: 0.3, w040Spherical: 1.4},
      },
      {
        id: 'caustic',
        title: 'Under-corrected horn',
        summary: 'Positive $W_{040}$ pulls marginal rays strongly inward ahead of $z_p$.',
        formulaLatex: 'W_{040} = +2.4\\lambda',
        probePatch: {apertureRadius: 0.95, w040Spherical: 2.4},
      },
      {
        id: 'grazing',
        title: 'Over-corrected horn',
        summary: 'Negative $W_{040}$ flips the caustic horn backward behind the paraxial plane.',
        formulaLatex: 'W_{040} = -1.6\\lambda',
        probePatch: {apertureRadius: 0.9, w040Spherical: -1.6},
      },
    ],
    useCases: [
      'Locating the circle of least confusion for spherical mirrors and singlet lenses.',
      'Quantifying the f-number tradeoff between aberration blur and aperture speed.',
    ],
    pitfalls: [
      'Placing a detector halfway between paraxial and marginal foci instead of at the 3/4 waist.',
      'Assuming one aspheric surface cures spherical aberration for every object distance simultaneously.',
    ],
  },

  uniaxial_walkoff_and_double_refraction: {
    id: 'uniaxial_walkoff_and_double_refraction',
    chapterId: 'anisotropic_and_grin_media',
    index: 19,
    shortTab: 'Uniaxial Walk-Off',
    title: 'Uniaxial Double Refraction & Walk-Off',
    subtitle: 'Ordinary spherical vs. extraordinary ellipsoidal index surfaces and Poynting normal',
    statementLatex:
      '\\frac{k_{x\'}^2}{n_e^2} + \\frac{k_{z\'}^2}{n_o^2} = 1, \\qquad \\mathbf{S} \\parallel \\nabla_{\\mathbf{k}} F(\\mathbf{k})',
    statementProse:
      'In a uniaxial crystal, ordinary polarization obeys a spherical index surface ($n_o$), so wavevector $\\mathbf{k}$ and energy flux $\\mathbf{S}$ coincide. Extraordinary polarization sees an ellipsoidal index surface: phase matching still holds tangentially ($k_t$ continuous), but energy flows normal to the ellipse, producing a walk-off angle $\\delta$ between $\\mathbf{k}_e$ and $\\mathbf{S}_e$.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: false,
      referenceSphere: false,
      normals: true,
      multiplicityHeatmap: false,
    },
    verificationChecks: [
      'check_snell_and_eikonal_continuity',
      'check_energy_flux_conservation',
    ],
    diagnosticTitle: 'Index Surface Cross-Section',
    diagnosticFormulaLatex: 'n_o \\text{ (circle) vs. } n_e(\\theta) \\text{ (ellipse)}',
    canvasHint: 'Rotate the optic axis α_c or change Δn = n_e − n_o to watch k_e and ray S_e split.',
    controls: [
      {
        key: 'opticAxisAngleDeg',
        labelLatex: '\\alpha_c',
        labelText: 'Optic axis angle',
        type: 'slider',
        min: 0,
        max: 90,
        step: 1,
        unit: '°',
      },
      {
        key: 'birefringenceDeltaN',
        labelLatex: '\\Delta n',
        labelText: 'Birefringence (nₑ − nₒ)',
        type: 'slider',
        min: -0.35,
        max: 0.35,
        step: 0.01,
      },
      {
        key: 'incidenceAngleDeg',
        labelLatex: '\\theta_i',
        labelText: 'Incidence angle',
        type: 'slider',
        min: -55,
        max: 55,
        step: 1,
        unit: '°',
      },
      {
        key: 'indexRatio',
        labelLatex: 'n_o',
        labelText: 'Ordinary index',
        type: 'slider',
        min: 1.25,
        max: 2.0,
        step: 0.01,
      },
    ],
    invariants: [
      {
        title: 'Tangential phase matching always holds',
        detail: 'Both ordinary and extraordinary wavevectors preserve $k_t = n_1\\sin\\theta_i$ across the interface.',
        formulaLatex: 'k_{t,o} = k_{t,e} = k_0 \\sin\\theta_i',
      },
      {
        title: 'Zero walk-off along principal axes',
        detail: 'When $\\mathbf{k}$ lies parallel or perpendicular to the optic axis, $\\mathbf{S}$ and $\\mathbf{k}$ realign.',
        formulaLatex: '\\alpha_c = 0^\\circ, 90^\\circ \\implies \\delta = 0',
      },
    ],
    derivationSteps: [
      {
        label: 'Normal-incidence double refraction',
        explanation:
          'Even at $\\theta_i = 0^\\circ$, a tilted optic axis causes the extraordinary ellipse to tilt at the interface. Because the Poynting vector $\\mathbf{S}_e$ points along the normal to the ellipse at $k_t = 0$, the extraordinary beam bends sideways while the wave crests remain flat and horizontal.',
      },
      {
        label: 'Negative vs. positive uniaxial crystals',
        explanation:
          'Calcite is negative uniaxial ($n_e < n_o$, $\\Delta n \\approx -0.17$), whereas quartz is weakly positive uniaxial ($n_e > n_o$). Flipping the sign of $\\Delta n$ reverses the walk-off direction.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Along optic axis',
        summary: 'Zero tilt ($\\alpha_c = 0^\\circ$) aligns ordinary and extraordinary sheets at normal incidence.',
        formulaLatex: '\\alpha_c = 0^\\circ,\\; \\delta = 0',
        probePatch: {opticAxisAngleDeg: 0, incidenceAngleDeg: 0, birefringenceDeltaN: -0.17},
      },
      {
        id: 'caustic',
        title: 'Calcite max walk-off',
        summary: 'Tilting calcite ($\\Delta n = -0.17$) near $45^\\circ$ maximizes ray splitting at normal incidence.',
        formulaLatex: '\\alpha_c = 45^\\circ,\\; \\Delta n = -0.17',
        probePatch: {opticAxisAngleDeg: 45, incidenceAngleDeg: 0, birefringenceDeltaN: -0.17, indexRatio: 1.658},
      },
      {
        id: 'grazing',
        title: 'Positive crystal oblique',
        summary: 'Positive birefringence reverses walk-off direction at oblique incidence.',
        formulaLatex: '\\Delta n = +0.28',
        probePatch: {opticAxisAngleDeg: 52, incidenceAngleDeg: 28, birefringenceDeltaN: 0.28, indexRatio: 1.54},
      },
    ],
    useCases: [
      'Computing extraordinary beam displacement inside calcite plates and Wollaston prisms.',
      'Separating phase-velocity Snell’s law from energy-velocity ray direction in Olympiad optics.',
    ],
    pitfalls: [
      'Substituting the ray angle instead of the wavevector angle into Snell’s law.',
      'Assuming the extraordinary ray stays coplanar with the plane of incidence for a skewed optic axis.',
    ],
  },
};
