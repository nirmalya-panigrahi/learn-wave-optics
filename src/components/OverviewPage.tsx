import {ArrowRight} from 'lucide-react';
import {CHAPTERS, LEMMAS} from '../data/curriculum';
import {OLYMPIAD_PROBLEMS} from '../data/olympiadProblems';
import type {LemmaId} from '../types/optics';
import {MathTex, RichMathText} from './MathTex';

interface OverviewPageProps {
  onSelectLemma: (id: LemmaId) => void;
}

const BASICS_ITEMS = [
  {
    title: 'Refractive index & wave speed',
    latex: 'n = \\frac{c}{v}, \\qquad \\lambda_n = \\frac{\\lambda_0}{n}',
    text: 'Inside a dielectric medium, optical frequency stays fixed while wave speed drops by $n$, compressing the wavelength and advancing phase faster per unit length.',
  },
  {
    title: 'Optical path length & phase',
    latex: 'S[\\gamma] = \\int_{\\gamma} n(\\mathbf{r})\\,\\mathrm{d}s, \\qquad \\Phi = k_0 S',
    text: 'Optical path length measures equivalent vacuum travel distance. Two rays arriving at a detector interfere constructively or destructively according to $k_0 \\Delta S$.',
  },
  {
    title: 'Wavefronts vs. rays',
    latex: '\\nabla S = n\\,\\hat{\\mathbf{t}}, \\qquad \\mathbf{r}\'(s) \\perp \\Sigma(S)',
    text: 'In isotropic media, rays run perpendicular to surfaces of constant phase $\\Sigma(S)$. In anisotropic crystals, energy flux separates from the wave normal.',
  },
  {
    title: 'Three regimes of optics',
    latex: '\\text{Rays } \\to \\text{ Caustics } \\to \\text{ Waves}',
    text: 'Geometric optics tracks stationary paths; catastrophe theory classifies bright envelopes where rays coalesce; diffraction replaces infinities with smooth Airy and Fresnel fringes.',
  },
];

