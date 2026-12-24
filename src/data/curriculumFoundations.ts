import type {LemmaContent} from '../types/optics';

export const FOUNDATION_LEMMAS: Record<
  | 'snell_fresnel_reflection'
  | 'paraxial_abcd_matrices'
  | 'fraunhofer_aperture_diffraction'
  | 'dispersion_group_velocity',
  LemmaContent
> = {
  snell_fresnel_reflection: {
    id: 'snell_fresnel_reflection',
    chapterId: 'ray_and_paraxial_basics',
    index: 1,
    shortTab: 'Snell & Fresnel',
    title: 'Snell’s Law, Fresnel Equations & Brewster Angle',
    subtitle: 'Polarized reflection, phase shifts, and total internal reflection at a planar interface',
    statementLatex:
      'n_1\\sin\\theta_i = n_2\\sin\\theta_t, \\qquad r_s = \\frac{n_1\\cos\\theta_i - n_2\\cos\\theta_t}{n_1\\cos\\theta_i + n_2\\cos\\theta_t}, \\qquad r_p = \\frac{n_2\\cos\\theta_i - n_1\\cos\\theta_t}{n_2\\cos\\theta_i + n_1\\cos\\theta_t}',
    statementProse:
      'Before analyzing curved wavefronts and caustics, every ray obeys Snell’s law for its direction and Fresnel’s boundary equations for its amplitude. Because tangential electric and magnetic fields must be continuous across the interface, the $s$-polarized (perpendicular) and $p$-polarized (in-plane) reflectances diverge sharply—vanishing completely for $p$-waves at Brewster’s angle $\\theta_B = \\arctan(n_2/n_1)$.',
    defaultOverlays: {
      rays: true,
      wavefronts: true,
      caustic: false,
      referenceSphere: false,
      normals: true,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity', 'check_energy_flux_conservation'],
    diagnosticTitle: 'Fresnel Reflectance R_s & R_p vs. θᵢ',
    diagnosticFormulaLatex: 'R_s = |r_s|^2, \\quad R_p = |r_p|^2',
    canvasHint: 'Sweep θᵢ toward θ_B to see p-polarization vanish, or set n₂/n₁ < 1 for TIR.',
    controls: [
      {
        key: 'incidenceAngleDeg',
        labelLatex: '\\theta_i',
        labelText: 'Incidence angle',
        type: 'slider',
        min: 0,
        max: 85,
        step: 1,
        unit: '°',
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
    ],
    invariants: [
      {
        title: 'Energy flux conservation',
        detail: 'Across any non-absorbing interface, reflected plus transmitted irradiance sums identically to unity.',
        formulaLatex: 'R_s + T_s = 1, \\qquad R_p + T_p = 1',
      },
      {
        title: 'Brewster orthogonality condition',
        detail: 'At $\\theta_i = \\theta_B$, reflected and refracted rays meet at $90^\\circ$, forbidding dipole radiation along the reflected direction.',
        formulaLatex: '\\theta_B + \\theta_t = 90^\\circ \\implies \\tan\\theta_B = \\frac{n_2}{n_1}',
      },
      {
        title: 'Normal-incidence universal limit',
        detail: 'At $\\theta_i = 0^\\circ$, $s$ and $p$ polarizations become physically indistinguishable.',
        formulaLatex: 'R(0) = \\left(\\frac{n_2 - n_1}{n_2 + n_1}\\right)^2',
      },
    ],
    derivationSteps: [
      {
        label: 'Why R_p drops to zero at Brewster’s angle',
        explanation:
          'Reflected light is reradiated by oscillating electric dipoles driven by the transmitted field $\\mathbf{E}_t$ inside medium 2. A dipole emits zero power along its own oscillation axis. When $\\theta_i + \\theta_t = 90^\\circ$, the $p$-polarized dipole axis points directly along the specular reflection ray, extinguishing $r_p$ identically.',
      },
      {
        label: 'Phase shift on reflection vs. TIR',
        explanation:
          'At normal incidence from air into glass ($n_2 > n_1$), $r_s < 0$ produces an abrupt $\\pi$ ($180^\\circ$) phase flip. During total internal reflection ($n_2 < n_1$, $\\theta_i > \\theta_c$), the transmitted angle becomes complex and both $r_s$ and $r_p$ have unit magnitude but different continuous phase shifts $\\phi_s(\\theta_i) \\neq \\phi_p(\\theta_i)$—the principle behind Fresnel rhombs that turn linear light into circularly polarized light.',
        formulaLatex: '\\tan\\frac{\\phi_s}{2} = \\frac{\\sqrt{\\sin^2\\theta_i - (n_2/n_1)^2}}{\\cos\\theta_i}',
      },
      {
        label: 'Bridge to Fermat & Malus-Dupin',
        explanation:
          'Notice that Snell’s law only enforces phase matching along the interface—it says nothing about energy split. Next, the paraxial ABCD matrix linearizes Snell’s law for small angles, and Fermat’s variational principle generalizes it to arbitrary curved and graded-index media.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Normal incidence',
        summary: 'At $\\theta_i = 0^\\circ$ both polarizations share $R = 4\\%$ for glass ($n = 1.5$).',
        formulaLatex: 'R(0) = \\left(\\frac{0.5}{2.5}\\right)^2 = 0.04',
        probePatch: {incidenceAngleDeg: 0, indexRatio: 1.5},
      },
      {
        id: 'caustic',
        title: 'Brewster angle',
        summary: 'For $n_2/n_1 = 1.5$, $\\theta_B = \\arctan(1.5) \\approx 56.3^\\circ$ extinguishes $R_p$.',
        formulaLatex: 'R_p(\\theta_B) = 0',
        probePatch: {incidenceAngleDeg: 56, indexRatio: 1.5},
      },
      {
        id: 'grazing',
        title: 'TIR phase split',
        summary: 'Inside glass ($n_2/n_1 = 0.67$), angles past $41.8^\\circ$ reflect $100\\%$ with $\\phi_s \\neq \\phi_p$.',
        formulaLatex: 'R_s = R_p = 1',
        probePatch: {incidenceAngleDeg: 55, indexRatio: 0.67},
      },
    ],
    useCases: [
      'Computing unpolarized reflection losses across multi-element prism/lens trains and Brewster laser windows.',
      'Designing Fresnel rhombs to convert linearly polarized light into circularly polarized light via TIR phase difference.',
    ],
    pitfalls: [
      'Using $\\sin\\theta_t = (n_1/n_2)\\sin\\theta_i$ blindly past $\\theta_c$ instead of recognizing complex evanescent waves.',
      'Assuming $T = 1 - R$ applies to field amplitudes ($t = 1 - r$ is false; irradiance carries the factor $\\frac{n_2\\cos\\theta_t}{n_1\\cos\\theta_i}$).',
    ],
  },

  paraxial_abcd_matrices: {
    id: 'paraxial_abcd_matrices',
    chapterId: 'ray_and_paraxial_basics',
    index: 2,
    shortTab: 'Paraxial & ABCD',
    title: 'Paraxial Imaging, ABCD Matrices & Stability',
    subtitle: 'Small-angle linearization, Gaussian thin-lens conjugate rule, and optical cavities',
    statementLatex:
      '\\begin{pmatrix} y_2 \\\\ \\theta_2 \\end{pmatrix} = \\begin{pmatrix} A & B \\\\ C & D \\end{pmatrix}\\begin{pmatrix} y_1 \\\\ \\theta_1 \\end{pmatrix}, \\qquad AD - BC = \\frac{n_1}{n_2}',
    statementProse:
      'Replacing $\\sin\\theta \\approx \\theta$ linearizes ray tracing into $2\\times 2$ matrix multiplication. Every free-space drift, spherical refraction, or thin lens becomes a unimodular operator whose determinant preserves optical étendue (Lagrange invariant). Studying where this linear model succeeds prepares you to understand aberrations and caustics when it breaks.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: false,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity'],
    diagnosticTitle: 'Round-Trip Cavity Ray Height yₙ',
    diagnosticFormulaLatex: '0 \\le \\left(1 - \\tfrac{L}{2f}\\right)^2 \\le 1',
    canvasHint: 'Push cavity spacing L past 2f or 4f to watch bounded rays turn unstable.',
    controls: [
      {
        key: 'focalLengthF',
        labelLatex: 'f',
        labelText: 'Lens focal length',
        type: 'slider',
        min: 0.4,
        max: 2.5,
        step: 0.05,
      },
      {
        key: 'sourceDistance',
        labelLatex: '4\\,s_{\\text{obj}}',
        labelText: 'Object distance scale',
        type: 'slider',
        min: 1.5,
        max: 12.0,
        step: 0.2,
      },
      {
        key: 'cavitySpacingL',
        labelLatex: 'L',
        labelText: 'Resonator spacing',
        type: 'slider',
        min: 0.5,
        max: 4.0,
        step: 0.05,
      },
      {
        key: 'apertureRadius',
        labelLatex: 'h_{\\text{obj}}',
        labelText: 'Object height',
        type: 'slider',
        min: 0.35,
        max: 1.0,
        step: 0.02,
      },
    ],
    invariants: [
      {
        title: 'Lagrange–Helmholtz invariant',
        detail: 'Unimodular determinant $AD - BC = n_1/n_2$ guarantees conservation of phase-space area (brightness theorem).',
        formulaLatex: 'n_1 y_1 \\theta_1 = n_2 y_2 \\theta_2',
      },
      {
        title: 'Gaussian conjugate condition',
        detail: 'A point object maps to a stigmatic image iff matrix element $B = 0$ between object and image planes.',
        formulaLatex: 'B = 0 \\iff \\frac{1}{s_o} + \\frac{1}{s_i} = \\frac{1}{f}',
      },
      {
        title: 'Periodic cavity stability',
        detail: 'A symmetric two-lens/mirror resonator traps rays forever iff the trace satisfies $|A + D| \\le 2$.',
        formulaLatex: '0 \\le g_1 g_2 \\le 1, \\quad g = 1 - \\frac{L}{2f}',
      },
    ],
    derivationSteps: [
      {
        label: 'Building arbitrary optical systems by multiplication',
        explanation:
          'Free-space propagation by distance $d$ yields $\\mathbf{T}(d) = \\begin{pmatrix}1 & d\\\\0 & 1\\end{pmatrix}$, and a thin lens of focal length $f$ yields $\\mathbf{L}(f) = \\begin{pmatrix}1 & 0\\\\-1/f & 1\\end{pmatrix}$. Multiply matrices right-to-left in the exact order light strikes each element.',
        formulaLatex: '\\mathbf{M}_{\\text{sys}} = \\mathbf{M}_N \\cdots \\mathbf{M}_2 \\mathbf{M}_1',
      },
      {
        label: 'Why determinant = 1 governs laser cavities',
        explanation:
          'If $\\det\\mathbf{M} = 1$, eigenvalues satisfy $\\lambda^2 - (A+D)\\lambda + 1 = 0$. When $|A+D| < 2$, eigenvalues lie on the unit circle ($e^{\\pm i\\psi}$) so rays oscillate sinusoidally forever. When $|A+D| > 2$, one eigenvalue exceeds $1$ and rays escape exponentially.',
      },
      {
        label: 'Why this model eventually fails',
        explanation:
          'Linearizing $\\sin\\theta \\approx \\theta$ ignores $\\theta^3/6$ terms. That exact cubic error produces spherical aberration ($W_{040}\\rho^4$), off-axis coma, and bright caustics explored in Chapters 4–5.',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Confocal stable cavity',
        summary: 'At $L = 2f$, $g = 0$ puts eigenvalues at $\\pm i$ for maximum beam stability.',
        formulaLatex: 'L = 2f \\implies g^2 = 0',
        probePatch: {focalLengthF: 1.0, cavitySpacingL: 2.0, sourceDistance: 8.0},
      },
      {
        id: 'caustic',
        title: 'Marginal concentric limit',
        summary: 'At $L = 4f$, $g^2 = 1$ sits right on the stability boundary.',
        formulaLatex: 'L = 4f \\implies g^2 = 1',
        probePatch: {focalLengthF: 0.9, cavitySpacingL: 3.6, sourceDistance: 8.0},
      },
      {
        id: 'grazing',
        title: 'Unstable escaping cavity',
        summary: 'Pushing $L > 4f$ causes ray heights to grow exponentially each round trip.',
        formulaLatex: 'g^2 > 1',
        probePatch: {focalLengthF: 0.7, cavitySpacingL: 3.8, sourceDistance: 8.0},
      },
    ],
    useCases: [
      'Solving multi-lens telescopes, thick-lens principal planes, and nodal points cleanly via $B=0, C=-1/f_{\\text{eff}}$.',
      'Determining trapping stability conditions for curved-mirror laser resonators and periodic lens waveguides.',
    ],
    pitfalls: [
      'Multiplying ABCD matrices left-to-right instead of right-to-left.',
      'Forgetting the factor $n_1/n_2$ in $\\det\\mathbf{M}$ when image and object sit in different refractive media.',
    ],
  },

  fraunhofer_aperture_diffraction: {
    id: 'fraunhofer_aperture_diffraction',
    chapterId: 'huygens_and_diffraction_envelopes',
    index: 9,
    shortTab: 'Fraunhofer Disk',
    title: 'Fraunhofer Slits & Circular Airy Disk',
    subtitle: 'Far-field Fourier diffraction, λ/D resolution limit, and Rayleigh criterion',
    statementLatex:
      'I_{\\text{slit}}(\\theta) = I_0\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2, \\qquad I_{\\text{disk}}(\\theta) = I_0\\left(\\frac{2 J_1(x)}{x}\\right)^2',
    statementProse:
      'In the far field ($z \\gg D^2/\\lambda$), wavefront curvature across an aperture is negligible, so the diffraction pattern is the exact squared Fourier transform of the aperture transmission. Contrasting this $\\lambda/D$ scaling against the $\\lambda^{2/3} R^{1/3}$ fold-caustic scaling on the next page is essential for Olympiad optics.',
    defaultOverlays: {
      rays: false,
      wavefronts: true,
      caustic: false,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_asymptotic_scaling_exponents', 'check_energy_flux_conservation'],
    diagnosticTitle: 'Log-Style Side-Lobe Comparison',
    diagnosticFormulaLatex: '\\theta_{\\text{Rayleigh}} = 1.22\\,\\lambda / D',
    canvasHint: 'Toggle between single slit and circular aperture to compare first zero locations.',
    controls: [
      {
        key: 'apertureShape',
        labelLatex: '\\text{shape}',
        labelText: 'Aperture geometry',
        type: 'select',
        options: [
          {value: 'single_slit', label: 'Single slit (sinc²)'},
          {value: 'circular_disk', label: 'Circular aperture (Airy disk)'},
        ],
      },
      {
        key: 'slitWidthMm',
        labelLatex: 'a / D',
        labelText: 'Aperture width',
        type: 'slider',
        min: 0.05,
        max: 0.6,
        step: 0.01,
        unit: 'mm',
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
        title: 'Linear inverse aperture scaling',
        detail: 'Every fringe angle expands strictly linearly with $\\lambda/a$ (slit) or $1.22\\lambda/D$ (disk).',
        formulaLatex: '\\theta_1^{\\text{slit}} = \\frac{\\lambda}{a}, \\qquad \\theta_1^{\\text{disk}} = 1.22\\,\\frac{\\lambda}{D}',
      },
      {
        title: 'Secondary maximum brightness',
        detail: 'First bright side-lobe carries $4.7\\%$ of peak irradiance for a slit and $1.75\\%$ for a circular disk.',
        formulaLatex: 'I_1/I_0 = 0.0472 \\;(\\text{slit}), \\; 0.0175 \\;(\\text{disk})',
      },
    ],
    derivationSteps: [
      {
        label: 'Why 1.22 appears for a circular pupil',
        explanation:
          'Integrating $e^{-i k \\rho\\sin\\theta\\cos\\phi}$ around the azimuth yields the Bessel function $J_0$, and integrating $\\rho J_0(\\rho)$ over the disk produces $\\frac{2 J_1(x)}{x}$. The first zero of $J_1(x)$ lies at $x_1 \\approx 3.8317$, giving $\\sin\\theta_1 = \\frac{3.8317}{\\pi}\\frac{\\lambda}{D} \\approx 1.2197\\frac{\\lambda}{D}$.',
      },
      {
        label: 'Do not confuse Airy Disk with Airy Function!',
        explanation:
          'The *Airy disk* is the far-field $[2J_1(x)/x]^2$ spot of a circular pupil (scales as $\\lambda/D$). The *Airy function* $\\mathrm{Ai}(\\zeta)$ on the next page describes diffraction across a fold caustic (scales as $\\lambda^{2/3} R^{1/3}$).',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Wide circular telescope',
        summary: 'Large $D$ shrinks the Airy disk sharply toward geometric resolution.',
        formulaLatex: 'D = 0.55\\text{ mm}',
        probePatch: {apertureShape: 'circular_disk', slitWidthMm: 0.55, wavelengthNm: 450},
      },
      {
        id: 'caustic',
        title: 'Narrow red slit',
        summary: 'Small $a$ and long $\\lambda$ fan out strong $\\mathrm{sinc}^2$ lobes.',
        formulaLatex: 'a = 0.08\\text{ mm},\\; \\lambda = 700\\text{ nm}',
        probePatch: {apertureShape: 'single_slit', slitWidthMm: 0.08, wavelengthNm: 700},
      },
      {
        id: 'grazing',
        title: 'Rayleigh resolution match',
        summary: 'Standard green-light circular disk baseline ($\\lambda = 550\\text{ nm}$).',
        formulaLatex: '\\theta_R = 1.22\\,\\lambda / D',
        probePatch: {apertureShape: 'circular_disk', slitWidthMm: 0.2, wavelengthNm: 550},
      },
    ],
    useCases: [
      'Computing telescope angular resolution, laser divergence angles, and confocal pinhole sizes.',
      'Combining single-slit diffraction envelopes with multi-slit grating interference.',
    ],
    pitfalls: [
      'Putting the factor $1.22$ into a rectangular single-slit formula (or forgetting it for a circular aperture).',
      'Applying Fraunhofer formulas inside the Fresnel near field ($z \\lesssim D^2/\\lambda$).',
    ],
  },

  dispersion_group_velocity: {
    id: 'dispersion_group_velocity',
    chapterId: 'anisotropic_and_grin_media',
    index: 20,
    shortTab: 'Dispersion & v_g',
    title: 'Chromatic Dispersion, Group Velocity & Prisms',
    subtitle: 'Normal Cauchy dispersion, phase vs. group index, Abbe number, and angular spread',
    statementLatex:
      'v_p = \\frac{c}{n(\\lambda)}, \\qquad v_g = \\frac{c}{n_g}, \\qquad n_g = n - \\lambda\\,\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda}',
    statementProse:
      'Real optical media respond differently to each frequency. In normal dispersion ($\\mathrm{d}n/\\mathrm{d}\\lambda < 0$), blue light bends more sharply than red light and wave packets travel strictly slower than phase crests ($v_g < v_p$). Coupling prism minimum deviation to $\\mathrm{d}n/\\mathrm{d}\\lambda$ completes the bridge from geometric rays to ultrafast wave propagation.',
    defaultOverlays: {
      rays: true,
      wavefronts: false,
      caustic: false,
      referenceSphere: false,
      normals: false,
      multiplicityHeatmap: false,
    },
    verificationChecks: ['check_snell_and_eikonal_continuity', 'check_asymptotic_scaling_exponents'],
    diagnosticTitle: 'Phase Index n(λ) & Group Index n_g(λ)',
    diagnosticFormulaLatex: 'V_d = \\frac{n_d - 1}{n_F - n_C}',
    canvasHint: 'Steepen dn/dλ to widen the rainbow fan emerging from the prism at minimum deviation.',
    controls: [
      {
        key: 'prismApexDeg',
        labelLatex: 'A',
        labelText: 'Prism apex angle',
        type: 'slider',
        min: 20,
        max: 75,
        step: 1,
        unit: '°',
      },
      {
        key: 'dispersionSlope',
        labelLatex: '\\mathrm{d}n/\\mathrm{d}\\lambda',
        labelText: 'Dispersion slope',
        type: 'slider',
        min: -0.25,
        max: -0.01,
        step: 0.01,
      },
      {
        key: 'indexRatio',
        labelLatex: 'n_0',
        labelText: 'Base glass index',
        type: 'slider',
        min: 1.35,
        max: 1.9,
        step: 0.01,
      },
      {
        key: 'wavelengthNm',
        labelLatex: '\\lambda',
        labelText: 'Probe wavelength',
        type: 'slider',
        min: 380,
        max: 780,
        step: 5,
        unit: 'nm',
      },
    ],
    invariants: [
      {
        title: 'Minimum deviation symmetry',
        detail: 'A prism minimizes total deflection when the internal ray travels parallel to the base ($\\theta_1 = \\theta_4$).',
        formulaLatex: 'n = \\frac{\\sin\\!\\left(\\frac{A + \\delta_{\\min}}{2}\\right)}{\\sin(A/2)}',
      },
      {
        title: 'Phase–group velocity identity',
        detail: 'Since $\\omega = c k / n(k)$, differentiating directly yields Rayleigh’s group velocity formula.',
        formulaLatex: 'v_g = \\frac{\\mathrm{d}\\omega}{\\mathrm{d}k} = v_p - \\lambda\\,\\frac{\\mathrm{d}v_p}{\\mathrm{d}\\lambda}',
      },
      {
        title: 'Achromatic doublet condition',
        detail: 'Two thin lenses cancel longitudinal chromatic shift when their powers balance Abbe numbers.',
        formulaLatex: '\\frac{P_1}{V_1} + \\frac{P_2}{V_2} = 0',
      },
    ],
    derivationSteps: [
      {
        label: 'Why pulse envelopes trail phase crests in glass',
        explanation:
          'Differentiating $k = 2\\pi n(\\lambda)/\\lambda$ gives $\\frac{\\mathrm{d}k}{\\mathrm{d}\\lambda} = -\\frac{2\\pi}{\\lambda^2}(n - \\lambda\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda})$. Because normal glass has $\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda} < 0$, the group index $n_g = n - \\lambda\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda}$ strictly exceeds $n$, so $v_g < v_p$.',
      },
      {
        label: 'Prism chromatic resolving power',
        explanation:
          'By Fermat’s principle, the two extreme rays spanning prism base length $b$ accumulate path difference $b\\,\\Delta n$. Applying Rayleigh’s criterion yields the elegant wavelength-independent-form limit $R = \\lambda/\\Delta\\lambda = b\\,|\\mathrm{d}n/\\mathrm{d}\\lambda|$.',
        formulaLatex: 'R_{\\text{prism}} = \\frac{\\lambda}{\\Delta\\lambda} = b\\left|\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda}\\right|',
      },
    ],
    regimes: [
      {
        id: 'paraxial',
        title: 'Low-dispersion crown glass',
        summary: 'Gentle slope gives high Abbe number and compact spectral spread.',
        formulaLatex: 'dn/d\\lambda = -0.02',
        probePatch: {dispersionSlope: -0.02, prismApexDeg: 45, indexRatio: 1.52},
      },
      {
        id: 'caustic',
        title: 'High-dispersion flint prism',
        summary: 'Steep slope dramatically fans violet from red and slows group velocity.',
        formulaLatex: 'dn/d\\lambda = -0.22',
        probePatch: {dispersionSlope: -0.22, prismApexDeg: 60, indexRatio: 1.72},
      },
      {
        id: 'grazing',
        title: 'Near-TIR apex limit',
        summary: 'High apex angle pushes short wavelengths right up against internal reflection.',
        formulaLatex: 'n\\sin(A/2) \\to 1',
        probePatch: {prismApexDeg: 72, indexRatio: 1.68, dispersionSlope: -0.14},
      },
    ],
    useCases: [
      'Measuring refractive index precisely from minimum deviation angle in spectrometer labs.',
      'Designing achromatic doublets and calculating ultrafast laser pulse delay through optical windows.',
    ],
    pitfalls: [
      'Equating group velocity $v_g$ with phase velocity $c/n$ in dispersive glass or plasma.',
      'Writing $v_g = v_p + \\lambda\\,\\mathrm{d}v_p/\\mathrm{d}\\lambda$ with the wrong sign.',
    ],
  },
};
