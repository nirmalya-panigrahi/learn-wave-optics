import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {computeFoldCaustic} from '../physics/caustics';
import {clamp} from '../physics/math';
import {evalFermatIndex, integratePathOpl} from '../physics/variational';
import type {LemmaId, OpticalState, PointerReadout} from '../types/optics';
import {type CanvasViewport, renderOpticalCanvas} from './canvasDraw';
import {MathTex} from './MathTex';

interface OpticalCanvasProps {
  lemmaId: LemmaId;
  state: OpticalState;
  hint: string;
  hasDraggableHandle?: boolean;
  onUpdateParam: <K extends keyof Omit<OpticalState, 'overlays'>>(
    key: K,
    value: OpticalState[K]
  ) => void;
  onApplyPatch: (patch: Partial<Omit<OpticalState, 'overlays'>>) => void;
}

export function OpticalCanvas({
  lemmaId,
  state,
  hint,
  hasDraggableHandle,
  onUpdateParam,
  onApplyPatch,
}: OpticalCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<CanvasViewport | null>(null);
  const [size, setSize] = useState({width: 720, height: 420});
  const [isDragging, setIsDragging] = useState(false);
  const [readout, setReadout] = useState<PointerReadout | null>(null);

  // Precompute fold-caustic Jacobian profile for fast, accurate pointer queries
  const foldCache = useMemo(
    () => (lemmaId === 'caustic_fold_singularity' ? computeFoldCaustic(state, 27) : null),
    [lemmaId, state]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(300, Math.min(460, Math.round(w * 0.56)));
      setSize({width: w, height: h});
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    viewportRef.current = renderOpticalCanvas(ctx, size.width, size.height, lemmaId, state);
  }, [lemmaId, state, size]);

  const applyPointerInteraction = useCallback(
    (clientX: number, clientY: number, dragging: boolean) => {
      const canvas = canvasRef.current;
      const vp = viewportRef.current;
      if (!canvas || !vp) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const x = vp.fromX(px);
      const y = vp.fromY(py);
      const u = clamp(y / Math.max(0.25, state.apertureRadius), -1, 1);
      const k = (2 * Math.PI) / (state.wavelengthNm / 550);

      let opl = Math.hypot(x, y);
      let jacobian: number | null = null;

      if (lemmaId === 'caustic_fold_singularity' && foldCache) {
        // Interpolate the actual ray-map Jacobian J(u, z_obs) at launch parameter u
        const nearest = foldCache.rays.reduce((best, r) =>
          Math.abs(r.u - u) < Math.abs(best.u - u) ? r : best
        );
        jacobian = nearest.jacobianAtZ;
        // True optical path length from source (or collimated reference plane) -> mirror hit -> cursor
        const refX = -1.35;
        const srcDist = state.sourceDistance;
        const incLen =
          srcDist > 9.0
            ? Math.max(0, nearest.origin.x - refX)
            : Math.hypot(nearest.origin.x - (1.35 - srcDist * 0.9), nearest.origin.y);
        const refLen = Math.hypot(x - nearest.origin.x, y - nearest.origin.y);
        opl = incLen + refLen;
      } else if (lemmaId === 'fermat_stationary_deformation') {
        const g = clamp(
          1.18 + 0.38 * state.interfaceCurvatureKappa + 0.55 * state.indexGradientAlpha,
          0.45,
          2.0
        );
        const targetX = Math.max(0.35, state.receiverZ + 0.85);
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const t = i / 40;
          pts.push({x: t * targetX, y: y * Math.sin(Math.PI * t)});
        }
        opl = integratePathOpl(pts, g);
      } else if (lemmaId === 'malus_dupin_orthogonality') {
        // Account for n1 = 1.0 on incident side and n2 = indexRatio behind interface Gamma
        const xInt = -0.32 * state.interfaceCurvatureKappa * y * y;
        const xStart = -1.35;
        if (x <= xInt) {
          opl = Math.hypot(x - xStart, y) * 1.0;
        } else {
          opl = Math.max(0, xInt - xStart) * 1.0 + Math.hypot(x - xInt, y * 0.0) * state.indexRatio;
        }
      } else if (lemmaId === 'snell_fresnel_reflection') {
        const nLocal = y >= 0 ? 1.0 : state.indexRatio;
        opl = Math.hypot(x, y) * nLocal;
      } else if (lemmaId === 'eikonal_and_luneburg_trajectories') {
        const alpha = clamp(state.indexGradientAlpha, -0.35, 0.85);
        const gamma = clamp(1 + (alpha - 0.2) * 0.85, 0.45, 1.55);
        const r2 = x * x + y * y;
        let nLocal = 1.0;
        if (state.grinProfileFamily === 'maxwell_fisheye') {
          nLocal = 2 / (1 + gamma * r2);
        } else if (state.grinProfileFamily === 'luneburg_lens') {
          nLocal = r2 < 1 ? Math.sqrt(Math.max(1e-4, 1 + gamma * (1 - r2))) : 1.0;
        } else if (state.grinProfileFamily === 'parabolic_grin') {
          const gStr = clamp(0.95 + 0.65 * alpha, 0.45, 1.55);
          nLocal = evalFermatIndex(y, gStr * 0.75) * 1.5;
        }
        opl = Math.hypot(x + 1.0, y) * nLocal;
      } else {
        opl = Math.hypot(x, y);
      }

      setReadout({
        u,
        x,
        y,
        opl,
        phaseRad: k * opl,
        jacobian,
        branchCount:
          lemmaId === 'caustic_cusp_singularity'
            ? 4 * x * x * x + 27 * y * y < 0
              ? 3
              : 1
            : null,
      });

      if (!dragging) return;

      if (lemmaId === 'fermat_stationary_deformation') {
        const pert = clamp(y / Math.max(0.25, state.apertureRadius * 0.52), -1, 1);
        onUpdateParam('pathPerturbation', Number(pert.toFixed(2)));
      } else if (lemmaId === 'caustic_cusp_singularity') {
        onApplyPatch({
          cuspA: Number(clamp(x, -1.8, 1.2).toFixed(2)),
          cuspB: Number(clamp(y, -1.2, 1.2).toFixed(2)),
        });
      }
    },
    [lemmaId, state, foldCache, onUpdateParam, onApplyPatch]
  );

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden rounded-xl border border-slate-200 optical-mat-grid ${
          hasDraggableHandle ? 'cursor-crosshair' : 'cursor-default'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive unified optics simulation canvas"
          role="img"
          style={{width: size.width, height: size.height, display: 'block', touchAction: hasDraggableHandle ? 'none' : 'pan-y'}}
          onPointerDown={(e) => {
            if (!hasDraggableHandle) return;
            setIsDragging(true);
            e.currentTarget.setPointerCapture?.(e.pointerId);
            applyPointerInteraction(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => applyPointerInteraction(e.clientX, e.clientY, isDragging)}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => {
            setIsDragging(false);
            setReadout(null);
          }}
        />
      </div>

      {/* Quiet unboxed readout bar beneath canvas */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-1 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-slate-500">{hint}</span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0369A1]" aria-hidden="true" />
            <span>B1</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
            <span>Wavefront / B2</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C2410C]" aria-hidden="true" />
            <span>Caustic / B3</span>
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono tabular-nums text-[11px] text-slate-700">
          {readout ? (
            <>
              <span>
                <MathTex latex="u" />={readout.u.toFixed(2)}
              </span>
              <span>
                <MathTex latex="S" />={readout.opl.toFixed(2)}
              </span>
              <span>
                <MathTex latex="\Phi" />={readout.phaseRad.toFixed(1)} rad
              </span>
              {readout.jacobian !== null && (
                <span>
                  <MathTex latex="J" />={readout.jacobian.toFixed(2)}
                </span>
              )}
              {readout.branchCount !== null && <span>{readout.branchCount} rays</span>}
            </>
          ) : (
            <span className="text-slate-400">
              <MathTex latex="k = 2\pi/\lambda" /> · λ={state.wavelengthNm} nm
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
