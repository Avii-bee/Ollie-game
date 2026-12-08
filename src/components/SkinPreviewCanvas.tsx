import React, { useEffect, useRef } from 'react';
import { drawOllieSprite } from '../game/skinsAndAchievements';
import { SkinId } from '../game/types';

interface SkinPreviewCanvasProps {
  skin: SkinId;
  animate?: boolean;
  width?: number;
  height?: number;
}

export const SkinPreviewCanvas: React.FC<SkinPreviewCanvasProps> = ({
  skin,
  animate = true,
  width = 120,
  height = 104,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      // Subtle ground line
      ctx.fillStyle = '#334155';
      ctx.fillRect(16, height - 18, width - 32, 3);

      ctx.save();
      ctx.translate(width / 2, height - 18);
      ctx.scale(1.65, 1.65);
      drawOllieSprite(ctx, 0, 0, {
        skin,
        facing: 1,
        animPhase: animate ? t * 0.7 : 0,
        isMoving: animate,
        isGrounded: true,
        vy: 0,
      });
      ctx.restore();

      if (animate) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [skin, animate, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="pixelated mx-auto block"
    />
  );
};
