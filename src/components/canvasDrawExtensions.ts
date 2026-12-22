import {
  computeAngularSpectrum,
  computeGouyPhase,
  computeGrinTrajectories,
  computeRainbowOrder,
  computeSphericalHorn,
  computeUniaxialWalkoff,
} from '../physics/extensions';
import {branchColor, clamp, PI} from '../physics/math';
import type {OpticalState, Point2D} from '../types/optics';
import type {CanvasViewport} from './canvasDraw';

function line(
  ctx: CanvasRenderingContext2D,
  vp: CanvasViewport,
  pts: Point2D[],
  color: string,
  width = 1.8,
  dashed = false
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(vp.toX(pts[0].x), vp.toY(pts[0].y));
  for (let i = 1; i < pts.length; i++) ctx.lineTo(vp.toX(pts[i].x), vp.toY(pts[i].y));
  ctx.stroke();
  ctx.restore();
}

function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  px: number,
  py: number,
  color = '#334155',
  align: CanvasTextAlign = 'left'
) {
  ctx.save();
  ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px, py);
  ctx.restore();
}

export function drawGrin(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeGrinTrajectories(state);

  // Draw radial core boundary for spherical profiles
  if (state.grinProfileFamily === 'luneburg_lens' || state.grinProfileFamily === 'maxwell_fisheye' || state.grinProfileFamily === 'power_law_cladding') {
    const cx = vp.toX(0);
    const cy = vp.toY(0);
    const rx = Math.abs(vp.toX(1) - cx);
    const ry = Math.abs(vp.toY(1) - cy);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(3, 105, 161, 0.22)');
    g.addColorStop(1, 'rgba(3, 105, 161, 0.03)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, vp.height);
    g.addColorStop(0, 'rgba(15, 118, 110, 0.02)');
    g.addColorStop(0.5, 'rgba(3, 105, 161, 0.16)');
    g.addColorStop(1, 'rgba(15, 118, 110, 0.02)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vp.width, vp.height);
  }

  for (const r of res.rays) {
    line(ctx, vp, r.points, r.trapped ? branchColor(r.branchIndex) : '#C2410C', 1.9);
  }

  label(ctx, res.profileLabel, 16, vp.height - 18, '#0F172A');
}

export function drawGouy(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeGouyPhase(state);
  const yMid = vp.toY(0);

  // Horizontal optical axis
  line(ctx, vp, [{x: vp.xMin, y: 0}, {x: vp.xMax, y: 0}], 'rgba(15, 23, 42, 0.18)', 1, true);

  // Beam waist envelopes (hyperbolic Gaussian envelope)
  const w0 = 0.22;
  const upper: Point2D[] = [];
  const lower: Point2D[] = [];
  for (let i = 0; i <= 80; i++) {
    const z = -2.2 + (4.4 * i) / 80;
    const wz = w0 * Math.sqrt(1 + (z / res.zRayleigh) ** 2);
    upper.push({x: z, y: wz});
    lower.push({x: z, y: -wz});
  }
  line(ctx, vp, upper, '#0369A1', 2.2);
  line(ctx, vp, lower, '#0369A1', 2.2);

  // Phase wavefront arcs inside beam
  if (state.overlays.wavefronts) {
    for (let z = -1.8; z <= 1.8; z += 0.45) {
      const wz = w0 * Math.sqrt(1 + (z / res.zRayleigh) ** 2);
      const R = Math.abs(z) < 0.08 ? 99 : z + (res.zRayleigh ** 2) / z;
      const pts: Point2D[] = [];
      for (let j = -10; j <= 10; j++) {
        const y = (j / 10) * wz;
        pts.push({x: z + (y * y) / (2 * R), y});
      }
      line(ctx, vp, pts, 'rgba(15, 118, 110, 0.55)', 1.3);
    }
  }

  // Active scan plane
  const zx = vp.toX(res.activeZ);
  ctx.save();
  ctx.strokeStyle = '#C2410C';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(zx, 18);
  ctx.lineTo(zx, vp.height - 28);
  ctx.stroke();
  ctx.restore();

  label(ctx, `z = ${res.activeZ.toFixed(2)}`, zx + 6, 26, '#C2410C');
  label(ctx, `Φ_G = ${res.activeGouyRad.toFixed(2)} rad (${((res.activeGouyRad * 180) / PI).toFixed(0)}°)`, 16, vp.height - 18, '#0F172A');
  void yMid;
}

export function drawAngularSpectrum(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeAngularSpectrum(state);

  // Propagating window |k_x| / k <= 1
  const xL = vp.toX(-1);
  const xR = vp.toX(1);
  ctx.fillStyle = 'rgba(3, 105, 161, 0.06)';
  ctx.fillRect(xL, 18, xR - xL, vp.height - 46);

  // Cutoff aperture bracket
  const cL = vp.toX(-res.cutoffRatio);
  const cR = vp.toX(res.cutoffRatio);
  ctx.save();
  ctx.strokeStyle = '#C2410C';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(cL, 18);
  ctx.lineTo(cL, vp.height - 28);
  ctx.moveTo(cR, 18);
  ctx.lineTo(cR, vp.height - 28);
  ctx.stroke();
  ctx.restore();

  // Original input spectrum (dashed)
  line(
    ctx,
    vp,
    res.spectrum.map((s) => ({x: s.kxOverK, y: s.amplitude})),
    'rgba(100, 116, 139, 0.55)',
    1.5,
    true
  );

  // Transmitted spectrum after truncation + evanescent decay
  line(
    ctx,
    vp,
    res.spectrum.map((s) => ({x: s.kxOverK, y: s.transmitted})),
    '#0369A1',
    2.5
  );

  label(ctx, 'Propagating |kₓ| < k', (xL + xR) / 2, 28, '#0369A1', 'center');
  label(ctx, 'Evanescent', xL - 10, 28, '#64748B', 'right');
  label(ctx, 'Evanescent', xR + 10, 28, '#64748B', 'left');
  label(
    ctx,
    `Power retained: ${(res.propagatingEnergyRatio * 100).toFixed(0)}% · z = ${state.propagationDistanceZ.toFixed(1)}λ`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

export function drawRainbow(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeRainbowOrder(state);
  const cx = vp.toX(0);
  const cy = vp.toY(0);
  const rx = Math.abs(vp.toX(1) - cx);
  const ry = Math.abs(vp.toY(1) - cy);

  // Droplet sphere
  ctx.save();
  ctx.fillStyle = 'rgba(3, 105, 161, 0.08)';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Internal reflection ray bundle
  for (const r of res.rays) {
    line(
      ctx,
      vp,
      r.points,
      r.isDescartesRay ? '#C2410C' : 'rgba(3, 105, 161, 0.36)',
      r.isDescartesRay ? 2.3 : 1.15
    );
  }

  label(
    ctx,
    res.descartesAngleDeg !== null
      ? `p=${res.orderP} (${res.orderP - 1} bounce${res.orderP - 1 === 1 ? '' : 's'}) · Descartes θᵢ=${res.descartesThetaIDeg?.toFixed(1)}° · n=${res.indexN.toFixed(3)}`
      : `p=1 (pure transmission, no Descartes fold caustic) · n=${res.indexN.toFixed(3)}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

export function drawSphericalHorn(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeSphericalHorn(state);

  // Optical axis
  line(ctx, vp, [{x: vp.xMin, y: 0}, {x: vp.xMax, y: 0}], 'rgba(15, 23, 42, 0.16)', 1, true);

  // Lens plane
  line(ctx, vp, res.lensPoints, '#0F172A', 3);

  // Rays colored by zone
  if (state.overlays.rays) {
    for (const r of res.rays) {
      line(ctx, vp, [r.origin, r.end], branchColor(r.branchIndex) + '99', 1.15);
    }
  }

  // Horn-shaped caustic envelope
  if (state.overlays.caustic) {
    line(ctx, vp, res.causticUpper, '#C2410C', 2.5);
    line(ctx, vp, res.causticLower, '#C2410C', 2.5);
  }

  // Paraxial, best focus (3/4 LSA), and marginal focus markers
  const markers: [number, string, string][] = [
    [res.paraxialFocusX, 'Paraxial', '#0369A1'],
    [res.bestFocusX, 'CLC (¾)', '#0F766E'],
    [res.marginalFocusX, 'Marginal', '#C2410C'],
  ];
  for (const [x, lbl, col] of markers) {
    const px = vp.toX(clamp(x, vp.xMin + 0.05, vp.xMax - 0.05));
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, 24);
    ctx.lineTo(px, vp.height - 32);
    ctx.stroke();
    ctx.restore();
    label(ctx, lbl, px, 16, col, 'center');
  }

  label(ctx, `LSA = ${res.lsa.toFixed(2)} · W₀₄₀ = ${state.w040Spherical.toFixed(2)}λ`, 16, vp.height - 18, '#0F172A');
}

export function drawUniaxial(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeUniaxialWalkoff(state);
  const iy = vp.toY(0);

  // Crystal slab occupies upper half (y > 0 in math coords -> top half of canvas)
  ctx.fillStyle = 'rgba(3, 105, 161, 0.06)';
  ctx.fillRect(0, 0, vp.width, iy);
  line(ctx, vp, [{x: vp.xMin, y: 0}, {x: vp.xMax, y: 0}], '#0F172A', 2.4);

  // Optic axis direction indicator inside crystal
  const ca = (res.opticAxisDeg * PI) / 180;
  line(
    ctx,
    vp,
    [
      {x: 0.72 - 0.25 * Math.sin(ca), y: 0.72 - 0.25 * Math.cos(ca)},
      {x: 0.72 + 0.25 * Math.sin(ca), y: 0.72 + 0.25 * Math.cos(ca)},
    ],
    'rgba(15, 23, 42, 0.55)',
    1.6,
    true
  );
  label(ctx, `c-axis (${res.opticAxisDeg.toFixed(0)}°)`, vp.toX(0.72), vp.toY(0.98), '#475569', 'center');

  // Interface normal
  line(ctx, vp, [{x: 0, y: -1.1}, {x: 0, y: 1.25}], 'rgba(15, 23, 42, 0.2)', 1, true);

  // Incident ray (in air below)
  line(ctx, vp, res.incidentRay, '#0F172A', 2.2);

  // Ordinary ray (teal)
  line(ctx, vp, res.ordinaryRay, '#0F766E', 2.3);
  label(ctx, `O (${res.ordinaryWaveAngleDeg.toFixed(1)}°)`, vp.toX(res.ordinaryRay[1].x), vp.toY(res.ordinaryRay[1].y) - 10, '#0F766E', 'center');

  // Extraordinary wavevector normal k_e (dashed blue) vs Poynting ray S_e (vermilion)
  line(ctx, vp, res.kVectorE, '#0369A1', 1.8, true);
  line(ctx, vp, res.extraordinaryRay, '#C2410C', 2.6);
  label(ctx, `kₑ`, vp.toX(res.kVectorE[1].x) - 12, vp.toY(res.kVectorE[1].y), '#0369A1', 'right');
  label(ctx, `Sₑ (${res.extraordinaryRayAngleDeg.toFixed(1)}°)`, vp.toX(res.extraordinaryRay[1].x) + 6, vp.toY(res.extraordinaryRay[1].y), '#C2410C');

  label(
    ctx,
    `Walk-off δ = ${res.walkoffAngleDeg.toFixed(1)}° · nₒ=${res.nO.toFixed(2)}, nₑ=${res.nE.toFixed(2)}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}
