import {runVerificationHook} from '../physics/verification';
import type {LemmaId, OpticalState, VerificationHookId} from '../types/optics';

interface VerificationStripProps {
  hooks: VerificationHookId[];
  lemmaId: LemmaId;
  state: OpticalState;
}

export function VerificationStrip({hooks, lemmaId, state}: VerificationStripProps) {
  if (!hooks.length) return null;

  const results = hooks.map((h) => runVerificationHook(h, lemmaId, state));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 text-xs font-semibold text-slate-800">Physics cross-checks</div>
      <div className="flex flex-col divide-y divide-slate-100">
        {results.map((r) => (
          <div key={r.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700">{r.label}</span>
              <span
                className={`font-mono tabular-nums text-[11px] font-medium ${
                  r.status === 'pass' ? 'text-[#0F766E]' : 'text-[#B45309]'
                }`}
              >
                {r.status === 'pass' ? 'OK' : 'Limit'} · {r.metric}
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-500">{r.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
