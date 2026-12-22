export const PI = Math.PI;
export const TWO_PI = Math.PI * 2;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  if (min > max) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

export function degToRad(deg: number): number {
  return (safeNumber(deg) * PI) / 180;
}

export function radToDeg(rad: number): number {
  return (safeNumber(rad) * 180) / PI;
}

/**
 * Computes Fresnel cosine C(w) and sine S(w) integrals via composite
 * Gauss-like midpoint Simpson quadrature for smooth, accurate Cornu spirals.
 */
export function fresnelIntegrals(w: number, maxSteps = 240): {c: number; s: number} {
  const safeW = clamp(w, -8, 8);
  if (Math.abs(safeW) < 1e-12) {
    return {c: 0, s: 0};
  }
  const sign = safeW < 0 ? -1 : 1;
  const upper = Math.abs(safeW);
  const steps = Math.max(24, Math.min(maxSteps, Math.ceil(upper * 48) * 2));
  const h = upper / steps;

  let sumC = 0;
  let sumS = 0;
  for (let i = 0; i <= steps; i++) {
    const t = i * h;
    const arg = (PI * t * t) / 2;
    const weight = i === 0 || i === steps ? 1 : i % 2 === 1 ? 4 : 2;
    sumC += weight * Math.cos(arg);
    sumS += weight * Math.sin(arg);
  }
  return {
    c: (sign * h * sumC) / 3,
    s: (sign * h * sumS) / 3,
  };
}

/**
 * Evaluates the Airy function Ai(z) accurately for z in [-14, 6] using its
 * integral representation for moderate z and asymptotic forms outside.
 */
export function airyAi(z: number): number {
  const x = clamp(safeNumber(z), -18, 8);
  if (x > 4.5) {
    const t = (2 / 3) * Math.pow(x, 1.5);
    const pref = 1 / (2 * Math.sqrt(PI) * Math.pow(x, 0.25));
    return pref * Math.exp(-t) * (1 - 5 / (48 * t));
  }
  if (x < -5.5) {
    const absX = -x;
    const t = (2 / 3) * Math.pow(absX, 1.5);
    const pref = 1 / (Math.sqrt(PI) * Math.pow(absX, 0.25));
    return pref * Math.sin(t + PI / 4);
  }
  // Exact convergent Maclaurin series for Ai(x) on [-5.5, 4.5]
  const c1 = 0.3550280538878172; // 1 / (3^(2/3) * Gamma(2/3))
  const c2 = 0.2588194037928068; // 1 / (3^(1/3) * Gamma(1/3))
  let f = 1;
  let g = x;
  let fTerm = 1;
  let gTerm = x;
  const x3 = x * x * x;

  for (let k = 1; k <= 34; k++) {
    fTerm *= x3 / ((3 * k - 1) * (3 * k));
    gTerm *= x3 / ((3 * k) * (3 * k + 1));
    f += fTerm;
    g += gTerm;
    if (Math.abs(fTerm) + Math.abs(gTerm) < 1e-12) {
      break;
    }
  }
  return c1 * f - c2 * g;
}

/**
 * Counts real distinct roots of the depressed cubic t^3 + a t + b = 0,
 * which determines ray multiplicity for the A_3 cusp catastrophe.
 */
export function cuspRealRoots(a: number, b: number): number[] {
  const safeA = clamp(safeNumber(a), -10, 10);
  const safeB = clamp(safeNumber(b), -10, 10);
  const disc = (safeB * safeB) / 4 + (safeA * safeA * safeA) / 27;

  if (disc > 1e-10) {
    const sqrtD = Math.sqrt(disc);
    const u = Math.cbrt(-safeB / 2 + sqrtD);
    const v = Math.cbrt(-safeB / 2 - sqrtD);
    return [u + v];
  }
  if (Math.abs(disc) <= 1e-10) {
    if (Math.abs(safeA) < 1e-10) {
      return [0];
    }
    const r1 = (3 * safeB) / safeA;
    const r2 = (-3 * safeB) / (2 * safeA);
    return [r1, r2].sort((p, q) => p - q);
  }
  const rho = Math.sqrt((-safeA * safeA * safeA) / 27);
  const cosArg = clamp(-safeB / (2 * rho), -1, 1);
  const phi = Math.acos(cosArg);
  const amp = 2 * Math.sqrt(-safeA / 3);
  return [
    amp * Math.cos(phi / 3),
    amp * Math.cos((phi + TWO_PI) / 3),
    amp * Math.cos((phi + 2 * TWO_PI) / 3),
  ].sort((p, q) => p - q);
}

/**
 * Maps a branch index (0, 1, 2) to a consistent, color-blind-safe palette.
 */
export function branchColor(index: number): string {
  const palette = ['#0369A1', '#0F766E', '#B45309'];
  return palette[Math.abs(Math.floor(index)) % palette.length];
}
