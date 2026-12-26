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
import {branchColor, clamp, degToRad, PI} from '../physics/math';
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

  // Highlight point-source P0 and antipodal conjugate image P1 for Maxwell fisheye
  if (state.grinProfileFamily === 'maxwell_fisheye') {
    for (const [pt, lbl, col, align] of [
      [{x: -1, y: 0}, 'P₀', '#0F172A', 'right'],
      [{x: 1, y: 0}, 'P₁', '#C2410C', 'left'],
    ] as [Point2D, string, string, CanvasTextAlign][]) {
      ctx.beginPath();
      ctx.arc(vp.toX(pt.x), vp.toY(pt.y), 5, 0, 2 * PI);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      label(ctx, lbl, vp.toX(pt.x) + (align === 'right' ? -10 : 10), vp.toY(pt.y), col, align);
    }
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
      ? `p=${res.orderP} (${res.orderP - 1} bounce${res.orderP - 1 === 1 ? '' : 's'}) · θᵢ=${res.descartesThetaIDeg?.toFixed(1)}° · anti-solar ${(180 - res.descartesAngleDeg).toFixed(1)}° · n=${res.indexN.toFixed(3)}`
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

export function drawSnellFresnel(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeFresnelReflection(state);
  const iy = vp.toY(0);

  // Medium 2 occupies bottom half (y < 0 in math coords)
  ctx.fillStyle = state.indexRatio >= 1 ? 'rgba(3, 105, 161, 0.065)' : 'rgba(180, 83, 9, 0.05)';
  ctx.fillRect(0, iy, vp.width, vp.height - iy);

  // Planar interface y = 0 and surface normal x = 0
  line(ctx, vp, [{x: vp.xMin, y: 0}, {x: vp.xMax, y: 0}], '#0F172A', 2.4);
  line(ctx, vp, [{x: 0, y: -1.25}, {x: 0, y: 1.25}], 'rgba(15, 23, 42, 0.25)', 1.2, true);

  label(ctx, 'n₁ = 1.00', 18, 26, '#475569');
  label(ctx, `n₂ = ${state.indexRatio.toFixed(2)}`, 18, vp.height - 46, '#0369A1');

  const thI = degToRad(res.thetaIDeg);
  const rayLen = 1.25;
  const incStart: Point2D = {x: -rayLen * Math.sin(thI), y: rayLen * Math.cos(thI)};
  const refEnd: Point2D = {x: rayLen * Math.sin(thI), y: rayLen * Math.cos(thI)};

  // Incident ray
  line(ctx, vp, [incStart, {x: 0, y: 0}], '#0F172A', 2.4);

  // Optional incident wavefront ticks
  if (state.overlays.wavefronts) {
    const wx = Math.cos(thI) * 0.16;
    const wy = Math.sin(thI) * 0.16;
    for (const d of [0.35, 0.65, 0.95]) {
      const px = -d * Math.sin(thI);
      const py = d * Math.cos(thI);
      line(ctx, vp, [{x: px - wx, y: py - wy}, {x: px + wx, y: py + wy}], 'rgba(15, 118, 110, 0.5)', 1.4);
    }
  }

  // Reflected ray: alpha reflects average reflectance (stronger line for higher R)
  const rAvg = 0.5 * (res.rS + res.rP);
  const refColor = res.isTir ? '#B45309' : `rgba(194, 65, 12, ${clamp(0.28 + rAvg * 0.72, 0.28, 1)})`;
  line(ctx, vp, [{x: 0, y: 0}, refEnd], refColor, res.isTir ? 2.8 : 1.4 + rAvg * 1.8);
  label(
    ctx,
    res.isTir ? 'TIR (100%)' : `R_s=${(res.rS * 100).toFixed(0)}% · R_p=${(res.rP * 100).toFixed(0)}%`,
    vp.toX(refEnd.x * 0.68) + 8,
    vp.toY(refEnd.y * 0.68),
    res.isTir ? '#B45309' : '#C2410C'
  );

  // Brewster angle guide marker
  const thB = degToRad(res.brewsterDeg);
  if (thB > 0.05 && thB < PI / 2 - 0.05) {
    const bEnd: Point2D = {x: 0.95 * Math.sin(thB), y: 0.95 * Math.cos(thB)};
    line(ctx, vp, [{x: 0, y: 0}, bEnd], 'rgba(15, 118, 110, 0.35)', 1.1, true);
    label(ctx, `θ_B ${res.brewsterDeg.toFixed(1)}°`, vp.toX(bEnd.x), vp.toY(bEnd.y) - 10, '#0F766E', 'center');
  }

  // Transmitted ray or evanescent decay marker
  if (!res.isTir && res.thetaTDeg !== null) {
    const thT = degToRad(res.thetaTDeg);
    const tEnd: Point2D = {x: rayLen * Math.sin(thT), y: -rayLen * Math.cos(thT)};
    line(ctx, vp, [{x: 0, y: 0}, tEnd], '#0369A1', 2.4);
    label(ctx, `θₜ = ${res.thetaTDeg.toFixed(1)}°`, vp.toX(tEnd.x * 0.65) + 8, vp.toY(tEnd.y * 0.65), '#0369A1');

    if (state.overlays.wavefronts) {
      const wx = Math.cos(thT) * 0.16;
      const wy = Math.sin(thT) * 0.16;
      for (const d of [0.35, 0.65, 0.95]) {
        const px = d * Math.sin(thT);
        const py = -d * Math.cos(thT);
        line(ctx, vp, [{x: px - wx, y: py - wy}, {x: px + wx, y: py + wy}], 'rgba(3, 105, 161, 0.45)', 1.3);
      }
    }
  } else {
    // Evanescent skin wave beneath interface
    const evPts: Point2D[] = [];
    for (let i = 0; i <= 48; i++) {
      const x = -0.2 + (i / 48) * 1.4;
      evPts.push({x, y: -0.14 * Math.exp(-Math.max(0, x) * 1.8) * (0.5 + 0.5 * Math.cos(x * 14))});
    }
    line(ctx, vp, evPts, 'rgba(3, 105, 161, 0.45)', 1.6, true);
    label(ctx, 'Evanescent tail', vp.toX(0.55), vp.toY(-0.22), '#475569', 'center');
  }

  label(
    ctx,
    res.isTir
      ? `TIR active (θ_c = ${res.criticalDeg?.toFixed(1)}°) · φ_s = ${res.tirPhaseShiftSDeg.toFixed(0)}°, φ_p = ${res.tirPhaseShiftPDeg.toFixed(0)}°`
      : `θᵢ = ${res.thetaIDeg.toFixed(0)}° · θ_B = ${res.brewsterDeg.toFixed(1)}° · n₁sinθ₁ = n₂sinθ₂`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

export function drawParaxialAbcd(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeAbcdMatrix(state);

  // Optical axis
  line(ctx, vp, [{x: vp.xMin, y: 0}, {x: vp.xMax, y: 0}], 'rgba(15, 23, 42, 0.2)', 1.1, true);

  // Thin lens at x = 0 with double-arrow tips
  const lensH = 1.05;
  line(ctx, vp, [{x: 0, y: -lensH}, {x: 0, y: lensH}], '#0F172A', 2.8);
  line(ctx, vp, [{x: -0.07, y: lensH - 0.1}, {x: 0, y: lensH}, {x: 0.07, y: lensH - 0.1}], '#0F172A', 2.2);
  line(ctx, vp, [{x: -0.07, y: -lensH + 0.1}, {x: 0, y: -lensH}, {x: 0.07, y: -lensH + 0.1}], '#0F172A', 2.2);

  // Focal point dots (-f, +f)
  for (const [fx, lbl] of [[-res.f, 'F'], [res.f, "F'"]] as [number, string][]) {
    if (fx > vp.xMin && fx < vp.xMax) {
      ctx.beginPath();
      ctx.arc(vp.toX(fx), vp.toY(0), 4, 0, 2 * PI);
      ctx.fillStyle = '#0F766E';
      ctx.fill();
      label(ctx, lbl, vp.toX(fx), vp.toY(0) + 15, '#0F766E', 'center');
    }
  }

  // Object arrow at exact un-clamped position xObj = -res.sObj
  const hObj = 0.55 * clamp(state.apertureRadius, 0.35, 1.0);
  const xObj = -res.sObj;
  line(ctx, vp, [{x: xObj, y: 0}, {x: xObj, y: hObj}], '#0369A1', 2.8);
  label(ctx, 'Object', vp.toX(xObj), vp.toY(hObj) - 12, '#0369A1', 'center');

  // Principal rays (all three intersect at exact image position (sImg, hImg))
  const rayColors = ['#0369A1', '#0F766E', '#C2410C'];
  res.rayTraces.forEach((trace, idx) => {
    line(ctx, vp, trace, rayColors[idx % rayColors.length], 1.7);
  });

  // Virtual image dashed ray back-extensions when object lies inside F
  res.virtualRayExtensions.forEach((ext, idx) => {
    line(ctx, vp, ext, rayColors[idx % rayColors.length] + '88', 1.3, true);
  });

  // Real or virtual image arrow if inside viewport
  if (res.sImg !== null && Math.abs(res.sImg) > 0.05 && res.sImg > vp.xMin + 0.1 && res.sImg < vp.xMax - 0.1) {
    const hImgRaw = -hObj * (res.sImg / res.sObj);
    const hImg = clamp(hImgRaw, -1.12, 1.12);
    const isVirtual = res.sImg < 0;
    line(ctx, vp, [{x: res.sImg, y: 0}, {x: res.sImg, y: hImg}], '#C2410C', 2.6, isVirtual);
    label(
      ctx,
      isVirtual ? 'Virtual' : 'Image',
      vp.toX(res.sImg),
      vp.toY(hImg) + (hImg < 0 ? 14 : -12),
      '#C2410C',
      'center'
    );
  }

  label(
    ctx,
    `det(M) = ${res.cavityDet.toFixed(2)} · f = ${res.f.toFixed(2)} · g² = ${res.stabilityParam.toFixed(2)} (${res.isStableCavity ? 'stable' : 'unstable'})`,
    16,
    vp.height - 18,
    res.isStableCavity ? '#0F766E' : '#C2410C'
  );
}

export function drawFraunhofer(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeFraunhofer(state);
  const isCirc = state.apertureShape === 'circular_disk';

  // Upper region: visual 2D intensity band / Airy disk preview
  const cyBand = vp.height * 0.3;
  const cxMid = vp.width * 0.5;
  const maxTheta = res.profile[res.profile.length - 1]?.thetaDeg ?? 1;

  if (isCirc) {
    const maxR = Math.min(vp.width * 0.28, vp.height * 0.24);
    for (let i = res.profile.length - 1; i >= Math.floor(res.profile.length / 2); i--) {
      const p = res.profile[i];
      const frac = Math.abs(p.thetaDeg) / maxTheta;
      const r = frac * maxR;
      const alpha = clamp(Math.pow(p.intensity, 0.55) * 0.92, 0.02, 0.95);
      ctx.fillStyle = `rgba(3, 105, 161, ${alpha})`;
      ctx.beginPath();
      ctx.arc(cxMid, cyBand, Math.max(1.5, r), 0, 2 * PI);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxMid, cyBand, maxR, 0, 2 * PI);
    ctx.stroke();
  } else {
    const bandH = vp.height * 0.22;
    for (let i = 0; i < res.profile.length - 1; i++) {
      const p = res.profile[i];
      const x1 = vp.toX(p.thetaDeg / maxTheta);
      const x2 = vp.toX(res.profile[i + 1].thetaDeg / maxTheta);
      const alpha = clamp(Math.pow(p.intensity, 0.58) * 0.92, 0.02, 0.95);
      ctx.fillStyle = `rgba(3, 105, 161, ${alpha})`;
      ctx.fillRect(x1, cyBand - bandH / 2, Math.max(1.5, x2 - x1), bandH);
    }
  }

  // Lower region: normalized intensity curve I(θ)/I₀
  const baseY = -0.92;
  const heightScale = 0.72;
  line(ctx, vp, [{x: -1, y: baseY}, {x: 1, y: baseY}], 'rgba(15, 23, 42, 0.2)', 1.2);
  line(
    ctx,
    vp,
    res.profile.map((p) => ({x: p.thetaDeg / maxTheta, y: baseY + p.intensity * heightScale})),
    '#0369A1',
    2.4
  );

  // First zero markers (±θ₁)
  const zFrac = clamp(res.firstZeroDeg / maxTheta, 0, 0.98);
  for (const sgn of [-1, 1]) {
    const zx = vp.toX(sgn * zFrac);
    ctx.save();
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(zx, vp.toY(baseY + heightScale));
    ctx.lineTo(zx, vp.toY(baseY));
    ctx.stroke();
    ctx.restore();
  }
  label(ctx, `θ₁ = ${res.firstZeroDeg.toFixed(2)}°`, vp.toX(zFrac) + 6, vp.toY(baseY + 0.35), '#C2410C');

  label(
    ctx,
    `${isCirc ? 'Circular Airy disk [2J₁(x)/x]² (1.22 λ/D)' : 'Single slit sinc² (λ/a)'} · 1st lobe = ${(res.peakRatio * 100).toFixed(2)}%`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}

export function drawDispersion(ctx: CanvasRenderingContext2D, vp: CanvasViewport, state: OpticalState) {
  const res = computeDispersion(state);
  const apexRad = degToRad(clamp(state.prismApexDeg, 20, 75));
  const h = 0.88;
  const halfBase = h * Math.tan(apexRad / 2);

  // Equilateral/isosceles glass prism centered horizontally
  const top: Point2D = {x: 0, y: 0.72};
  const left: Point2D = {x: -halfBase, y: 0.72 - h * 1.45};
  const right: Point2D = {x: halfBase, y: 0.72 - h * 1.45};

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(vp.toX(top.x), vp.toY(top.y));
  ctx.lineTo(vp.toX(left.x), vp.toY(left.y));
  ctx.lineTo(vp.toX(right.x), vp.toY(right.y));
  ctx.closePath();
  ctx.fillStyle = 'rgba(3, 105, 161, 0.08)';
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Incoming white light beam striking left face
  const hitL: Point2D = {x: -halfBase * 0.45, y: 0.06};
  const incStart: Point2D = {x: -1.65, y: -0.28};
  line(ctx, vp, [incStart, hitL], '#0F172A', 2.8);
  label(ctx, 'White beam', vp.toX(-1.35), vp.toY(-0.08), '#334155');

  // Spectral fan inside & exiting right face
  res.prismAngles.forEach((s, idx) => {
    const spread = (idx - 2) * 0.055;
    const hitR: Point2D = {x: halfBase * 0.45, y: 0.06 - spread * 0.9 - 0.04};
    const exitAng = degToRad(s.devDeg) * 0.68 + 0.14;
    const exitEnd: Point2D = {
      x: hitR.x + 1.18 * Math.cos(exitAng),
      y: hitR.y - 1.18 * Math.sin(exitAng),
    };
    line(ctx, vp, [hitL, hitR], s.color, 1.8);
    line(ctx, vp, [hitR, exitEnd], s.color, 2.2);
  });

  label(ctx, `A = ${state.prismApexDeg.toFixed(0)}°`, vp.toX(0), vp.toY(top.y) - 12, '#0F172A', 'center');
  label(
    ctx,
    `n = ${res.indexN.toFixed(3)} · n_g = ${res.groupIndexNg.toFixed(3)} · V_d = ${res.abbeNumber.toFixed(1)} · ${res.minDeviationDeg !== null ? `δ_min = ${res.minDeviationDeg.toFixed(1)}°` : 'TIR inside prism'}`,
    16,
    vp.height - 18,
    '#0F172A'
  );
}
