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
  computeAiryEnvelope,
  computeFresnelZones,
  computeHuygensEnvelope,
} from '../physics/huygens';
import {branchColor, clamp, PI} from '../physics/math';
import {computeFermatAnalysis, computeMalusDupin} from '../physics/variational';
import type {LemmaId, OpticalState, Point2D} from '../types/optics';
import {
  drawAngularSpectrum,
  drawDispersion,
  drawFraunhofer,
  drawGouy,
  drawGrin,
  drawParaxialAbcd,
  drawRainbow,
  drawSnellFresnel,
  drawSphericalHorn,
  drawUniaxial,
} from './canvasDrawExtensions';

export interface CanvasViewport {
  width: number;
  height: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  toX: (x: number) => number;
  toY: (y: number) => number;
  fromX: (px: number) => number;
  fromY: (py: number) => number;
}

export function createViewport(
  width: number,
  height: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number
): CanvasViewport {
  const padX = Math.max(24, width * 0.06);
  const padY = Math.max(20, height * 0.07);
  const drawW = Math.max(10, width - 2 * padX);
  const drawH = Math.max(10, height - 2 * padY);

  return {
    width,
    height,
    xMin,
    xMax,
    yMin,
    yMax,
    toX: (x) => padX + ((x - xMin) / (xMax - xMin)) * drawW,
    toY: (y) => height - padY - ((y - yMin) / (yMax - yMin)) * drawH,
    fromX: (px) => xMin + ((px - padX) / drawW) * (xMax - xMin),
    fromY: (py) => yMin + ((height - padY - py) / drawH) * (yMax - yMin),
  };
}

export function getLemmaBounds(lemmaId: LemmaId): [number, number, number, number] {
  switch (lemmaId) {
    case 'fermat_stationary_deformation':
      return [-0.15, 3.25, -1.15, 1.15];
    case 'malus_dupin_orthogonality':
      return [-1.55, 1.75, -1.35, 1.35];
    case 'huygens_envelope_construction':
      return [-1.25, 1.65, -1.45, 1.45];
    case 'fresnel_zones_and_phasors':
      return [-1.5, 1.5, -1.25, 1.25];
    case 'airy_diffraction_envelopes':
      return [-1.6, 1.1, -1.15, 1.15];
    case 'caustic_fold_singularity':
      return [-1.15, 1.6, -1.35, 1.35];
    case 'caustic_cusp_singularity':
      return [-1.95, 1.3, -1.35, 1.35];
    case 'evolute_caustic_duality':
      return [-1.25, 1.55, -1.35, 1.35];
    case 'seidel_wavefront_surfaces':
      return [-1.35, 1.35, -1.25, 1.25];
    case 'astigmatism_and_coma_bundles':
      return [-0.1, 2.05, -1.1, 1.1];
    case 'eikonal_and_luneburg_trajectories':
      return [-1.55, 1.6, -1.35, 1.35];
    case 'gouy_phase_and_conjugate_jumps':
      return [-2.2, 2.2, -1.25, 1.25];
    case 'angular_spectrum_truncation':
      return [-2.0, 2.0, -0.08, 1.18];
    case 'rainbow_descartes_and_order_caustics':
      return [-1.75, 1.75, -1.35, 1.35];
    case 'spherical_aberration_caustic_horn':
      return [-0.2, 2.05, -1.15, 1.15];
    case 'uniaxial_walkoff_and_double_refraction':
      return [-1.35, 1.35, -1.15, 1.35];
    case 'snell_fresnel_reflection':
      return [-1.45, 1.45, -1.25, 1.25];
    case 'paraxial_abcd_matrices':
      return [-3.3, 3.3, -1.25, 1.25];
    case 'fraunhofer_aperture_diffraction':
      return [-1.15, 1.15, -1.05, 1.05];
    case 'dispersion_group_velocity':
      return [-1.75, 1.75, -1.05, 1.05];
  }
}

function drawAxisCrosshair(ctx: CanvasRenderingContext2D, vp: CanvasViewport) {
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  const y0 = vp.toY(0);
  if (y0 >= 0 && y0 <= vp.height) {
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(vp.width, y0);
    ctx.stroke();
  }
  const x0 = vp.toX(0);
  if (x0 >= 0 && x0 <= vp.width) {
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, vp.height);
    ctx.stroke();
  }
  ctx.restore();
}

