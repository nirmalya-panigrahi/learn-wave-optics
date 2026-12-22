import type {ControlSpec, OpticalState, OverlayVisibility, RegimeNote} from '../types/optics';
import {MathTex} from './MathTex';

interface ControlDeckProps {
  controls: ControlSpec[];
  regimes: RegimeNote[];
  state: OpticalState;
  onUpdateParam: <K extends keyof Omit<OpticalState, 'overlays'>>(
    key: K,
    value: OpticalState[K]
  ) => void;
  onApplyPatch: (patch: Partial<Omit<OpticalState, 'overlays'>>) => void;
  onToggleOverlay: (key: keyof OverlayVisibility) => void;
}

const OVERLAY_LABELS: {key: keyof OverlayVisibility; label: string}[] = [
  {key: 'rays', label: 'Rays'},
  {key: 'wavefronts', label: 'Wavefronts'},
  {key: 'caustic', label: 'Caustic'},
  {key: 'normals', label: 'Normals'},
  {key: 'multiplicityHeatmap', label: 'Multiplicity'},
];

export function ControlDeck({
  controls,
  regimes,
  state,
  onUpdateParam,
  onApplyPatch,
  onToggleOverlay,
}: ControlDeckProps) {
  return (
    <aside className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5">
      {/* Parameter Controls */}
      <div className="flex flex-col gap-4">
        <div className="text-xs font-semibold text-slate-800">Parameters</div>

        {controls.map((ctrl) => {
          const rawVal = state[ctrl.key];

          if (ctrl.type === 'toggle') {
            const checked = Boolean(rawVal);
            return (
              <label
                key={ctrl.key}
                className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-700"
              >
                <span>
                  {ctrl.labelText} (<MathTex latex={ctrl.labelLatex} />)
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    onUpdateParam(ctrl.key, e.target.checked as OpticalState[typeof ctrl.key])
                  }
                  className="h-4 w-4 accent-[#0369A1] cursor-pointer"
                />
              </label>
            );
          }

          if (ctrl.type === 'select' && ctrl.options) {
            return (
              <div key={ctrl.key} className="flex flex-col gap-1.5">
                <label htmlFor={`ctrl-${ctrl.key}`} className="text-xs text-slate-600">
                  {ctrl.labelText} (<MathTex latex={ctrl.labelLatex} />)
                </label>
                <select
                  id={`ctrl-${ctrl.key}`}
                  value={String(rawVal)}
                  onChange={(e) =>
                    onUpdateParam(ctrl.key, e.target.value as OpticalState[typeof ctrl.key])
                  }
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0369A1] cursor-pointer"
                >
                  {ctrl.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          const numVal = typeof rawVal === 'number' ? rawVal : 0;
          const unit = ctrl.unit ? ` ${ctrl.unit}` : '';
          return (
            <div key={ctrl.key} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <label htmlFor={`ctrl-${ctrl.key}`} className="text-slate-700">
                  {ctrl.labelText}{' '}
                  <span className="text-slate-500">
                    (<MathTex latex={ctrl.labelLatex} />)
                  </span>
                </label>
                <span className="font-mono tabular-nums text-[11px] font-medium text-slate-900">
                  {numVal.toFixed(ctrl.step && ctrl.step >= 1 ? 0 : 2)}
                  {unit}
                </span>
              </div>
              <input
                id={`ctrl-${ctrl.key}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={numVal}
                onChange={(e) =>
                  onUpdateParam(ctrl.key, Number(e.target.value) as OpticalState[typeof ctrl.key])
                }
                className="optics-slider"
              />
            </div>
          );
        })}
      </div>

      {/* Boundary Probes */}
      <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
        <div className="text-xs font-semibold text-slate-800">Boundary probes</div>
        <div className="flex flex-wrap gap-1.5">
          {regimes.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onApplyPatch(r.probePatch)}
              className="min-h-[34px] rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0369A1] hover:bg-white hover:text-[#0369A1] whitespace-nowrap cursor-pointer"
            >
              {r.title}
            </button>
          ))}
        </div>
      </div>

      {/* Synchronized Overlays */}
      <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
        <div className="text-xs font-semibold text-slate-800">Canvas overlays</div>
        <div className="grid grid-cols-2 gap-1.5">
          {OVERLAY_LABELS.map(({key, label}) => {
            const active = state.overlays[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleOverlay(key)}
                className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0369A1]/40 bg-[#0369A1]/8 text-[#0369A1]'
                    : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
