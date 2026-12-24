import {OLYMPIAD_PROBLEMS} from '../data/olympiadProblems';
import type {LemmaContent, OpticalState} from '../types/optics';
import {MathTex, RichMathText} from './MathTex';
import {OlympiadSection} from './OlympiadSection';

interface ConceptGuideProps {
  lemma: LemmaContent;
  onApplyPatch: (patch: Partial<Omit<OpticalState, 'overlays'>>) => void;
}

export function ConceptGuide({lemma, onApplyPatch}: ConceptGuideProps) {
  return (
    <section
      aria-label="Concept explanation and mathematical foundations"
      className="mx-auto mt-12 flex max-w-4xl flex-col gap-12 border-t border-slate-200 pt-10"
    >
      {/* Core Statement */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Central statement
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-900">
          <MathTex latex={lemma.statementLatex} display />
        </div>
        <p className="max-w-[70ch] text-[15px] leading-relaxed text-slate-700">
          <RichMathText text={lemma.statementProse} />
        </p>
      </div>

      {/* Key Invariants */}
      <div className="flex flex-col gap-4 border-t border-slate-200/80 pt-8">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Key invariants
        </h2>
        <div className="divide-y divide-slate-200/80">
          {lemma.invariants.map((inv) => (
            <div
              key={inv.title}
              className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12 md:items-baseline md:gap-6"
            >
              <div className="md:col-span-7">
                <h3 className="text-sm font-semibold text-slate-900">{inv.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  <RichMathText text={inv.detail} />
                </p>
              </div>
              <div className="overflow-x-auto text-sm text-slate-900 md:col-span-5 md:text-right">
                <MathTex latex={inv.formulaLatex} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Physical Intuition & Derivation */}
      <div className="flex flex-col gap-5 border-t border-slate-200/80 pt-8">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Physical intuition &amp; derivation
        </h2>
        <div className="flex flex-col gap-6">
          {lemma.derivationSteps.map((step, i) => (
            <div key={step.label} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {i + 1}. {step.label}
              </h3>
              <p className="max-w-[70ch] text-[15px] leading-relaxed text-slate-700">
                <RichMathText text={step.explanation} />
              </p>
              {step.formulaLatex && (
                <div className="mt-1 overflow-x-auto py-1 text-slate-900">
                  <MathTex latex={step.formulaLatex} display />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Limiting Regimes */}
      <div className="flex flex-col gap-4 border-t border-slate-200/80 pt-8">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Limiting regimes
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {lemma.regimes.map((regime) => (
            <div
              key={regime.id + regime.title}
              className="flex flex-col justify-between gap-3 border-t border-slate-200 pt-3"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{regime.title}</h3>
                <div className="mt-1.5 text-xs text-slate-800">
                  <MathTex latex={regime.formulaLatex} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  <RichMathText text={regime.summary} />
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onApplyPatch(regime.probePatch);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="self-start text-xs font-semibold text-[#0369A1] underline-offset-4 hover:underline cursor-pointer"
              >
                Load in canvas
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* IPhO Problem Applications & Pitfalls */}
      <div className="grid grid-cols-1 gap-8 border-t border-slate-200/80 pt-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Problem applications</h2>
          <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-slate-700">
            {lemma.useCases.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" aria-hidden="true" />
                <span>
                  <RichMathText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Common pitfalls</h2>
          <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-slate-700">
            {lemma.pitfalls.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C2410C]" aria-hidden="true" />
                <span>
                  <RichMathText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Olympiad Practice Problems */}
      <OlympiadSection problems={OLYMPIAD_PROBLEMS[lemma.id] ?? []} />
    </section>
  );
}
