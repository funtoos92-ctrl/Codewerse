import React, { useEffect, useRef } from 'react';

/* ── Gradient cursor trail using a lightweight canvas (no Three.js overhead) ── */
const PALETTE = ['#6366f1', '#8b5cf6', '#38bdf8', '#a78bfa', '#c4b5fd', '#06b6d4'];
const TRAIL_LENGTH = 16;
const POINT_SIZE = 7;

export default function CursorTrail() {
  const canvasRef = useRef(null);
  const trail = useRef([]);
  const mouse = useRef({ x: -999, y: -999 });
  const animId = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Push current mouse pos
      trail.current.push({ x: mouse.current.x, y: mouse.current.y });
      if (trail.current.length > TRAIL_LENGTH) trail.current.shift();

      // Draw trail dots
      trail.current.forEach((pt, i) => {
        const alpha = (i / TRAIL_LENGTH);
        const size = POINT_SIZE * (i / TRAIL_LENGTH);
        const colorIdx = Math.floor((i / TRAIL_LENGTH) * PALETTE.length);
        const color = PALETTE[colorIdx] || PALETTE[0];
        ctx.save();
        ctx.globalAlpha = alpha * 0.75;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = size * 2.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animId.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(animId.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
        mixBlendMode: 'screen',
      }}
    />
  );
}
