import {ChevronDown, ChevronUp} from 'lucide-react';
import {useState} from 'react';
import type {OlympiadProblem} from '../types/optics';
import {MathTex, RichMathText} from './MathTex';

interface OlympiadSectionProps {
  problems: OlympiadProblem[];
}

function ProblemItem({problem, idx}: {problem: OlympiadProblem; idx: number}) {
  const [hintOpen, setHintOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);

  const difficultyColor =
    problem.difficulty === 'IPhO'
      ? 'text-[#C2410C]'
      : problem.difficulty === 'National'
      ? 'text-[#0369A1]'
      : 'text-[#0F766E]';

  return (
    <article className="flex flex-col gap-3 border-t border-slate-200 pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">
          Problem {idx + 1}: {problem.title}
        </h3>
        <div className="text-xs font-medium text-slate-500">
          <span className={difficultyColor}>{problem.difficulty}</span>
          {problem.sourceNote && (
            <>
              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{problem.sourceNote}</span>
            </>
          )}
        </div>
      </div>

      <p className="max-w-[70ch] text-[15px] leading-relaxed text-slate-700">
        <RichMathText text={problem.statement} />
      </p>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="button"
          aria-expanded={hintOpen}
          onClick={() => setHintOpen((prev) => !prev)}
          className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-slate-700 underline-offset-4 hover:text-slate-900 hover:underline cursor-pointer"
        >
          <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
          {hintOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          aria-expanded={solutionOpen}
          onClick={() => setSolutionOpen((prev) => !prev)}
          className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#0369A1] underline-offset-4 hover:text-[#075985] hover:underline cursor-pointer"
        >
          <span>{solutionOpen ? 'Hide Solution' : 'Show Solution'}</span>
          {solutionOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {hintOpen && (
        <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-slate-700">
          <span className="font-semibold text-slate-900">Hint: </span>
          <RichMathText text={problem.hint} />
        </div>
      )}

      {solutionOpen && (
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4">
          <ol className="flex list-decimal flex-col gap-2.5 pl-4 text-sm leading-relaxed text-slate-700">
            {problem.solutionSteps.map((step, sIdx) => (
              <li key={sIdx}>
                <RichMathText text={step} />
              </li>
            ))}
          </ol>
          <div className="mt-1 overflow-x-auto border-t border-slate-200 pt-3 text-sm text-slate-900">
            <span className="mr-2 font-semibold text-[#0F766E]">Answer:</span>
            <MathTex latex={problem.finalAnswerLatex} />
          </div>
        </div>
      )}
    </article>
  );
}

export function OlympiadSection({problems}: OlympiadSectionProps) {
  if (!problems || problems.length === 0) return null;

  return (
    <div className="flex flex-col gap-5 border-t border-slate-200/80 pt-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Olympiad practice problems
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Work through each derivation before opening the hint or full step-by-step solution.
        </p>
      </div>
      <div className="flex flex-col gap-6">
        {problems.map((problem, idx) => (
          <ProblemItem key={problem.id} problem={problem} idx={idx} />
        ))}
      </div>
    </div>
  );
}
