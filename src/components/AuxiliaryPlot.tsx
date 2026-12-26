import {useEffect, useRef} from 'react';
import {
  computeAstigmatismAndComa,
  computeSeidelSurface,
} from '../physics/aberrations';
import {
  computeCuspCatastrophe,
  computeEvoluteDuality,
  computeFoldCaustic,
} from '../physics/caustics';
import {
  computeAngularSpectrum,
  computeGouyPhase,
  computeGrinTrajectories,
  computeRainbowOrder,
  computeSphericalHorn,
  computeUniaxialWalkoff,
} from '../physics/extensions';
import {
  computeAbcdMatrix,
  computeDispersion,
  computeFraunhofer,
  computeFresnelReflection,
} from '../physics/foundations';
import {
  computeAiryEnvelope,
  computeFresnelZones,
} from '../physics/huygens';
import {clamp} from '../physics/math';
import {computeFermatAnalysis, computeMalusDupin} from '../physics/variational';
import type {LemmaId, OpticalState} from '../types/optics';
import {MathTex} from './MathTex';

interface AuxiliaryPlotProps {
  lemmaId: LemmaId;
  state: OpticalState;
  title: string;
  formulaLatex: string;
}

export function AuxiliaryPlot({lemmaId, state, title, formulaLatex}: AuxiliaryPlotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 360;
    const h = 190;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pad = {l: 32, r: 16, t: 18, b: 26};
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const drawGrid = (yZero?: number) => {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad.l, pad.t, pw, ph);
      if (yZero !== undefined && yZero >= pad.t && yZero <= pad.t + ph) {
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pad.l, yZero);
        ctx.lineTo(pad.l + pw, yZero);
        ctx.stroke();
        ctx.restore();
      }
    };

    const plotSeries = (
      pts: {x: number; y: number}[],
      xMin: number,
      xMax: number,
      yMin: number,
      yMax: number,
      color: string,
      width = 2,
      dashed = false
    ) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = pad.l + ((p.x - xMin) / (xMax - xMin || 1)) * pw;
        const py = pad.t + ph - ((p.y - yMin) / (yMax - yMin || 1)) * ph;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    };

    if (lemmaId === 'fermat_stationary_deformation') {
      const res = computeFermatAnalysis(state);
      const yAbs = Math.max(0.15, ...res.oplProfile.map((p) => Math.abs(p.deltaS)));
      const yZero = pad.t + ph / 2;
      drawGrid(yZero);
      plotSeries(
        res.oplProfile.map((p) => ({x: p.u, y: p.deltaS})),
        -1,
        1,
        -yAbs * 1.15,
        yAbs * 1.15,
        '#0369A1',
        2.2
      );
      const active = res.oplProfile.reduce((best, cur) =>
        Math.abs(cur.u - state.pathPerturbation) < Math.abs(best.u - state.pathPerturbation) ? cur : best
      );
      const mx = pad.l + ((active.u + 1) / 2) * pw;
      const my = pad.t + ph - ((active.deltaS + yAbs * 1.15) / (2.3 * yAbs)) * ph;
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(`δ²S = ${res.secondVariation.toFixed(2)}`, pad.l + 6, pad.t + 12);
    } else if (lemmaId === 'malus_dupin_orthogonality') {
      const res = computeMalusDupin(state, 19);
      const vals = res.rays.map((r) => r.oplToHit);
      const minV = Math.min(...vals) - 0.1;
      const maxV = Math.max(...vals) + 0.1;
      drawGrid();
      plotSeries(
        res.rays.map((r) => ({x: r.u, y: r.oplToHit})),
        -1,
        1,
        minV,
        maxV,
        '#0F766E',
        2.2
      );
    } else if (lemmaId === 'huygens_envelope_construction') {
      drawGrid(pad.t + ph / 2);
      const pts: {x: number; y: number}[] = [];
      for (let i = 0; i <= 60; i++) {
        const th = -Math.PI + (2 * Math.PI * i) / 60;
        const k = state.obliquityWeighted ? 0.5 * (1 + Math.cos(th)) : 1.0;
        pts.push({x: th, y: k});
      }
      plotSeries(pts, -Math.PI, Math.PI, -0.05, 1.15, '#0369A1', 2.2);
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(
        state.obliquityWeighted ? 'K(θ) = ½(1+cos θ)' : 'Uniform (unweighted)',
        pad.l + 6,
        pad.t + 12
      );
    } else if (lemmaId === 'fresnel_zones_and_phasors') {
      const res = computeFresnelZones(state);
      drawGrid(pad.t + ph / 2);
      if (res.isCornu) {
        plotSeries(
          res.cornuPoints.map((p) => ({x: p.x, y: p.y})),
          -0.95,
          0.95,
          -0.95,
          0.95,
          '#0369A1',
          1.7
        );
        const x1 = pad.l + ((res.activeStart.x + 0.95) / 1.9) * pw;
        const y1 = pad.t + ph - ((res.activeStart.y + 0.95) / 1.9) * ph;
        const x2 = pad.l + ((res.activeEnd.x + 0.95) / 1.9) * pw;
        const y2 = pad.t + ph - ((res.activeEnd.y + 0.95) / 1.9) * ph;
        ctx.strokeStyle = '#C2410C';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillText('1D Cornu spiral (straight edge)', pad.l + 6, pad.t + 12);
      } else {
        const xMax = state.obstructionMode === 'zone_plate' ? Math.max(2.3, res.activeEnd.x * 1.15) : 2.3;
        const xMin = -0.25;
        const ySpan = 1.25;
        plotSeries(
          res.spiralPoints.map((p) => ({x: p.x, y: p.y})),
          xMin,
          xMax,
          -ySpan,
          ySpan,
          '#0369A1',
          1.6
        );
        const toPx = (val: number) => pad.l + ((val - xMin) / (xMax - xMin)) * pw;
        const toPy = (val: number) => pad.t + ph - ((val + ySpan) / (2 * ySpan)) * ph;
        // Mark center limit E_open = (1, 0)
        ctx.fillStyle = '#0F766E';
        ctx.beginPath();
        ctx.arc(toPx(1), toPy(0), 3, 0, Math.PI * 2);
        ctx.fill();
        // Resultant phasor chord
        ctx.strokeStyle = '#C2410C';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(toPx(res.activeStart.x), toPy(res.activeStart.y));
        ctx.lineTo(toPx(res.activeEnd.x), toPy(res.activeEnd.y));
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillText('Circular zone phasor spiral', pad.l + 6, pad.t + 12);
      }
    } else if (lemmaId === 'airy_diffraction_envelopes') {
      const res = computeAiryEnvelope(state);
      drawGrid();
      const maxY = Math.max(1.2, ...res.points.map((p) => p.intensity)) * 1.1;
      plotSeries(
        res.points.map((p) => ({x: p.distance, y: p.geometricDensity})),
        -1.6,
        1.0,
        0,
        maxY,
        'rgba(100, 116, 139, 0.55)',
        1.4,
        true
      );
      plotSeries(
        res.points.map((p) => ({x: p.distance, y: p.intensity})),
        -1.6,
        1.0,
        0,
        maxY,
        '#0369A1',
        2.2
      );
    } else if (lemmaId === 'caustic_fold_singularity') {
      const res = computeFoldCaustic(state, 27);
      const maxJ = Math.max(0.5, ...res.jacobianProfile.map((p) => Math.abs(p.jacobian)));
      const yZero = pad.t + ph / 2;
      drawGrid(yZero);
      plotSeries(
        res.jacobianProfile.map((p) => ({x: p.u, y: p.jacobian})),
        -1,
        1,
        -maxJ * 1.15,
        maxJ * 1.15,
        '#0F766E',
        2.2
      );
      for (const zc of res.zeroCrossings) {
        const px = pad.l + ((zc + 1) / 2) * pw;
        ctx.fillStyle = '#C2410C';
        ctx.beginPath();
        ctx.arc(px, yZero, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lemmaId === 'caustic_cusp_singularity') {
      const res = computeCuspCatastrophe(state);
      const ys = res.phiProfile.map((p) => p.phi);
      const minY = Math.min(...ys) - 0.3;
      const maxY = Math.max(...ys) + 0.3;
      drawGrid();
      plotSeries(
        res.phiProfile.map((p) => ({x: p.t, y: p.phi})),
        -2.1,
        2.1,
        minY,
        maxY,
        '#0369A1',
        2.2
      );
      for (const r of res.stationaryRoots) {
        const phiR = 0.25 * r ** 4 + 0.5 * state.cuspA * r * r + state.cuspB * r;
        const px = pad.l + ((r + 2.1) / 4.2) * pw;
        const py = pad.t + ph - ((phiR - minY) / (maxY - minY)) * ph;
        ctx.fillStyle = '#C2410C';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lemmaId === 'evolute_caustic_duality') {
      const res = computeEvoluteDuality(state);
      // Approximate curvature magnitude along reflector index
      const pts: {x: number; y: number}[] = [];
      for (let i = 2; i < res.reflectorPoints.length - 2; i++) {
        const p0 = res.reflectorPoints[i - 2];
        const pm = res.reflectorPoints[i];
        const p1 = res.reflectorPoints[i + 2];
        const d1x = (p1.x - p0.x) * 0.5;
        const d1y = (p1.y - p0.y) * 0.5;
        const d2x = p1.x - 2 * pm.x + p0.x;
        const d2y = p1.y - 2 * pm.y + p0.y;
        const k = Math.abs(d1x * d2y - d1y * d2x) / Math.pow(Math.max(1e-5, d1x * d1x + d1y * d1y), 1.5);
        pts.push({x: -1 + (2 * i) / res.reflectorPoints.length, y: clamp(k, 0, 4)});
      }
      const maxK = Math.max(1.2, ...pts.map((p) => p.y)) * 1.1;
      drawGrid();
      plotSeries(pts, -1, 1, 0, maxK, '#C2410C', 2.2);
    } else if (lemmaId === 'seidel_wavefront_surfaces') {
      const res = computeSeidelSurface(state, 19);
      const maxR = Math.max(0.8, ...res.spotPoints.map((p) => Math.max(Math.abs(p.x), Math.abs(p.y)))) * 1.15;
      drawGrid(pad.t + ph / 2);
      ctx.fillStyle = '#0369A1';
      for (const s of res.spotPoints) {
        const px = pad.l + ((s.x + maxR) / (2 * maxR)) * pw;
        const py = pad.t + ph - ((s.y + maxR) / (2 * maxR)) * ph;
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
      }
    } else if (lemmaId === 'astigmatism_and_coma_bundles') {
      const res = computeAstigmatismAndComa(state);
      drawGrid();
      const maxY = Math.max(0.6, ...res.comaRings.flat().map((p) => Math.max(Math.abs(p.x), Math.abs(p.y)))) * 1.1;
      res.comaRings.forEach((ring, idx) => {
        plotSeries(
          ring.map((p) => ({x: p.x, y: p.y - maxY * 0.45})),
          -maxY,
          maxY,
          -maxY * 0.7,
          maxY * 0.7,
          idx === res.comaRings.length - 1 ? '#C2410C' : 'rgba(3, 105, 161, 0.55)',
          idx === res.comaRings.length - 1 ? 1.9 : 1.1
        );
      });
    } else if (lemmaId === 'eikonal_and_luneburg_trajectories') {
      const res = computeGrinTrajectories(state);
      const maxN = Math.max(1.5, ...res.indexProfile.map((p) => p.n)) * 1.08;
      drawGrid();
      plotSeries(res.indexProfile.map((p) => ({x: p.r, y: p.n})), -1.2, 1.2, 0.5, maxN, '#0F766E', 2.2);
    } else if (lemmaId === 'gouy_phase_and_conjugate_jumps') {
      const res = computeGouyPhase(state);
      drawGrid(pad.t + ph / 2);
      plotSeries(res.curve.map((p) => ({x: p.z, y: p.phiTotal})), -2.2, 2.2, -3.3, 3.3, '#0369A1', 2.2);
      const px = pad.l + ((res.activeZ + 2.2) / 4.4) * pw;
      const py = pad.t + ph - ((res.activeGouyRad + 3.3) / 6.6) * ph;
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (lemmaId === 'angular_spectrum_truncation') {
      const res = computeAngularSpectrum(state);
      drawGrid();
      const maxI = Math.max(0.1, ...res.fieldProfile.map((p) => Math.max(p.intensity, p.idealIntensity))) * 1.1;
      plotSeries(res.fieldProfile.map((p) => ({x: p.x, y: p.idealIntensity})), -2.4, 2.4, 0, maxI, 'rgba(100, 116, 139, 0.45)', 1.3, true);
      plotSeries(res.fieldProfile.map((p) => ({x: p.x, y: p.intensity})), -2.4, 2.4, 0, maxI, '#0369A1', 2.2);
    } else if (lemmaId === 'rainbow_descartes_and_order_caustics') {
      const res = computeRainbowOrder(state);
      const ys = res.deviationCurve.map((p) => p.deviationDeg);
      const minY = Math.min(...ys) - 8;
      const maxY = Math.max(...ys) + 8;
      drawGrid();
      plotSeries(res.deviationCurve.map((p) => ({x: p.thetaIDeg, y: p.deviationDeg})), 0, 88, minY, maxY, '#0369A1', 2.2);
      if (res.descartesThetaIDeg !== null) {
        const px = pad.l + (res.descartesThetaIDeg / 88) * pw;
        ctx.save();
        ctx.strokeStyle = '#C2410C';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px, pad.t);
        ctx.lineTo(px, pad.t + ph);
        ctx.stroke();
        ctx.restore();
      }
    } else if (lemmaId === 'spherical_aberration_caustic_horn') {
      const res = computeSphericalHorn(state);
      const maxY = Math.max(0.3, ...res.causticUpper.map((p) => p.y)) * 1.15;
      drawGrid(pad.t + ph / 2);
      plotSeries(res.causticUpper.map((p) => ({x: p.x, y: p.y})), 0.1, 2.0, -maxY, maxY, '#C2410C', 2.0);
      plotSeries(res.causticLower.map((p) => ({x: p.x, y: p.y})), 0.1, 2.0, -maxY, maxY, '#C2410C', 2.0);
    } else if (lemmaId === 'uniaxial_walkoff_and_double_refraction') {
      const res = computeUniaxialWalkoff(state);
      const maxR = Math.max(res.nO, res.nE) * 1.18;
      drawGrid(pad.t + ph / 2);
      plotSeries(res.ordinaryEllipse, -maxR, maxR, -maxR, maxR, '#0F766E', 1.8);
      plotSeries(res.extraordinaryEllipse, -maxR, maxR, -maxR, maxR, '#C2410C', 1.9);
    } else if (lemmaId === 'snell_fresnel_reflection') {
      const res = computeFresnelReflection(state);
      drawGrid();
      plotSeries(res.curve.map((c) => ({x: c.angleDeg, y: c.rS})), 0, 88, 0, 1.05, '#0369A1', 2.0);
      plotSeries(res.curve.map((c) => ({x: c.angleDeg, y: c.rP})), 0, 88, 0, 1.05, '#C2410C', 2.0);
      const bx = pad.l + (clamp(res.brewsterDeg, 0, 88) / 88) * pw;
      ctx.save();
      ctx.strokeStyle = '#0F766E';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(bx, pad.t);
      ctx.lineTo(bx, pad.t + ph);
      ctx.stroke();
      ctx.restore();
      const px = pad.l + (clamp(res.thetaIDeg, 0, 88) / 88) * pw;
      const py = pad.t + ph - (res.rP / 1.05) * ph;
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('R_s (blue) · R_p (red)', pad.l + 6, pad.t + 12);
    } else if (lemmaId === 'paraxial_abcd_matrices') {
      const res = computeAbcdMatrix(state);
      const maxY = Math.max(0.8, ...res.cavityTrace.map((p) => Math.abs(p.y))) * 1.1;
      drawGrid(pad.t + ph / 2);
      plotSeries(res.cavityTrace, 0, 14, -maxY, maxY, res.isStableCavity ? '#0F766E' : '#C2410C', 2.2);
      ctx.fillStyle = res.isStableCavity ? '#0F766E' : '#C2410C';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(res.isStableCavity ? 'Bounded cavity' : 'Escaping rays', pad.l + 6, pad.t + 12);
    } else if (lemmaId === 'fraunhofer_aperture_diffraction') {
      const res = computeFraunhofer(state);
      const maxT = res.profile[res.profile.length - 1]?.thetaDeg ?? 1;
      drawGrid();
      plotSeries(
        res.profile.map((p) => ({x: p.thetaDeg, y: Math.log10(Math.max(1e-3, p.intensity))})),
        -maxT,
        maxT,
        -3,
        0.1,
        '#0369A1',
        2.0
      );
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('log₁₀(I / I₀) side-lobes', pad.l + 6, pad.t + 12);
    } else if (lemmaId === 'dispersion_group_velocity') {
      const res = computeDispersion(state);
      const allN = res.nCurve.flatMap((p) => [p.n, p.nGroup]);
      const minN = Math.min(...allN) - 0.03;
      const maxN = Math.max(...allN) + 0.03;
      drawGrid();
      plotSeries(res.nCurve.map((p) => ({x: p.lamNm, y: p.n})), 380, 780, minN, maxN, '#0369A1', 2.1);
      plotSeries(res.nCurve.map((p) => ({x: p.lamNm, y: p.nGroup})), 380, 780, minN, maxN, '#C2410C', 2.1, true);
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('n (blue) · n_g (red dashed)', pad.l + 6, pad.t + 12);
    }
  }, [lemmaId, state]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800">{title}</span>
        <span className="text-[11px] text-slate-500 truncate">
          <MathTex latex={formulaLatex} />
        </span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label={title}
        className="w-full rounded-lg bg-[#F8FAFC]"
        style={{aspectRatio: '360 / 190', display: 'block'}}
      />
    </div>
  );
}
