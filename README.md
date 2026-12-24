# Optica — IPhO Wavefronts, Caustics & Ray Bundles

![React](https://img.shields.io/badge/React-19-0369A1?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)
![KaTeX](https://img.shields.io/badge/Math-KaTeX-0F766E?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest-C2410C?style=flat-square)

An interactive, physics-first learning workbench covering **20 core geometric, variational, diffraction, caustic, aberration, GRIN, anisotropic, and dispersion concepts** across 6 chapters—complete with an introductory **Overview** roadmap and **Olympiad practice problems** (with hints and step-by-step KaTeX solutions) on every lesson. Every concept page binds to a single unified optical state ($\Sigma_0$, $\Gamma$, $u \in [-1, 1]$, $S$, $k = 2\pi/\lambda$, dispersion slope $\mathrm{d}n/\mathrm{d}\lambda$, and crystal anisotropy parameters) so switching lessons updates overlays, cross-checks, and diagnostic plots without resetting your optical geometry.

## Curriculum Progression (Overview + 6 Chapters · 20 Concepts)

0. **Overview & Basics Hero** — Refractive index, optical path length, wavefronts vs. rays, shared optical state contract, and clickable 6-chapter progression roadmap.
1. **Ray Optics, Fresnel Reflection & Paraxial Systems**
   - `01` Snell’s law, Fresnel $s/p$ reflectance, Brewster angle, and TIR phase shifts
   - `02` Paraxial thin-lens imaging, $2\times 2$ ABCD ray-transfer matrices, and resonator stability
2. **Variational Foundations and Wavefront Geometry**
   - `03` Fermat stationary-path deformation, $\delta^2 S$ sign flip, and conjugate Morse index
   - `04` Malus-Dupin wavefront orthogonality, Snell refraction, and total internal reflection
   - `05` Eikonal transport, Bouguer’s invariant, Luneburg lens, Maxwell fisheye, and GRIN ducts
   - `06` Gouy phase accumulation across 1D line foci ($-\pi/2$), 2D point foci ($-\pi$), and astigmatic splits
3. **Huygens Envelopes and Diffraction Limits**
   - `07` Secondary-wavelet envelopes and Kirchhoff-Fresnel obliquity factor $K(\theta)$
   - `08` Fresnel half-period zones, Cornu spiral, Arago-Poisson spot, and zone plates
   - `09` Fraunhofer single-slit ($\mathrm{sinc}^2$) & circular Airy disk ($\lambda/D$ Rayleigh limit)
   - `10` Uniform Airy diffraction $\mathrm{Ai}(\zeta)$ and $\lambda^{2/3} R^{1/3}$ fold scaling
   - `11` Angular spectrum truncation, propagating vs. evanescent cutoffs, and Parseval energy bound
4. **Caustics and Catastrophe Singularities**
   - `12` Fold caustics ($A_2$) and Jacobian determinant degeneracy $J(u, s) = 0$
   - `13` Cusp caustics ($A_3$), quartic potential $\Phi(t; a, b)$, and branch multiplicity heatmap
   - `14` Evolute-involute duality for curved reflectors under normal vs. oblique incidence
   - `15` Higher-order internal-reflection caustics (Descartes rainbow orders $p = 1\dots5$ and Alexander’s dark band)
5. **Aberration Surfaces and Ray Bundles**
   - `16` Seidel wavefront deviation $W(\rho, \theta)$, RMS/Strehl readout, and spot-diagram gradient
   - `17` Astigmatic tangential/sagittal focal lines and exact $60^\circ$ full comatic wedge
   - `18` Spherical aberration caustic horn, $\rho^2$/$\rho^3$ scaling, and $3/4$ marginal focus rule
6. **Anisotropic Crystals & Chromatic Dispersion**
   - `19` Uniaxial double refraction, spherical vs. ellipsoidal index surfaces, and Poynting walk-off
   - `20` Chromatic Cauchy dispersion, phase vs. group velocity ($n_g = n - \lambda\,\mathrm{d}n/\mathrm{d}\lambda$), Abbe number, and prism minimum deviation

## Architecture

```mermaid
flowchart TD
  State["useOpticalState (Unified OpticalState v1.2 + pageView)"]
  Curr["curriculum.ts + curriculumFoundations.ts + curriculumExtensions.ts (6 Chapters · 20 Concepts)"]
  Prob["olympiadProblems.ts (Hints + Step-by-Step KaTeX Solutions)"]
  Phys["Physics Engine (pure TS)"]
  Core["variational · huygens · caustics · aberrations"]
  Found["foundations.ts (Fresnel · ABCD · Fraunhofer · Dispersion)"]
  Ext["extensions.ts (GRIN · Gouy · AngSpec · Rainbow · Horn · Uniaxial)"]
  Ver["verification.ts (Live Cross-Checks)"]
  UI["React UI Layer"]
  Overview["OverviewPage (Hero · Basics · Roadmap)"]
  Canvas["OpticalCanvas (High-DPI 2D + Heatmap + Handles)"]
  Aux["AuxiliaryPlot (Synchronized Diagnostic)"]
  Checks["VerificationStrip (Live Invariant Readouts)"]
  Deck["ControlDeck (Sliders · Boundary Probes · Overlays)"]
  Guide["ConceptGuide + OlympiadSection"]

  State --> UI
  Curr --> UI
  Prob --> Guide
  Phys --> Core
  Phys --> Found
  Phys --> Ext
  Phys --> Ver
  Core --> Canvas
  Found --> Canvas
  Ext --> Canvas
  Phys --> Aux
  Ver --> Checks
  UI --> Overview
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