export function OverviewPage({onSelectLemma}: OverviewPageProps) {
  const totalConcepts = CHAPTERS.reduce((sum, ch) => sum + ch.lemmas.length, 0);
  const totalProblems = Object.values(OLYMPIAD_PROBLEMS).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-16 pb-16">
      {/* Hero section */}
      <section className="grid grid-cols-1 gap-10 border-b border-slate-200 pb-12 pt-4 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="text-xs font-medium text-slate-500 font-mono tabular-nums">
            {CHAPTERS.length} chapters · {totalConcepts} interactive lessons · {totalProblems} Olympiad problems
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
            From Snell’s law to wavefronts, caustics, and diffraction.
          </h1>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-slate-600">
            <RichMathText text="Every interactive lesson binds to one shared optical geometry—an initial wavefront $\Sigma_0$, a refractive or reflective boundary $\Gamma$, and a ray family $\gamma(u)$. Switch concepts to inspect new phase invariants, caustics, and Olympiad derivations without resetting your experiment." />
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => {
                onSelectLemma('snell_fresnel_reflection');
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#075985] cursor-pointer"
            >
              <span>Start Lesson 01</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#progression"
              className="inline-flex min-h-[42px] items-center px-2 text-sm font-medium text-slate-700 underline-offset-4 hover:text-slate-900 hover:underline"
            >
              Browse progression
            </a>
          </div>
        </div>

        {/* Clean inline SVG progression diagram */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <svg
            viewBox="0 0 360 220"
            role="img"
            aria-label="Schematic showing parallel rays bending across a curved boundary to form a bright cusp caustic and diffraction fringes"
            className="h-auto w-full"
          >
            <defs>
              <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(15,23,42,0.06)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="360" height="220" fill="url(#hero-grid)" rx="6" />

            {/* Axis */}
            <line x1="16" y1="110" x2="344" y2="110" stroke="rgba(15,23,42,0.18)" strokeDasharray="4 4" strokeWidth="1" />

            {/* Incoming plane wavefronts */}
            <line x1="36" y1="42" x2="36" y2="178" stroke="#0F766E" strokeWidth="1.6" strokeOpacity="0.6" />
            <line x1="68" y1="42" x2="68" y2="178" stroke="#0F766E" strokeWidth="1.6" strokeOpacity="0.6" />

            {/* Curved optical interface Gamma */}
            <path
              d="M 118 28 Q 92 110 118 192"
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <text x="108" y="20" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#0F172A" textAnchor="middle">
              Γ
            </text>

            {/* Family of incoming + converging rays forming cusp envelope */}
            {[-64, -46, -28, -10, 10, 28, 46, 64].map((dy) => {
              const yHit = 110 + dy;
              const xHit = 105 + (dy * dy) / 315;
              const focusX = 248 - Math.abs(dy) * 0.72;
              const slope = -dy / Math.max(40, focusX - xHit);
              const xEnd = 338;
              const yEnd = yHit + slope * (xEnd - xHit);
              return (
                <g key={dy}>
                  <line x1="20" y1={yHit} x2={xHit} y2={yHit} stroke="#0369A1" strokeOpacity="0.45" strokeWidth="1.2" />
                  <line x1={xHit} y1={yHit} x2={xEnd} y2={yEnd} stroke="#0369A1" strokeOpacity="0.72" strokeWidth="1.2" />
                </g>
              );
            })}

            {/* Cusp caustic envelope */}
            <path
              d="M 178 164 Q 214 114 252 110 Q 214 106 178 56"
              fill="none"
              stroke="#C2410C"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Airy fringe oscillation preview on right */}
            <path
              d="M 294 52 C 304 60, 286 72, 304 82 C 316 90, 290 100, 326 110 C 290 120, 316 130, 304 138 C 286 148, 304 160, 294 168"
              fill="none"
              stroke="#0F766E"
              strokeWidth="1.8"
            />

            {/* Minimal labels */}
            <text x="52" y="206" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F766E" textAnchor="middle">
              Σ₀ wavefront
            </text>
            <text x="218" y="206" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#C2410C" textAnchor="middle">
              J = 0 caustic
            </text>
            <text x="310" y="206" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0369A1" textAnchor="middle">
              Ai(ζ)
            </text>
          </svg>
        </div>
      </section>

      {/* Basics Primer */}
      <section aria-label="Fundamentals of optics" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            The essentials in four equations
          </h2>
          <p className="max-w-2xl text-sm text-slate-600">
            Every chapter builds directly on these four ideas—from basic planar reflection to singular caustics and birefringence.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          {BASICS_ITEMS.map((item) => (
            <div key={item.title} className="flex flex-col gap-2 border-t border-slate-200 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <div className="overflow-x-auto py-1 text-sm text-slate-900">
                <MathTex latex={item.latex} />
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                <RichMathText text={item.text} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Unified Canvas State Contract */}
      <section aria-label="Shared canvas state" className="rounded-xl border border-slate-200 bg-white px-6 py-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">One shared optical bench</h2>
            <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-slate-600">
              <RichMathText text="All 20 lessons share the same launch parameter $u \in [-1, 1]$, arc-length $s$, ray tangent $\hat{\mathbf{t}}$, and phase $\Phi = k S$. Adjusting boundary curvature $\kappa$, index ratio $n_2/n_1$, or wavelength $\lambda$ in one lesson persists as you step into the next." />
            </p>
          </div>
          <div className="shrink-0 font-mono text-xs text-slate-500">
            (u, s, t̂, Φ = kS)
          </div>
        </div>
      </section>

      {/* 6-Chapter Learning Progression Roadmap */}
      <section id="progression" aria-label="Learning progression" className="flex flex-col gap-8">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Learning progression
          </h2>
          <p className="max-w-2xl text-sm text-slate-600">
            Topics are sequenced from planar rays to full wave singularities and dispersive crystals, including bridge lessons that prevent common jumps.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-slate-200 border-t border-slate-200">
          {CHAPTERS.map((chapter, chIdx) => (
            <div
              key={chapter.id}
              className="grid grid-cols-1 gap-5 py-7 lg:grid-cols-12 lg:gap-8"
            >
              <div className="flex flex-col gap-2 lg:col-span-5">
                <div className="font-mono text-xs text-slate-400">
                  Chapter {String(chIdx + 1).padStart(2, '0')}
                </div>
                <h3 className="text-base font-semibold tracking-tight text-slate-900">
                  {chapter.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {chapter.overviewGoal}
                </p>
                <div className="mt-1 overflow-x-auto text-xs text-slate-800">
                  <MathTex latex={chapter.keyRelationLatex} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-7">
                {chapter.lemmas.map((lemmaId) => {
                  const lemma = LEMMAS[lemmaId];
                  const problemCount = OLYMPIAD_PROBLEMS[lemmaId]?.length ?? 0;
                  return (
                    <button
                      key={lemmaId}
                      type="button"
                      onClick={() => {
                        onSelectLemma(lemmaId);
                        window.scrollTo({top: 0, behavior: 'smooth'});
                      }}
                      className="group flex min-h-[76px] flex-col justify-between rounded-lg border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-[#0369A1]/60 hover:bg-slate-50/70 cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[11px] tabular-nums text-slate-400">
                          {String(lemma.index).padStart(2, '0')}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {problemCount} {problemCount === 1 ? 'problem' : 'problems'}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <div className="text-sm font-semibold text-slate-900 group-hover:text-[#0369A1]">
                          {lemma.shortTab}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {lemma.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
