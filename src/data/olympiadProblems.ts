import type {LemmaId, OlympiadProblem} from '../types/optics';

export const OLYMPIAD_PROBLEMS: Record<LemmaId, OlympiadProblem[]> = {
  snell_fresnel_reflection: [
    {
      id: 'sf-1',
      title: 'Brewster Stack Transmission',
      difficulty: 'National',
      sourceNote: 'Standard Olympiad Polarization',
      statement:
        'Unpolarized light of intensity $I_0$ strikes a stack of $N$ parallel glass plates ($n = 1.50$) oriented at Brewster’s angle $\\theta_B$ in air. Assuming each plate is thick enough that reflections add incoherently, show that the transmitted beam approaches pure $p$-polarization and compute the $s$-polarized reflectance at a single air–glass face.',
      hint: 'Use $\\theta_t = 90^\\circ - \\theta_B$ in $r_s = \\frac{\\cos\\theta_B - n\\sin\\theta_B}{\\cos\\theta_B + n\\sin\\theta_B}$ and substitute $n = \\tan\\theta_B$.',
      solutionSteps: [
        'At Brewster’s angle, $\\tan\\theta_B = n$ and $\\theta_t = 90^\\circ - \\theta_B$, so $\\cos\\theta_t = \\sin\\theta_B$.',
        'Thus $r_p = 0$ identically: $100\\%$ of the $p$-component ($I_0/2$) transmits through all $N$ plates.',
        'For $s$-polarization, $r_s = \\frac{\\cos\\theta_B - n\\sin\\theta_B}{\\cos\\theta_B + n\\sin\\theta_B} = \\frac{1 - n^2}{1 + n^2}$.',
        'For $n = 1.50$, $R_s = r_s^2 = \\left(\\frac{1 - 2.25}{1 + 2.25}\\right)^2 = \\left(\\frac{5}{13}\\right)^2 \\approx 0.148$ per interface ($T_s = 0.852$). After $2N$ interfaces, $I_s/I_p \\to 0$ exponentially.',
      ],
      finalAnswerLatex: 'R_s(\\theta_B) = \\left(\\frac{n^2 - 1}{n^2 + 1}\\right)^2 \\approx 14.8\\%',
    },
    {
      id: 'sf-2',
      title: 'Fresnel Rhomb Quarter-Wave Condition',
      difficulty: 'IPhO',
      sourceNote: 'Polarization & TIR Phase',
      statement:
        'A glass prism of index $n = 1.50$ achieves circular polarization using two identical total internal reflections at angle $\\theta$. Derive the equation for the relative phase shift $\\delta = \\phi_p - \\phi_s$ and verify why two reflections yield $\\delta = 45^\\circ$ each.',
      hint: 'Divide $\\tan(\\phi_p/2) = n^2 \\tan(\\phi_s/2)$ using the tangent-difference identity.',
      solutionSteps: [
        'For TIR from $n$ to air ($1$), $\\tan(\\phi_s/2) = \\frac{\\sqrt{n^2\\sin^2\\theta - 1}}{n\\cos\\theta}$ and $\\tan(\\phi_p/2) = n^2 \\tan(\\phi_s/2)$.',
        'Applying $\\tan\\left(\\frac{\\phi_p - \\phi_s}{2}\\right) = \\frac{\\tan(\\phi_p/2) - \\tan(\\phi_s/2)}{1 + \\tan(\\phi_p/2)\\tan(\\phi_s/2)}$ yields $\\tan\\frac{\\delta}{2} = \\frac{\\cos\\theta\\sqrt{n^2\\sin^2\\theta - 1}}{n\\sin^2\\theta}$.',
        'To get a net $90^\\circ$ phase retardance, two reflections each contribute $45^\\circ$, giving $\\tan(22.5^\\circ) = \\sqrt{2} - 1 \\approx 0.4142$. Solving $(1 - s)(n^2 s - 1) = n^2\\tan^2(22.5^\\circ)\\,s^2$ with $s = \\sin^2\\theta$ and $n = 1.50$ yields $2.636\\,s^2 - 3.25\\,s + 1 = 0$, giving the two exact roots $\\theta_1 \\approx 50.2^\\circ$ and $\\theta_2 \\approx 53.3^\\circ$.',
      ],
      finalAnswerLatex: '\\tan\\frac{\\delta}{2} = \\frac{\\cos\\theta\\sqrt{n^2\\sin^2\\theta - 1}}{n\\sin^2\\theta}, \\quad \\theta \\approx 50.2^\\circ \\text{ or } 53.3^\\circ \\;(n = 1.50)',
    },
  ],

  paraxial_abcd_matrices: [
    {
      id: 'abcd-1',
      title: 'Effective Focal Length of a Thick Glass Sphere',
      difficulty: 'National',
      sourceNote: 'Matrix Optics',
      statement:
        'Find the effective focal length $f_{\\text{eff}}$ of a solid glass sphere of radius $R$ and refractive index $n$ in air using ABCD matrices.',
      hint: 'Multiply $\\mathbf{R}_2 \\cdot \\mathbf{T}(2R) \\cdot \\mathbf{R}_1$ and read $C = -1/f_{\\text{eff}}$.',
      solutionSteps: [
        'First interface (air $\\to n$, curvature $+R$): $\\mathbf{R}_1 = \\begin{pmatrix}1 & 0\\\\ -\\frac{n-1}{nR} & \\frac{1}{n}\\end{pmatrix}$.',
        'Drift across diameter $2R$: $\\mathbf{T} = \\begin{pmatrix}1 & 2R\\\\0 & 1\\end{pmatrix}$.',
        'Exit interface ($n \\to$ air, curvature $-R$): $\\mathbf{R}_2 = \\begin{pmatrix}1 & 0\\\\ -\\frac{n-1}{R} & n\\end{pmatrix}$.',
        'Multiplying yields lower-left element $C = -\\frac{n-1}{R}\\left(1 - \\frac{2(n-1)}{n}\\right) - \\frac{n-1}{R} = -\\frac{2(n-1)}{nR}$, so $f_{\\text{eff}} = \\frac{nR}{2(n-1)}$.',
      ],
      finalAnswerLatex: 'f_{\\text{eff}} = \\frac{n R}{2(n - 1)}',
    },
    {
      id: 'abcd-2',
      title: 'Resonator Stability Window',
      difficulty: 'IPhO',
      sourceNote: 'Cavity & Periodic Lens Guide',
      statement:
        'A laser cavity consists of two concave mirrors of radii $R_1$ and $R_2$ separated by distance $L$. Show that rays remain permanently confined if and only if $0 \\le g_1 g_2 \\le 1$, where $g_i = 1 - L/R_i$.',
      hint: 'Compute the trace $A + D$ of one full round trip and impose $|A + D| \\le 2$.',
      solutionSteps: [
        'Each mirror acts like a thin lens of focal length $f_i = R_i/2$, giving round-trip matrix $\\mathbf{M} = \\mathbf{L}_2 \\mathbf{T}(L) \\mathbf{L}_1 \\mathbf{T}(L)$.',
        'Evaluating the diagonal sum gives $A + D = 4g_1 g_2 - 2$.',
        'Since $\\det\\mathbf{M} = 1$, eigenvalues lie on the unit circle iff $-2 \\le 4g_1 g_2 - 2 \\le 2$, which simplifies immediately to $0 \\le g_1 g_2 \\le 1$.',
      ],
      finalAnswerLatex: '0 \\le \\left(1 - \\frac{L}{R_1}\\right)\\left(1 - \\frac{L}{R_2}\\right) \\le 1',
    },
  ],

  fermat_stationary_deformation: [
    {
      id: 'fm-1',
      title: 'Elliptical Mirror Second Variation',
      difficulty: 'IPhO',
      sourceNote: 'Variational Optics',
      statement:
        'A ray travels from one focus $F_1$ to the other focus $F_2$ via reflection at the minor-axis vertex of an ellipse. Compare the sign of $\\delta^2 S$ if the mirror is slightly **less** curved than the ellipse vs. slightly **more** curved than the ellipse.',
      hint: 'Every point on the ellipse has identical total path $F_1 P + P F_2 = 2a$.',
      solutionSteps: [
        'The ellipse through vertex $V$ is a constant-OPL curve ($S = 2a$ everywhere).',
        'If the mirror lies *outside* the ellipse (less curved, larger radius $R > R_{\\text{ellipse}}$), neighboring reflection points have longer OPL ($S > 2a$), so the vertex ray is a strict **minimum** ($\\delta^2 S > 0$).',
        'If the mirror lies *inside* the ellipse (more curved, smaller radius $R < R_{\\text{ellipse}}$), neighboring reflection points lie closer to the foci ($S < 2a$), making the vertex ray a strict **maximum** ($\\delta^2 S < 0$)!',
      ],
      finalAnswerLatex: 'R > R_e: \\delta^2 S > 0 \\;(\\min), \\quad R < R_e: \\delta^2 S < 0 \\;(\\max)',
    },
    {
      id: 'fm-2',
      title: 'Minimum-Time Optical Path in Linear Medium',
      difficulty: 'National',
      sourceNote: 'Brachistochrone Analogy',
      statement:
        'In a medium with $n(y) = n_0 + \\beta y$, a ray leaves $(0, 0)$ horizontally. Find the exact condition linking its local tangent angle $\\theta(y)$ to $y$.',
      hint: 'Translational symmetry along $x$ gives a conserved quantity via Euler–Lagrange.',
      solutionSteps: [
        'Write $S = \\int n(y)\\sqrt{1 + y\'^2}\\,\\mathrm{d}x$. Since $x$ is cyclic, $\\frac{n(y)}{\\sqrt{1 + y\'^2}} = n(y)\\cos\\theta = \\text{const}$.',
        'At $y = 0$, $\\theta = 0$, so $(n_0 + \\beta y)\\cos\\theta = n_0$.',
        'Integrating reveals the ray bends smoothly toward higher refractive index along a catenary profile.',
      ],
      finalAnswerLatex: '(n_0 + \\beta y)\\cos\\theta = n_0',
    },
  ],

  malus_dupin_orthogonality: [
    {
      id: 'md-1',
      title: 'Cartesian Oval for Exact Stigmatic Focusing',
      difficulty: 'IPhO',
      sourceNote: 'Constant-OPL Surfaces',
      statement:
        'A parallel beam in air ($n_1 = 1$) enters a dielectric of index $n_2 > 1$ and must focus perfectly to a single point $F$ at distance $f$ behind the vertex $(0, 0)$. Derive the exact polar/Cartesian equation of the refracting surface.',
      hint: 'Enforce equal optical path length from plane wavefront $x = 0$ to focus $F = (f, 0)$.',
      solutionSteps: [
        'Axial ray OPL from $x = 0$ to $F$ is $S_0 = n_2 f$.',
        'Off-axis ray hitting surface at $(x, y)$ accumulates OPL $S = x + n_2\\sqrt{(f - x)^2 + y^2}$.',
        'Equating $S = S_0$ gives $n_2\\sqrt{(f - x)^2 + y^2} = n_2 f - x$, which simplifies to a hyperbola (for $n_2 < 1$) or ellipse (for $n_2 > 1$) with eccentricity $e = 1/n_2$.',
      ],
      finalAnswerLatex: '(n_2^2 - 1)x^2 + n_2^2 y^2 - 2 n_2 (n_2 - 1) f x = 0',
    },
  ],

  eikonal_and_luneburg_trajectories: [
    {
      id: 'grin-1',
      title: 'Period of a Parabolic GRIN Fiber',
      difficulty: 'National',
      sourceNote: 'Guided-Wave Optics',
      statement:
        'A graded-index fiber has refractive index $n(y) = n_0\\sqrt{1 - g^2 y^2}$. Prove that paraxial rays oscillate sinusoidally and find the spatial pitch length $P$ between consecutive axial crossings.',
      hint: 'Use the exact eikonal equation $\\frac{\\mathrm{d}}{\\mathrm{d}s}(n\\frac{\\mathrm{d}y}{\\mathrm{d}s}) = \\frac{\\partial n}{\\partial y}$ and $\\mathrm{d}x = \\cos\\theta\\,\\mathrm{d}s$.',
      solutionSteps: [
        'Since $n(y)$ is independent of $x$, $n\\frac{\\mathrm{d}x}{\\mathrm{d}s} = C = n_0\\cos\\theta_0$ is strictly conserved.',
        'Thus $\\frac{\\mathrm{d}}{\\mathrm{d}s} = \\frac{C}{n}\\frac{\\mathrm{d}}{\\mathrm{d}x}$, so $\\frac{C^2}{n}\\frac{\\mathrm{d}^2 y}{\\mathrm{d}x^2} = \\frac{\\mathrm{d}n}{\\mathrm{d}y} \\implies C^2 y\'\' = \\frac{1}{2}\\frac{\\mathrm{d}(n^2)}{\\mathrm{d}y} = -n_0^2 g^2 y$.',
        'Notice this is *exact* even beyond small angles! The spatial wavenumber along $x$ is $k_x = \\frac{n_0 g}{C} = \\frac{g}{\\cos\\theta_0}$, so the full sinusoidal period is $P = \\frac{2\\pi\\cos\\theta_0}{g}$ and the distance between **consecutive axial crossings** (one half-period) is $L_{\\text{cross}} = \\frac{\\pi\\cos\\theta_0}{g}$.',
      ],
      finalAnswerLatex: 'L_{\\text{cross}} = \\frac{\\pi\\cos\\theta_0}{g} \\quad (\\text{full pitch } P = 2 L_{\\text{cross}})',
    },
    {
      id: 'grin-2',
      title: 'Maxwell Fisheye Closed Circular Orbits',
      difficulty: 'IPhO',
      sourceNote: 'Classic Conformal Optics',
      statement:
        'In a Maxwell fisheye medium $n(r) = \\frac{n_0}{1 + (r/a)^2}$, show using Bouguer’s invariant that a point source on the circle $r = a$ images perfectly at the diametrically opposite point $(-a, 0)$.',
      hint: 'A circle passing through $(a, 0)$ and $(-a, 0)$ satisfies $r^2 - 2 r y_c \\sin\\theta = a^2$.',
      solutionSteps: [
        'By Bouguer’s invariant, $n(r) r\\sin\\phi = L = \\text{const}$, where $\\sin\\phi = \\frac{r\\,\\mathrm{d}\\theta}{\\mathrm{d}s}$.',
        'Substituting $n(r)$ yields a differential equation whose exact solutions are circles intersecting the circle $r = a$ at diametrically opposite points.',
        'Because inversion through $r = a$ leaves both $r = a$ and the metric $n(r)\\,\\mathrm{d}s$ invariant, every ray launched from $(a, 0)$ must reconverge exactly at $(-a, 0)$!',
      ],
      finalAnswerLatex: 'n(r)r\\sin\\phi = L \\implies \\mathbf{r}_{\\text{img}} = -\\mathbf{r}_{\\text{obj}}',
    },
  ],

  gouy_phase_and_conjugate_jumps: [
    {
      id: 'gouy-1',
      title: 'Lloyd-Like Fringe Inversion Across Focus',
      difficulty: 'IPhO',
      sourceNote: 'Physical Optics Interferometry',
      statement:
        'A coherent Gaussian beam of Rayleigh range $z_R$ passes through a stigmatic focus at $z = 0$ and interferes on axis with a co-propagating plane wave of identical wavenumber $k$. How does the on-axis relative phase change between $z = -5z_R$ and $z = +5z_R$, and what happens to the central spot?',
      hint: 'Evaluate $\\Phi_G(z) = -\\arctan(z/z_R)$ for both transverse axes.',
      solutionSteps: [
        'For a 2D stigmatic Gaussian beam, the Gouy phase equals $\\Phi_G(z) = -\\arctan(z/z_R)$, spanning $-\\pi$ across $z \\in (-\\infty, +\\infty)$.',
        'Evaluating between $z = -5z_R$ and $z = +5z_R$ gives $\\Delta\\Phi_G = -\\arctan(5) - (-\\arctan(-5)) = -2\\arctan(5) \\approx -2.747\\text{ rad} \\approx -0.87\\pi$.',
        'Because the phase flips by nearly $\\pi$ relative to the reference plane wave, a bright central fringe ahead of focus turns dark behind focus.',
      ],
      finalAnswerLatex: '\\Delta\\Phi_G = -2\\arctan(5) \\approx -0.87\\pi \\;(\\text{approaches } -\\pi)',
    },
  ],

  huygens_envelope_construction: [
    {
      id: 'huy-1',
      title: 'Snell’s Law from Huygens Wavelets',
      difficulty: 'Foundational',
      sourceNote: 'Wavefront Construction',
      statement:
        'A plane wavefront strikes a flat boundary at angle $\\theta_i$ to the normal. Using secondary wavelets emitted from the two edges of a beam of width $w$, derive Snell’s law in two lines.',
      hint: 'Compare the distance traveled in medium 1 ($v_1\\Delta t$) with the radius of the wavelet in medium 2 ($v_2\\Delta t$).',
      solutionSteps: [
        'While the upper edge travels distance $v_1\\Delta t$ in medium 1 to reach the interface, the wavelet emitted from the lower contact point expands to radius $v_2\\Delta t$ in medium 2.',
        'Both right triangles share the same interface hypotenuse $L$: $\\sin\\theta_i = \\frac{v_1\\Delta t}{L}$ and $\\sin\\theta_t = \\frac{v_2\\Delta t}{L}$.',
        'Dividing gives $\\frac{\\sin\\theta_i}{\\sin\\theta_t} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1}$.',
      ],
      finalAnswerLatex: 'n_1\\sin\\theta_i = n_2\\sin\\theta_t',
    },
  ],

  fresnel_zones_and_phasors: [
    {
      id: 'frz-1',
      title: 'Intensity Behind a Small Circular Aperture',
      difficulty: 'National',
      sourceNote: 'Fresnel Zone Construction',
      statement:
        'A plane wave of wavelength $\\lambda$ illuminates a circular hole of radius $r$ at distance $d$ from a screen. Find the largest radius $r$ yielding the first maximum of on-axis intensity, and compute the ratio $I/I_{\\text{open}}$.',
      hint: 'On-axis maximum occurs when the aperture exposes exactly the first Fresnel zone ($m = 1$).',
      solutionSteps: [
        'Path difference from rim to axis is $\\sqrt{d^2 + r^2} - d \\approx \\frac{r^2}{2d}$.',
        'Setting $\\frac{r^2}{2d} = \\frac{\\lambda}{2}$ yields $r_1 = \\sqrt{\\lambda d}$.',
        'With the whole wavefront open, $E_{\\text{open}} = E_1/2$. Exposing only zone 1 gives $E = E_1 = 2 E_{\\text{open}}$, so $I = 4 I_{\\text{open}}$!',
      ],
      finalAnswerLatex: 'r_1 = \\sqrt{\\lambda d}, \\qquad I/I_{\\text{open}} = 4',
    },
    {
      id: 'frz-2',
      title: 'Phase-Reversal Fresnel Zone Plate',
      difficulty: 'IPhO',
      sourceNote: 'Diffractive Lenses',
      statement:
        'Suppose a transparent phase plate replaces opaque even zones with a dielectric step shifting phase by $\\pi$. By what factor does the focal intensity increase compared to an ordinary opaque zone plate of identical size?',
      hint: 'Instead of removing even zones, their phasors flip sign to add constructively.',
      solutionSteps: [
        'In an opaque zone plate with $N$ total zones ($N/2$ odd open), $E_{\\text{opaque}} = (N/2) E_1$.',
        'With $\\pi$ phase reversal, even zones flip from $-E_m$ to $+E_m$, so all $N$ zones add in phase: $E_{\\text{phase}} = N E_1 = 2 E_{\\text{opaque}}$.',
        'Squaring the amplitude doubles to a **$4\\times$ intensity gain**!',
      ],
      finalAnswerLatex: 'I_{\\text{phase}} = 4\\,I_{\\text{opaque}} = N^2 I_1',
    },
  ],

  fraunhofer_aperture_diffraction: [
    {
      id: 'frh-1',
      title: 'Double-Slit Missing Orders',
      difficulty: 'Foundational',
      sourceNote: 'Fourier Diffraction',
      statement:
        'Two slits of width $a$ separated center-to-center by $d = 4a$ are illuminated normally by light of wavelength $\\lambda$. Which interference principal maxima are completely suppressed?',
      hint: 'Equate the two-slit maximum $d\\sin\\theta = m\\lambda$ with the single-slit minimum $a\\sin\\theta = p\\lambda$.',
      solutionSteps: [
        'Intensity obeys $I(\\theta) = 4 I_0 \\cos^2\\!\\left(\\frac{\\pi d\\sin\\theta}{\\lambda}\\right)\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2$, with $\\beta = \\frac{\\pi a\\sin\\theta}{\\lambda}$.',
        'A maximum vanishes when $\\frac{m}{p} = \\frac{d}{a} = 4$.',
        'Thus every fourth order $m = \\pm 4, \\pm 8, \\pm 12, \\dots$ is completely missing.',
      ],
      finalAnswerLatex: 'm = 4p \\;(p = \\pm 1, \\pm 2, \\dots)',
    },
    {
      id: 'frh-2',
      title: 'Circular Pupil Resolution of Binary Star',
      difficulty: 'National',
      sourceNote: 'Rayleigh Criterion',
      statement:
        'A telescope with objective diameter $D = 20\\text{ cm}$ observes a binary star at $\\lambda = 550\\text{ nm}$. What is the minimum angular separation (in arcseconds) resolvable by Rayleigh’s criterion?',
      hint: 'Use $\\theta_R = 1.22\\lambda / D$ and convert radians to arcseconds via $\\frac{180 \\times 3600}{\\pi}$.',
      solutionSteps: [
        'Compute $\\theta_R = 1.22 \\times \\frac{5.5 \\times 10^{-7}\\text{ m}}{0.20\\text{ m}} = 3.355 \\times 10^{-6}\\text{ rad}$.',
        'Multiply by $206265\\text{ arcsec/rad}$: $\\theta_R \\approx 0.69^{\\prime\\prime}$.',
      ],
      finalAnswerLatex: '\\theta_R \\approx 0.69^{\\prime\\prime}',
    },
  ],

  airy_diffraction_envelopes: [
    {
      id: 'airy-1',
      title: 'Supernumerary Rainbow Spacing Scaling',
      difficulty: 'IPhO',
      sourceNote: 'Airy Rainbow Theory',
      statement:
        'How does the angular spacing $\\Delta\\theta$ between the primary rainbow peak and its first supernumerary arc depend on raindrop radius $a$ and wavelength $\\lambda$?',
      hint: 'Use the dimensionless Airy variable $\\zeta = (2k^2/R)^{1/3} x_\\perp$ with $x_\\perp \\propto R\\,\\Delta\\theta$ and caustic radius $R \\propto a$, so $\\zeta \\propto k^{2/3} R^{2/3} \\Delta\\theta$.',
      solutionSteps: [
        'Near a fold caustic, peak positions sit at fixed zeros/extrema of $\\mathrm{Ai}(\\zeta)$, so $\\Delta\\zeta = \\text{const}$.',
        'Since $\\zeta \\propto \\left(\\frac{k^2}{a}\\right)^{1/3} (a\\,\\Delta\\theta) = k^{2/3} a^{2/3}\\Delta\\theta$, we get $\\Delta\\theta \\propto (\\lambda/a)^{2/3}$.',
        'Smaller droplets (drizzle or mist) produce *much wider*, paler supernumerary bands—exactly as observed in nature!',
      ],
      finalAnswerLatex: '\\Delta\\theta \\propto \\left(\\frac{\\lambda}{a}\\right)^{2/3}',
    },
  ],

  angular_spectrum_truncation: [
    {
      id: 'ang-1',
      title: 'Evanescent Decay Length Beyond a Grating',
      difficulty: 'IPhO',
      sourceNote: 'Fourier / Near-Field Optics',
      statement:
        'A fine grating of period $d = 0.4\\lambda$ is illuminated normally in air. Calculate the propagation distance $z_{1/e}$ at which the first-order diffracted wave amplitude falls to $1/e$ of its surface value.',
      hint: 'First diffraction order has $k_x = 2\\pi/d > k = 2\\pi/\\lambda$.',
      solutionSteps: [
        'Compute $\\kappa_z = \\sqrt{k_x^2 - k^2} = \\frac{2\\pi}{\\lambda}\\sqrt{\\left(\\frac{\\lambda}{d}\\right)^2 - 1} = \\frac{2\\pi}{\\lambda}\\sqrt{2.5^2 - 1} = \\frac{2\\pi}{\\lambda}\\sqrt{5.25}$.',
        'Amplitude decays as $e^{-\\kappa_z z}$, so $z_{1/e} = \\frac{1}{\\kappa_z} = \\frac{\\lambda}{2\\pi\\sqrt{5.25}} \\approx 0.069\\,\\lambda$.',
      ],
      finalAnswerLatex: 'z_{1/e} \\approx 0.069\\,\\lambda',
    },
  ],

  caustic_fold_singularity: [
    {
      id: 'fold-1',
      title: 'Coffee-Cup Nephroid Caustic Cusp',
      difficulty: 'IPhO',
      sourceNote: 'Circular Mirror Reflection',
      statement:
        'Parallel rays enter a semicircular cylindrical mirror of radius $R$ along the $x$-axis. Find the distance of the caustic cusp from the center of the circle.',
      hint: 'Trace a ray hitting at angle $\\theta$ from the axis and set the Jacobian $J = 0$ (or differentiate the reflected ray family w.r.t. $\\theta$).',
      solutionSteps: [
        'A ray hitting $(R\\cos\\theta, R\\sin\\theta)$ reflects along direction $(-\\cos 2\\theta, -\\sin 2\\theta)$.',
        'Writing $\\mathbf{X}(\\theta, s) = R(\\cos\\theta, \\sin\\theta) - s(\\cos 2\\theta, \\sin 2\\theta)$ and solving $\\partial_\\theta \\mathbf{X} \\times \\hat{\\mathbf{r}} = 0$ gives $s = \\frac{R}{2}\\cos\\theta$.',
        'Evaluating at $\\theta = 0$ places the cusp at $x = R - \\frac{R}{2} = \\frac{R}{2}$—the paraxial focus!',
      ],
      finalAnswerLatex: 's_c(\\theta) = \\frac{R}{2}\\cos\\theta, \\quad \\text{cusp at } x = \\frac{R}{2}',
    },
  ],

  caustic_cusp_singularity: [
    {
      id: 'cusp-1',
      title: 'Deriving the Semicubical Parabola',
      difficulty: 'IPhO',
      sourceNote: 'Catastrophe Optics',
      statement:
        'From the canonical $A_3$ generating function $\\Phi(t; a, b) = \\frac{t^4}{4} + \\frac{a t^2}{2} + b t$, derive the exact curve in $(a, b)$-space where two rays coalesce.',
      hint: 'Enforce both $\\Phi\'(t) = 0$ and $\\Phi\'\'(t) = 0$ simultaneously and eliminate $t$.',
      solutionSteps: [
        'Stationarity gives $\\Phi\'(t) = t^3 + a t + b = 0$.',
        'Degeneracy (coalescence) gives $\\Phi\'\'(t) = 3t^2 + a = 0 \\implies t^2 = -a/3$ (requires $a \\le 0$).',
        'Substitute $a = -3t^2$ into the first equation: $b = 2t^3$. Squaring both relations gives $b^2 = 4t^6 = 4(-a/3)^3$, i.e., $4a^3 + 27b^2 = 0$.',
      ],
      finalAnswerLatex: '4a^3 + 27b^2 = 0',
    },
  ],

  evolute_caustic_duality: [
    {
      id: 'ev-1',
      title: 'Evolute of a Parabola Mirror',
      difficulty: 'National',
      sourceNote: 'Differential Geometry & Optics',
      statement:
        'Find the evolute of the parabola $x = \\frac{y^2}{4f}$ (the caustic of rays launched along the local surface normals—*not* a flat parallel axial beam, which focuses stigmatically to $(f, 0)$).',
      hint: 'Compute center of curvature $(x_c, y_c) = \\mathbf{r} + \\frac{1}{\\kappa}\\hat{\\mathbf{n}}$ using $y = 2ft$.',
      solutionSteps: [
        'Parameterize $\\mathbf{r}(t) = (f t^2, 2f t)$, so $\\mathbf{r}\'(t) = (2ft, 2f)$ and $\\mathbf{r}\'\'(t) = (2f, 0)$.',
        'Using the curvature center formula yields $x_c = 2f + 3ft^2$ and $y_c = -2ft^3$.',
        'Eliminating $t$ produces the semicubical parabola cusp at $(2f, 0)$—distinct from the parallel-beam point focus at $(f, 0)$.',
      ],
      finalAnswerLatex: '27 f y_c^2 = 4(x_c - 2f)^3',
    },
  ],

  rainbow_descartes_and_order_caustics: [
    {
      id: 'rb-1',
      title: 'Primary & Secondary Rainbow Angular Separation',
      difficulty: 'IPhO',
      sourceNote: 'Classic Atmospheric Optics',
      statement:
        'For water droplets with $n = 4/3$, derive the angle of the primary bow ($p=2$) and secondary bow ($p=3$) from the anti-solar point, confirming the width of Alexander’s dark band.',
      hint: 'Use $\\cos^2\\theta_i = \\frac{n^2 - 1}{p^2 - 1}$ and $\\Theta_p = (p-1)\\pi + 2\\theta_i - 2p\\theta_r$.',
      solutionSteps: [
        'For $p=2$: $\\cos^2\\theta_i = \\frac{7/9}{3} = \\frac{7}{27} \\implies \\theta_i \\approx 59.39^\\circ$, $\\theta_r \\approx 40.20^\\circ$. Deflection is $180^\\circ + 2(59.39^\\circ) - 4(40.20^\\circ) = 137.98^\\circ$, so $180^\\circ - 137.98^\\circ \\approx 42.0^\\circ$ from anti-solar.',
        'For $p=3$: $\\cos^2\\theta_i = \\frac{7/9}{8} = \\frac{7}{72} \\implies \\theta_i \\approx 71.82^\\circ$, $\\theta_r \\approx 45.43^\\circ$. Anti-solar angle is $230.9^\\circ - 180^\\circ \\approx 50.9^\\circ$.',
        'Alexander’s dark band spans $50.9^\\circ - 42.0^\\circ \\approx 8.9^\\circ$.',
      ],
      finalAnswerLatex: '\\theta_1 \\approx 42.0^\\circ, \\; \\theta_2 \\approx 50.9^\\circ, \\; \\Delta\\theta \\approx 8.9^\\circ',
    },
  ],

  seidel_wavefront_surfaces: [
    {
      id: 'sei-1',
      title: 'Optimal Defocus Balance for Spherical Aberration',
      difficulty: 'IPhO',
      sourceNote: 'Maréchal Criterion',
      statement:
        'A circular pupil carries primary spherical aberration plus defocus: $W(\\rho) = W_{040}\\rho^4 + W_{20}\\rho^2$. Find the value of $W_{20}$ that minimizes the RMS wavefront error $\\sigma_W$ across the disk $\\rho \\in [0, 1]$.',
      hint: 'Minimize $\\langle W^2 \\rangle - \\langle W \\rangle^2$ where $\\langle \\rho^{2k} \\rangle = \\frac{1}{k+1}$.',
      solutionSteps: [
        'For a circular disk with uniform weighting $2\\rho\\,\\mathrm{d}\\rho$, $\\langle\\rho^2\\rangle = \\frac{1}{2}$, $\\langle\\rho^4\\rangle = \\frac{1}{3}$, $\\langle\\rho^6\\rangle = \\frac{1}{4}$, $\\langle\\rho^8\\rangle = \\frac{1}{5}$.',
        'Computing $\\sigma_W^2 = \\langle W^2\\rangle - \\langle W\\rangle^2 = \\frac{4}{45}W_{040}^2 + \\frac{1}{6}W_{040}W_{20} + \\frac{1}{12}W_{20}^2$.',
        'Setting $\\frac{\\partial(\\sigma_W^2)}{\\partial W_{20}} = 0$ gives $W_{20} = -W_{040}$ and $\\sigma_{\\min} = \\frac{|W_{040}|}{6\\sqrt{5}}$—a $4\\times$ improvement over best paraxial focus!',
      ],
      finalAnswerLatex: 'W_{20} = -W_{040}, \\qquad \\sigma_{\\min} = \\frac{|W_{040}|}{6\\sqrt{5}}',
    },
  ],

  astigmatism_and_coma_bundles: [
    {
      id: 'ac-1',
      title: 'Exact Opening Angle of Third-Order Coma',
      difficulty: 'IPhO',
      sourceNote: 'Aberration Geometry',
      statement:
        'Given comatic wavefront error $W = W_{131} H (x_p^2 + y_p^2) y_p$, prove that every circular pupil zone maps to a circle tangent to two straight lines forming a $60^\\circ$ full wedge.',
      hint: 'Differentiate with respect to $x_p$ and $y_p$ in polar pupil coordinates $x_p = \\rho\\sin\\theta, y_p = \\rho\\cos\\theta$.',
      solutionSteps: [
        '$\\Delta x \\propto \\partial_{x_p} W = 2 W_{131} H x_p y_p = W_{131} H \\rho^2\\sin(2\\theta)$.',
        '$\\Delta y \\propto \\partial_{y_p} W = W_{131} H(x_p^2 + 3y_p^2) = W_{131} H \\rho^2(2 + \\cos 2\\theta)$.',
        'Each ring $\\rho$ traces a circle of radius $r_c = W_{131}H\\rho^2$ centered at $(0, 2r_c)$. The tangent angle satisfies $\\sin\\theta_{\\text{half}} = \\frac{r_c}{2r_c} = \\frac{1}{2} \\implies \\theta_{\\text{half}} = 30^\\circ$, so the full wedge is exactly $60^\\circ$.',
      ],
      finalAnswerLatex: '\\theta_{\\text{full}} = 2\\arcsin(1/2) = 60^\\circ',
    },
  ],

  spherical_aberration_caustic_horn: [
    {
      id: 'sh-1',
      title: 'Best Focus Plane of a Spherical Mirror',
      difficulty: 'National',
      sourceNote: 'Classic Optics Problem',
      statement:
        'Parallel rays strike a concave spherical mirror of radius $R$ at heights up to $h \\ll R$. Show that longitudinal spherical aberration scales as $h^2$ and locate the circle of least confusion.',
      hint: 'Use the exact axial intercept $x_f(h) = R\\left(1 - \\frac{1}{2\\cos\\theta}\\right)$ with $\\sin\\theta = h/R$.',
      solutionSteps: [
        'Expanding $\\frac{1}{\\cos\\theta} = 1 + \\frac{\\theta^2}{2} + \\cdots \\approx 1 + \\frac{h^2}{2R^2}$ gives $x_f(h) \\approx \\frac{R}{2} - \\frac{h^2}{4R}$.',
        'So $\\text{LSA} = \\frac{h_{\\max}^2}{4R}$ scales cleanly as $h_{\\max}^2$.',
        'Setting the height of the marginal ray equal in magnitude to the opposing extremum of intermediate rays ($\\frac{\\mathrm{d}y}{\\mathrm{d}h} = 0$) places the minimum-blur plane at $z_{\\text{CLC}} = \\frac{R}{2} - \\frac{3}{4}\\text{LSA}$.',
      ],
      finalAnswerLatex: '\\text{LSA} = \\frac{h^2}{4R}, \\qquad z_{\\text{CLC}} = \\frac{R}{2} - \\frac{3}{4}\\text{LSA}',
    },
  ],

  uniaxial_walkoff_and_double_refraction: [
    {
      id: 'ux-1',
      title: 'Maximum Walk-Off Angle in Calcite',
      difficulty: 'IPhO',
      sourceNote: 'Crystal Optics',
      statement:
        'A light wave propagates inside calcite ($n_o = 1.658$, $n_e = 1.486$) with its wavevector $\\mathbf{k}$ making angle $\\theta$ with the optic axis. Find the maximum possible walk-off angle $\\delta_{\\max}$ between $\\mathbf{k}$ and Poynting vector $\\mathbf{S}$.',
      hint: 'The angle between $\\mathbf{k}$ and the normal to the ellipse $(k_x/n_e)^2 + (k_z/n_o)^2 = 1$ satisfies $\\tan\\delta = \\frac{|n_o^2 - n_e^2|\\tan\\theta}{n_e^2 + n_o^2\\tan^2\\theta}$.',
      solutionSteps: [
        'Differentiating the ellipse equation gives Poynting direction $\\tan\\theta_S = \\frac{n_o^2}{n_e^2}\\tan\\theta$.',
        'Using $\\tan(\\theta_S - \\theta) = \\frac{(n_o^2 - n_e^2)\\tan\\theta}{n_e^2 + n_o^2\\tan^2\\theta}$ and maximizing via AM-GM gives $\\tan\\theta_{\\text{opt}} = n_e/n_o$.',
        'Thus $\\tan\\delta_{\\max} = \\frac{|n_o^2 - n_e^2|}{2 n_o n_e} \\approx 0.1097 \\implies \\delta_{\\max} \\approx 6.26^\\circ$!',
      ],
      finalAnswerLatex: '\\tan\\delta_{\\max} = \\frac{|n_o^2 - n_e^2|}{2 n_o n_e} \\implies \\delta_{\\max} \\approx 6.26^\\circ',
    },
  ],

  dispersion_group_velocity: [
    {
      id: 'disp-1',
      title: 'Minimum Deviation & Dispersion Power of a Prism',
      difficulty: 'National',
      sourceNote: 'Spectrometer Optics',
      statement:
        'A crown-glass prism with apex angle $A = 60^\\circ$ has $n_d = 1.520$ and $\\mathrm{d}n/\\mathrm{d}\\lambda = -0.050\\,\\mu\\text{m}^{-1}$ near $\\lambda = 588\\text{ nm}$. Find the angular dispersion $\\mathrm{d}\\delta/\\mathrm{d}\\lambda$ at minimum deviation and the minimum base width $b$ needed to resolve the sodium doublet ($\\Delta\\lambda = 0.6\\text{ nm}$).',
      hint: 'Differentiate $n\\sin(A/2) = \\sin\\left(\\frac{A + \\delta_{\\min}}{2}\\right)$ and apply $R = b|\\mathrm{d}n/\\mathrm{d}\\lambda|$.',
      solutionSteps: [
        'At minimum deviation, $\\sin\\left(\\frac{A+\\delta}{2}\\right) = 1.520\\sin 30^\\circ = 0.760$, so $\\cos\\left(\\frac{A+\\delta}{2}\\right) = 0.650$.',
        'Differentiating yields $\\left|\\frac{\\mathrm{d}\\delta}{\\mathrm{d}\\lambda}\\right| = \\frac{2\\sin(A/2)}{\\cos((A+\\delta)/2)}\\left|\\frac{\\mathrm{d}n}{\\mathrm{d}\\lambda}\\right| = \\frac{1.0}{0.650}(0.050) \\approx 0.077\\text{ rad}/\\mu\\text{m}$.',
        'To resolve $\\Delta\\lambda = 0.6\\text{ nm}$, we need $R = \\frac{588}{0.6} = 980 = b(0.050\\,\\mu\\text{m}^{-1}) \\implies b = 1.96\\text{ cm}$.',
      ],
      finalAnswerLatex: 'b = \\frac{\\lambda}{\\Delta\\lambda\\,|\\mathrm{d}n/\\mathrm{d}\\lambda|} \\approx 1.96\\text{ cm}',
    },
  ],
};