function strokePolyline(
  ctx: CanvasRenderingContext2D,
  vp: CanvasViewport,
  pts: Point2D[],
  color: string,
  lineWidth = 1.6,
  dashed = false
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(vp.toX(pts[0].x), vp.toY(pts[0].y));
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(vp.toX(pts[i].x), vp.toY(pts[i].y));
  }
  ctx.stroke();
  ctx.restore();
}

function drawLabel(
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

function drawFermat(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeFermatAnalysis(state);

  // Shade GRIN optical medium gently
  const grad = ctx.createLinearGradient(0, 0, 0, vp.height);
  const tint = Math.max(0.02, Math.abs(state.indexGradientAlpha) * 0.14);
  grad.addColorStop(0, `rgba(15, 118, 110, ${tint})`);
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, `rgba(15, 118, 110, ${tint})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vp.width, vp.height);

  // Conjugate focus vertical plane marker
  if (state.overlays.caustic) {
    const cx = vp.toX(res.conjugateZ);
    ctx.save();
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx, vp.height - 16);
    ctx.stroke();
    ctx.restore();
    drawLabel(ctx, `z_c = ${res.conjugateZ.toFixed(2)}`, cx + 6, 26, '#C2410C');
  }

  // Family of neighboring variation curves matching exact evalTrial amplitude
  if (state.overlays.rays) {
    for (const amp of [-0.9, -0.5, 0.5, 0.9]) {
      const pts: Point2D[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        pts.push({
          x: res.source.x + t * (res.target.x - res.source.x),
          y: amp * state.apertureRadius * 0.52 * Math.sin(PI * t),
        });
      }
      strokePolyline(ctx, vp, pts, 'rgba(100, 116, 139, 0.25)', 1);
    }
  }

  // True geometric stationary ray
  strokePolyline(ctx, vp, res.trueRay, '#0369A1', 2.4);

  // Active deformed trial path
  strokePolyline(ctx, vp, res.trialPath, '#C2410C', 2.1, true);

  // Source & target points
  for (const [pt, label, align] of [
    [res.source, 'P₀', 'left'],
    [res.target, 'P₁', 'left'],
  ] as [Point2D, string, CanvasTextAlign][]) {
    ctx.beginPath();
    ctx.arc(vp.toX(pt.x), vp.toY(pt.y), 5.5, 0, 2 * PI);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawLabel(ctx, label, vp.toX(pt.x) + (label === 'P₀' ? -2 : 8), vp.toY(pt.y) + 16, '#0F172A', align);
  }

  // Draggable midpoint handle on trial path
  const mid = res.trialPath[Math.floor(res.trialPath.length / 2)];
  ctx.beginPath();
  ctx.arc(vp.toX(mid.x), vp.toY(mid.y), 8, 0, 2 * PI);
  ctx.fillStyle = '#C2410C';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawLabel(ctx, `δγ`, vp.toX(mid.x) + 12, vp.toY(mid.y), '#C2410C');

  // Compact corner regime text
  drawLabel(ctx, res.regimeLabel, 16, vp.height - 18, '#0F172A');
}

function drawMalusDupin(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeMalusDupin(state, 19);

  // Shade medium 2 (right of interface)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(vp.toX(res.interfacePoints[0].x), vp.toY(res.interfacePoints[0].y));
  for (const p of res.interfacePoints) ctx.lineTo(vp.toX(p.x), vp.toY(p.y));
  ctx.lineTo(vp.width, vp.height);
  ctx.lineTo(vp.width, 0);
  ctx.closePath();
  ctx.fillStyle =
    state.indexRatio >= 1
      ? 'rgba(3, 105, 161, 0.055)'
      : 'rgba(180, 83, 9, 0.045)';
  ctx.fill();
  ctx.restore();

  // Interface Gamma
  strokePolyline(ctx, vp, res.interfacePoints, '#0F172A', 2.4);
  drawLabel(ctx, 'Γ', vp.toX(res.interfacePoints[75].x) + 8, vp.toY(res.interfacePoints[75].y), '#0F172A');
  drawLabel(ctx, 'n₁ = 1.00', 18, 24, '#475569');
  drawLabel(ctx, `n₂ = ${state.indexRatio.toFixed(2)}`, vp.width - 18, 24, '#0369A1', 'right');

  // Rays colored by branch index
  if (state.overlays.rays) {
    for (const ray of res.rays) {
      const color = ray.tir ? '#B45309' : branchColor(ray.branchIndex);
      strokePolyline(ctx, vp, [ray.start, ray.hit], 'rgba(3, 105, 161, 0.45)', 1.25);
      strokePolyline(ctx, vp, [ray.hit, ray.end], color, ray.tir ? 1.8 : 1.35);

      if (state.overlays.normals && Math.abs(ray.u) < 0.85 && Math.round(ray.u * 9) % 2 === 0) {
        const nStart = {x: ray.hit.x - ray.normal.x * 0.22, y: ray.hit.y - ray.normal.y * 0.22};
        const nEnd = {x: ray.hit.x + ray.normal.x * 0.22, y: ray.hit.y + ray.normal.y * 0.22};
        strokePolyline(ctx, vp, [nStart, nEnd], 'rgba(15, 23, 42, 0.35)', 1, true);
      }
    }
  }

  // Equiphase wavefront sheets
  if (state.overlays.wavefronts) {
    for (const sheet of res.wavefronts) {
      strokePolyline(ctx, vp, sheet, '#0F766E', 1.9);
    }
  }

  if (res.tirCount > 0) {
    drawLabel(
      ctx,
      `TIR active (${res.tirCount} rays · θc = ${res.criticalAngleDeg?.toFixed(1) ?? '—'}°)`,
      16,
      vp.height - 18,
      '#B45309'
    );
  } else {
    drawLabel(ctx, 'Normal congruence preserved (∇S = n t̂)', 16, vp.height - 18, '#0F766E');
  }
}

function drawHuygens(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeHuygensEnvelope(state);

  // Draw secondary wavelets with optional Kirchhoff obliquity alpha tapering
  for (const w of res.wavelets) {
    const cx = vp.toX(w.center.x);
    const cy = vp.toY(w.center.y);
    const rx = Math.abs(vp.toX(w.center.x + w.radius) - cx);
    const ry = Math.abs(vp.toY(w.center.y + w.radius) - cy);
    const baseAngle = Math.atan2(-w.normal.y, w.normal.x);

    if (state.obliquityWeighted) {
      // Forward hemisphere emphasized, backward suppressed
      ctx.save();
      ctx.strokeStyle = 'rgba(3, 105, 161, 0.34)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, baseAngle - PI / 2, baseAngle + PI / 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, baseAngle + PI / 2, baseAngle + 1.5 * PI);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(3, 105, 161, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI);
      ctx.stroke();
      ctx.restore();
    }

    if (state.overlays.normals) {
      strokePolyline(
        ctx,
        vp,
        [w.center, {x: w.center.x + w.normal.x * w.radius, y: w.center.y + w.normal.y * w.radius}],
        'rgba(15, 23, 42, 0.22)',
        1
      );
    }
  }

  // Initial seed wavefront Sigma_0
  strokePolyline(ctx, vp, res.seedCurve, '#0F172A', 2.4);
  drawLabel(ctx, 'Σ₀', vp.toX(res.seedCurve[0].x) - 18, vp.toY(res.seedCurve[0].y), '#0F172A');

  // Advancing forward envelope
  if (state.overlays.wavefronts) {
    strokePolyline(
      ctx,
      vp,
      res.envelopeFront,
      res.cuspOverlap ? '#C2410C' : '#0F766E',
      2.6
    );
  }

  // Unweighted backward envelope shown faint when obliquity is off
  if (!state.obliquityWeighted && state.overlays.wavefronts) {
    strokePolyline(ctx, vp, res.envelopeBack, 'rgba(100, 116, 139, 0.45)', 1.5, true);
  }

  drawLabel(
    ctx,
    res.cuspOverlap
      ? 'Envelope self-crossing (caustic fold formed)'
      : `c·Δt = ${state.propagationDt.toFixed(2)} · N = ${state.waveletCount}`,
    16,
    vp.height - 18,
    res.cuspOverlap ? '#C2410C' : '#0F766E'
  );
}

function drawFresnelZones(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeFresnelZones(state);
  const cx = vp.toX(0);
  const cy = vp.toY(0);

  // Concentric Fresnel half-period rings matching exact integrated zone count
  const maxR = Math.min(vp.width, vp.height) * 0.4;
  const ringCount =
    state.obstructionMode === 'opaque_disk'
      ? Math.max(res.zoneRadii.length + 2, res.blockedZones + 3)
      : res.zoneRadii.length;

  for (let i = ringCount - 1; i >= 0; i--) {
    const r = (Math.sqrt(i + 1) / Math.sqrt(Math.max(1, ringCount))) * maxR;
    const isEven = (i + 1) % 2 === 0;
    let blocked = false;
    if (state.obstructionMode === 'opaque_disk' && i < res.blockedZones) {
      blocked = true;
    } else if (state.obstructionMode === 'zone_plate' && isEven) {
      blocked = true;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * PI);
    if (blocked) {
      ctx.fillStyle = '#1E293B';
    } else {
      ctx.fillStyle = isEven ? 'rgba(3, 105, 161, 0.14)' : 'rgba(15, 118, 110, 0.24)';
    }
    ctx.fill();
    ctx.strokeStyle = blocked ? '#0F172A' : 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Half-plane straight edge overlay shifted by v0 (v0 = 0 at observation point P)
  if (state.obstructionMode === 'half_plane') {
    const edgePx = clamp(cx + res.straightEdgeOffset * 48, 24, vp.width - 24);
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(0, 0, edgePx, vp.height);
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(edgePx, 0);
    ctx.lineTo(edgePx, vp.height);
    ctx.stroke();
    ctx.restore();
  }

  // Center on-axis point P
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, 2 * PI);
  ctx.fillStyle = res.relativeIntensity > 0.2 ? '#F97316' : '#64748B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const modeNote =
    state.obstructionMode === 'opaque_disk'
      ? ` · ${res.blockedZones} blocked`
      : state.obstructionMode === 'half_plane'
        ? ` · v₀ = ${res.straightEdgeOffset.toFixed(2)}`
        : '';

  drawLabel(
    ctx,
    `I / I₀ ≈ ${res.relativeIntensity.toFixed(2)} · φ = ${((res.phaseRad * 180) / PI).toFixed(0)}°${modeNote}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

function drawAiryStage(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const airy = computeAiryEnvelope(state);
  const foldX = vp.toX(0);

  // Shaded illuminated vs dark side
  ctx.fillStyle = 'rgba(3, 105, 161, 0.045)';
  ctx.fillRect(0, 0, foldX, vp.height);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
  ctx.fillRect(foldX, 0, vp.width - foldX, vp.height);

  // Draw vertical interference fringe bands proportional to |Ai(zeta)|^2
  const maxI = Math.max(0.5, ...airy.points.map((p) => p.intensity));
  for (let i = 0; i < airy.points.length - 1; i++) {
    const p = airy.points[i];
    const x1 = vp.toX(p.distance);
    const x2 = vp.toX(airy.points[i + 1].distance);
    const alpha = clamp((p.intensity / maxI) * 0.42, 0, 0.45);
    ctx.fillStyle = `rgba(3, 105, 161, ${alpha})`;
    ctx.fillRect(x1, vp.height * 0.14, Math.max(1.5, x2 - x1), vp.height * 0.72);
  }

  // Curved fold rays tangent to x = 0
  if (state.overlays.rays) {
    const R = clamp(state.foldCurvatureR, 0.4, 3.0);
    for (let i = -5; i <= 5; i++) {
      const yT = i * 0.17;
      const dx = -(yT * yT) / (2.5 * R);
      const pts: Point2D[] = [
        {x: -1.55, y: yT + (-1.55 - dx) * (yT / R)},
        {x: dx, y: yT},
        {x: -1.55, y: yT - (-1.55 - dx) * (yT / R)},
      ];
      strokePolyline(ctx, vp, [pts[0], pts[1]], 'rgba(15, 23, 42, 0.25)', 1);
    }
  }

  // Fold caustic line
  if (state.overlays.caustic) {
    ctx.save();
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(foldX, 16);
    ctx.lineTo(foldX, vp.height - 16);
    ctx.stroke();
    ctx.restore();
    drawLabel(ctx, 'Fold caustic (ζ = 0)', foldX + 8, 28, '#C2410C');
  }

  drawLabel(ctx, 'Illuminated (ζ < 0, 2 rays)', 18, 28, '#0369A1');
  drawLabel(ctx, 'Shadow (ζ > 0)', vp.width - 18, 28, '#475569', 'right');
  drawLabel(
    ctx,
    `Boundary width ~ λ²/³R¹/³ = ${airy.boundaryLayerWidth.toFixed(3)} · Peak ∝ k¹/³`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

function drawFoldCaustic(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeFoldCaustic(state, 27);

  // Reflected rays colored by Jacobian sign / branch index
  if (state.overlays.rays) {
    for (const ray of res.rays) {
      strokePolyline(ctx, vp, [ray.origin, ray.end], branchColor(ray.branchIndex), 1.15);
    }
  }

  // Mirror profile Gamma
  strokePolyline(ctx, vp, res.mirrorPoints, '#0F172A', 2.8);

  // Caustic envelope curve (J = 0)
  if (state.overlays.caustic && res.causticPoints.length > 1) {
    strokePolyline(ctx, vp, res.causticPoints, '#C2410C', 2.6);
  }

  // Slice plane corresponding to Jacobian strip
  const sliceX = vp.toX(clamp(1.35 - (1.35 - state.receiverZ * 0.55) * 0.85, -1.0, 1.3));
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(sliceX, 18);
  ctx.lineTo(sliceX, vp.height - 18);
  ctx.stroke();
  ctx.restore();

  drawLabel(
    ctx,
    `Jacobian zero crossings: ${res.zeroCrossings.length}`,
    16,
    vp.height - 18,
    '#C2410C'
  );
}

function drawCuspCaustic(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeCuspCatastrophe(state);

  // Optional branch multiplicity heatmap across (a, b) control space
  if (state.overlays.multiplicityHeatmap) {
    const stepX = 12;
    const stepY = 12;
    for (let px = 0; px < vp.width; px += stepX) {
      for (let py = 0; py < vp.height; py += stepY) {
        const aVal = vp.fromX(px + stepX * 0.5);
        const bVal = vp.fromY(py + stepY * 0.5);
        const inside = 4 * aVal ** 3 + 27 * bVal ** 2 < 0;
        ctx.fillStyle = inside ? 'rgba(194, 65, 12, 0.14)' : 'rgba(3, 105, 161, 0.04)';
        ctx.fillRect(px, py, stepX, stepY);
      }
    }
  }

  // Sample tangent rays fanning across the cusp
  if (state.overlays.rays) {
    for (const ray of res.sampleRays) {
      strokePolyline(ctx, vp, [ray.start, ray.end], branchColor(ray.branchIndex) + '66', 1.1);
    }
  }

  // Shaded 3-ray interior region
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(vp.toX(res.cuspCurveUpper[0].x), vp.toY(res.cuspCurveUpper[0].y));
  for (const p of res.cuspCurveUpper) ctx.lineTo(vp.toX(p.x), vp.toY(p.y));
  for (let i = res.cuspCurveLower.length - 1; i >= 0; i--) {
    ctx.lineTo(vp.toX(res.cuspCurveLower[i].x), vp.toY(res.cuspCurveLower[i].y));
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(194, 65, 12, 0.09)';
  ctx.fill();
  ctx.restore();

  // Exact semicubical cusp boundary 4a^3 + 27b^2 = 0
  if (state.overlays.caustic) {
    strokePolyline(ctx, vp, res.cuspCurveUpper, '#C2410C', 2.6);
    strokePolyline(ctx, vp, res.cuspCurveLower, '#C2410C', 2.6);
  }

  // Interactive probe point (a, b)
  const px = vp.toX(res.probePoint.x);
  const py = vp.toY(res.probePoint.y);
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, 2 * PI);
  ctx.fillStyle = res.branchCount === 3 ? '#C2410C' : '#0369A1';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawLabel(ctx, '3 rays (4a³+27b² < 0)', vp.toX(-1.65), vp.toY(0), '#C2410C');
  drawLabel(ctx, '1 ray', vp.toX(0.65), vp.toY(0.55), '#0369A1');
  drawLabel(
    ctx,
    `Active probe (a=${state.cuspA.toFixed(2)}, b=${state.cuspB.toFixed(2)}) · ${res.branchCount} real ${res.branchCount === 1 ? 'ray' : 'rays'}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

function drawEvolute(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeEvoluteDuality(state);

  // Surface normals reaching centers of curvature
  if (state.overlays.normals) {
    for (const n of res.normals) {
      strokePolyline(
        ctx,
        vp,
        [n.origin, n.center],
        n.isCuspCandidate ? 'rgba(194, 65, 12, 0.35)' : 'rgba(15, 23, 42, 0.2)',
        1.1,
        !res.isNormalIncidence
      );
    }
  }

  // Actual reflected rays (when oblique, they peel off the evolute!)
  if (state.overlays.rays) {
    for (const ray of res.obliqueRays) {
      strokePolyline(
        ctx,
        vp,
        [ray.origin, ray.end],
        res.isNormalIncidence ? '#0369A1' : 'rgba(3, 105, 161, 0.65)',
        1.25
      );
    }
  }

  // Reflector Gamma
  strokePolyline(ctx, vp, res.reflectorPoints, '#0F172A', 2.8);

  // Evolute locus
  if (state.overlays.caustic && res.evolutePoints.length > 1) {
    strokePolyline(ctx, vp, res.evolutePoints, '#C2410C', 2.5);
  }

  drawLabel(
    ctx,
    res.isNormalIncidence
      ? 'Conformal normal wavefront (δθ = 0°): evolute = exact caustic'
      : `Tilt δθ = ${state.incidenceAngleDeg.toFixed(0)}° from local normal: rays detach from evolute`,
    16,
    vp.height - 18,
    res.isNormalIncidence ? '#0F766E' : '#B45309'
  );
}

function drawSeidelMap(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeSeidelSurface(state, 27);
  const cx = vp.toX(0);
  const cy = vp.toY(0);
  const radiusPx = Math.min(vp.width, vp.height) * 0.4;

  // Determine symmetric color scale
  const maxAbs = Math.max(0.5, ...res.pupilGrid.map((s) => Math.abs(s.wWaves)));

  // Draw circular pupil heatmap
  const cell = (radiusPx * 2) / 26;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radiusPx, 0, 2 * PI);
  ctx.clip();

  for (const s of res.pupilGrid) {
    const t = clamp(s.wWaves / maxAbs, -1, 1);
    const px = cx + s.xP * radiusPx;
    const py = cy - s.yP * radiusPx;
    if (t >= 0) {
      ctx.fillStyle = `rgba(194, 65, 12, ${0.08 + t * 0.8})`;
    } else {
      ctx.fillStyle = `rgba(3, 105, 161, ${0.08 + -t * 0.8})`;
    }
    ctx.fillRect(px - cell * 0.56, py - cell * 0.56, cell * 1.12, cell * 1.12);
  }
  ctx.restore();

  // Reference sphere pupil rim
  if (state.overlays.referenceSphere) {
    ctx.save();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radiusPx, 0, 2 * PI);
    ctx.stroke();
    ctx.restore();
  }

  // Gradient vectors (ray slopes)
  if (state.overlays.rays) {
    const gScale = 0.032 * radiusPx;
    for (let i = 0; i < res.pupilGrid.length; i += 5) {
      const s = res.pupilGrid[i];
      if (s.rho > 0.92) continue;
      const x1 = cx + s.xP * radiusPx;
      const y1 = cy - s.yP * radiusPx;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + s.dx * gScale, y1 - s.dy * gScale);
      ctx.stroke();
    }
  }

  drawLabel(
    ctx,
    `W_rms = ${res.rmsWaves.toFixed(2)}λ · PV = ${res.pvWaves.toFixed(2)}λ · Strehl ≈ ${res.strehlApprox.toFixed(2)}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

function drawAstigmatism(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  drawAxisCrosshair(ctx, vp);
  const res = computeAstigmatismAndComa(state);

  // Aperture plane at x = 0
  ctx.save();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(vp.toX(0), vp.toY(-state.apertureRadius * 0.95));
  ctx.lineTo(vp.toX(0), vp.toY(state.apertureRadius * 0.95));
  ctx.stroke();
  ctx.restore();

  // Tangential rays (cerulean) & Sagittal rays (teal)
  if (state.overlays.rays) {
    for (const r of res.tangentialRays) {
      strokePolyline(ctx, vp, [r.start, r.end], '#0369A1', 1.25);
    }
    for (const r of res.sagittalRays) {
      strokePolyline(ctx, vp, [r.start, r.end], 'rgba(15, 118, 110, 0.7)', 1.25, true);
    }
  }

  // Focal line markers: T, Circle of Least Confusion, S
  const markers: [number, string, string][] = [
    [res.zTangential, 'T', '#0369A1'],
    [res.zLeastConfusion, 'CLC', '#C2410C'],
    [res.zSagittal, 'S', '#0F766E'],
  ];

  for (const [z, lbl, col] of markers) {
    const px = vp.toX(z);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lbl === 'CLC' ? 2 : 1.5;
    ctx.setLineDash(lbl === 'CLC' ? [] : [4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, 24);
    ctx.lineTo(px, vp.height - 32);
    ctx.stroke();
    ctx.restore();
    drawLabel(ctx, lbl, px, 16, col, 'center');
  }

  const sep = Math.abs(res.zSagittal - res.zTangential);
  drawLabel(
    ctx,
    `Δz_TS = ${sep.toFixed(2)} · Coma wedge = 60° full (${res.comaHalfAngleDeg.toFixed(1)}° half)`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

export function renderOpticalCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lemmaId: LemmaId,
  state: OpticalState
): CanvasViewport {
  ctx.clearRect(0, 0, width, height);
  const [xMin, xMax, yMin, yMax] = getLemmaBounds(lemmaId);
  const vp = createViewport(width, height, xMin, xMax, yMin, yMax);

  switch (lemmaId) {
    case 'fermat_stationary_deformation':
      drawFermat(ctx, vp, state);
      break;
    case 'malus_dupin_orthogonality':
      drawMalusDupin(ctx, vp, state);
      break;
    case 'huygens_envelope_construction':
      drawHuygens(ctx, vp, state);
      break;
    case 'fresnel_zones_and_phasors':
      drawFresnelZones(ctx, vp, state);
      break;
    case 'airy_diffraction_envelopes':
      drawAiryStage(ctx, vp, state);
      break;
    case 'caustic_fold_singularity':
      drawFoldCaustic(ctx, vp, state);
      break;
    case 'caustic_cusp_singularity':
      drawCuspCaustic(ctx, vp, state);
      break;
    case 'evolute_caustic_duality':
      drawEvolute(ctx, vp, state);
      break;
    case 'seidel_wavefront_surfaces':
      drawSeidelMap(ctx, vp, state);
      break;
    case 'astigmatism_and_coma_bundles':
      drawAstigmatism(ctx, vp, state);
      break;
    case 'eikonal_and_luneburg_trajectories':
      drawGrin(ctx, vp, state);
      break;
    case 'gouy_phase_and_conjugate_jumps':
      drawGouy(ctx, vp, state);
      break;
    case 'angular_spectrum_truncation':
      drawAngularSpectrum(ctx, vp, state);
      break;
    case 'rainbow_descartes_and_order_caustics':
      drawRainbow(ctx, vp, state);
      break;
    case 'spherical_aberration_caustic_horn':
      drawSphericalHorn(ctx, vp, state);
      break;
    case 'uniaxial_walkoff_and_double_refraction':
      drawUniaxial(ctx, vp, state);
      break;
    case 'snell_fresnel_reflection':
      drawSnellFresnel(ctx, vp, state);
      break;
    case 'paraxial_abcd_matrices':
      drawParaxialAbcd(ctx, vp, state);
      break;
    case 'fraunhofer_aperture_diffraction':
      drawFraunhofer(ctx, vp, state);
      break;
    case 'dispersion_group_velocity':
      drawDispersion(ctx, vp, state);
      break;
  }

  return vp;
}
