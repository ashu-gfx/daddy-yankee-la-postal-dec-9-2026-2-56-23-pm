import React, { useEffect, useRef } from 'react';

interface TornPaperEdgeProps {
  fillColor: string;
  variant?: 'a' | 'b' | 'c';
  flip?: boolean;
  className?: string;
}

// Deterministic seeded pseudo-random helper so droplets & wave teeth stay crisp
function hash1(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const TornPaperEdge: React.FC<TornPaperEdgeProps> = ({
  fillColor,
  variant = 'a',
  flip = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const seedOffset = variant === 'a' ? 11 : variant === 'b' ? 47 : 89;
    let isVisible = true;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let scrollEnergy = 0;
    let time = 0;

    // Pre-generate 28 organic splatter droplets along the ridge
    const droplets = Array.from({ length: 28 }, (_, i) => ({
      xNorm: 0.04 + hash1(seedOffset + i * 3.1) * 0.92,
      yLift: 10 + hash1(seedOffset + i * 7.3) * 34,
      radius: 1.8 + hash1(seedOffset + i * 11.7) * 5.2,
      phase: hash1(seedOffset + i * 5.9) * Math.PI * 2,
    }));

    const draw = () => {
      if (!isVisible) return;
      const w = canvas.clientWidth || 1440;
      const h = canvas.clientHeight || 88;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const currentScroll = window.scrollY;
      const deltaScroll = Math.abs(currentScroll - lastScrollY);
      lastScrollY = currentScroll;
      scrollEnergy = Math.min(1.5, scrollEnergy * 0.88 + deltaScroll * 0.015);
      time += 0.035;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (flip) {
        ctx.translate(0, h);
        ctx.scale(1, -1);
      }

      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.moveTo(0, h);

      const steps = 160;
      const crestHeights: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = t * w;
        // Multi-octave jagged torn-paint profile matching 00:25, 00:49, 01:02, 01:25
        const n1 = Math.sin(t * 22.0 + seedOffset) * 11;
        const n2 = Math.sin(t * 67.0 + seedOffset * 2.1 + time * (0.4 + scrollEnergy)) * 5.5;
        const n3 = (hash1(i * 1.37 + seedOffset) - 0.5) * 9.0;
        const ridgeY = h * 0.54 + n1 + n2 + n3 - scrollEnergy * 4.5 * Math.sin(t * 14.0 + time);
        crestHeights.push(ridgeY);
        ctx.lineTo(x, ridgeY);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Dynamic flying paint droplets erupting above the torn crest
      droplets.forEach((d) => {
        const idx = Math.min(steps, Math.floor(d.xNorm * steps));
        const baseY = crestHeights[idx] ?? h * 0.5;
        const bounce = Math.sin(time * 1.4 + d.phase) * (2.0 + scrollEnergy * 9.0);
        const dy = baseY - d.yLift - Math.abs(bounce);
        if (dy > 2) {
          ctx.beginPath();
          ctx.ellipse(
            d.xNorm * w,
            dy,
            d.radius * (1 + scrollEnergy * 0.15),
            d.radius * (0.85 + hash1(d.phase) * 0.4),
            d.phase,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      });

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        if (nowVisible && !isVisible) {
          isVisible = true;
          draw();
        } else {
          isVisible = nowVisible;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    draw();

    return () => {
      isVisible = false;
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [fillColor, variant, flip]);

  return (
    <div
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-14 sm:h-20 md:h-24 block" />
    </div>
  );
};
