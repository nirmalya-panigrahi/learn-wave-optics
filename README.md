# Optica — IPhO Wavefronts, Caustics & Ray Bundles

![React](https://img.shields.io/badge/React-19-0369A1?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)
![KaTeX](https://img.shields.io/badge/Math-KaTeX-0F766E?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest-C2410C?style=flat-square)

An interactive, physics-first learning workbench covering sixteen core IPhO geometric, variational, diffraction, aberration, GRIN, and anisotropic-optics lemmas. Every concept page shares a single unified optical state ($\Sigma_0$, $\Gamma$, $u \in [-1, 1]$, $S$, $k = 2\pi/\lambda$, dispersion slope $\mathrm{d}n/\mathrm{d}\lambda$, and crystal anisotropy parameters) so switching lessons updates overlays, cross-checks, and diagnostic plots without resetting your optical geometry.

## Curriculum Pages (1 Concept Per Page)

1. **Variational Foundations**
   - Fermat stationary-path deformation, $\delta^2 S$ sign flip, and conjugate Morse index
   - Malus-Dupin wavefront orthogonality, Snell refraction, and total internal reflection
   - Eikonal transport, Bouguer’s invariant, Luneburg lens, Maxwell fisheye, and GRIN ducts
   - Gouy phase accumulation across 1D line foci ($-\pi/2$), 2D point foci ($-\pi$), and astigmatic splits
2. **Huygens Envelopes & Diffraction**
   - Secondary-wavelet envelopes and Kirchhoff-Fresnel obliquity factor $K(\theta)$
   - Fresnel half-period zones, Cornu spiral, Arago-Poisson spot, and zone plates
   - Uniform Airy diffraction $\mathrm{Ai}(\zeta)$ and $\lambda^{2/3} R^{1/3}$ fold scaling
   - Angular spectrum truncation, propagating vs. evanescent cutoffs, and Parseval energy bound
3. **Caustics & Catastrophe Singularities**
   - Fold caustics ($A_2$) and Jacobian determinant degeneracy $J(u, s) = 0$
   - Cusp caustics ($A_3$), quartic potential $\Phi(t; a, b)$, and branch multiplicity heatmap
   - Evolute-involute duality for curved reflectors under normal vs. oblique incidence
   - Higher-order internal-reflection caustics (Descartes rainbow orders $p = 1\dots5$ and Alexander’s dark band)
4. **Aberration Surfaces & Ray Bundles**
   - Seidel wavefront deviation $W(\rho, \theta)$, RMS/Strehl readout, and spot-diagram gradient
   - Astigmatic tangential/sagittal focal lines and exact $60^\circ$ full comatic wedge
   - Spherical aberration caustic horn, $\rho^2$/$\rho^3$ scaling, and $3/4$ marginal focus rule
5. **Anisotropic Media**
   - Uniaxial double refraction, spherical vs. ellipsoidal index surfaces, and Poynting walk-off

## Architecture

```mermaid
flowchart TD
  State["useOpticalState (Unified OpticalState v1.1)"]
  Curr["curriculum.ts + curriculumExtensions.ts (5 Chapters · 16 Concepts)"]
  Phys["Physics Engine (pure TS)"]
  Core["variational · huygens · caustics · aberrations"]
  Ext["extensions.ts (GRIN · Gouy · AngSpec · Rainbow · Horn · Uniaxial)"]
  Ver["verification.ts (Live Cross-Checks)"]
  UI["React UI Layer"]
  Canvas["OpticalCanvas (High-DPI 2D + Heatmap + Handles)"]
  Aux["AuxiliaryPlot (Synchronized Diagnostic)"]
  Checks["VerificationStrip (Live Invariant Readouts)"]
  Deck["ControlDeck (Sliders · Boundary Probes · Overlays)"]
  Guide["ConceptGuide (KaTeX Statements & Derivations)"]

  State --> UI
  Curr --> UI
  Phys --> Core
  Phys --> Ext
  Phys --> Ver
  Core --> Canvas
  Ext --> Canvas
  Phys --> Aux
  Ver --> Checks
  UI --> Canvas
  UI --> Aux
  UI --> Checks
  UI --> Deck
  UI --> Guide
```

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` if configuring environment variables locally; no API keys or external backend are required to run Optica.

## Verification & Deployment

```bash
npm test      # Run Vitest unit & integration suite
npm run lint  # TypeScript type-check (tsc --noEmit)
npm run build # Production Vite build
```

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs tests, type-checks, builds with the repository base path, and deploys to GitHub Pages.
