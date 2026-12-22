import '@testing-library/jest-dom/vitest';
import {vi} from 'vitest';

// Provide lightweight canvas 2D context mock for jsdom rendering tests
const noop = () => {};
const mockCtx = {
  clearRect: noop,
  fillRect: noop,
  strokeRect: noop,
  beginPath: noop,
  closePath: noop,
  moveTo: noop,
  lineTo: noop,
  arc: noop,
  ellipse: noop,
  clip: noop,
  save: noop,
  restore: noop,
  stroke: noop,
  fill: noop,
  fillText: noop,
  setLineDash: noop,
  setTransform: noop,
  createLinearGradient: () => ({addColorStop: noop}),
  strokeStyle: '',
  fillStyle: '',
  lineWidth: 1,
  lineJoin: 'round',
  lineCap: 'round',
  font: '',
  textAlign: 'left',
  textBaseline: 'alphabetic',
};

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => mockCtx as unknown as CanvasRenderingContext2D
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
}

if (typeof window !== 'undefined' && !window.scrollTo) {
  window.scrollTo = vi.fn();
}

if (typeof window !== 'undefined' && !('ResizeObserver' in window)) {
  (window as unknown as {ResizeObserver: unknown}).ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
}
