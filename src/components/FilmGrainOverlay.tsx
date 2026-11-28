import { useEffect, useRef } from 'react';

/**
 * Ultra-subtle animated 35mm cinema film grain overlay (opacity: 0.035, pointer-events: none).
 * Renders at 16fps film cadence on a tiny offscreen-scaled tile to keep CPU/GPU cost negligible.
 */
export function FilmGrainOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const width = 180;
    const height = 180;
    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const buffer = new Uint32Array(imageData.data.buffer);

    const drawFrame = () => {
      for (let i = 0; i < buffer.length; i++) {
        const lum = (Math.random() * 255) | 0;
        // Little-endian ABGR: subtle warm monochrome 35mm silver halide grain
        buffer[i] = (255 << 24) | (lum << 16) | (lum << 8) | lum;
      }
      ctx.putImageData(imageData, 0, 0);
    };

    drawFrame();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTick = 0;
    const interval = 1000 / 16; // 16fps subtle analog grain cadence

    const loop = (now: number) => {
      if (now - lastTick >= interval) {
        lastTick = now;
        drawFrame();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full opacity-[0.035] mix-blend-overlay"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
