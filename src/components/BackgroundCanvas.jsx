import { useEffect, useRef } from 'react';
import { drawScene } from '../lib/scene.js';
import { PALETTES } from '../lib/palettes.js';

export default function BackgroundCanvas({ styleKey }) {
  const canvasRef = useRef(null);
  const palRef = useRef(PALETTES[styleKey]);
  const rafRef = useRef(null);
  const reduceMotionRef = useRef(false);

  // keep the palette ref fresh so the running animation loop (and any static
  // redraw) always picks up the latest style without restarting the loop
  useEffect(() => {
    palRef.current = PALETTES[styleKey];
    if (reduceMotionRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      drawScene(canvas.getContext('2d'), canvas.width, canvas.height, 0, palRef.current);
    }
  }, [styleKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotionRef.current = mq.matches;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    }
    size();

    function onResize() {
      size();
      if (reduceMotionRef.current) {
        drawScene(ctx, canvas.width, canvas.height, 0, palRef.current);
      }
    }
    window.addEventListener('resize', onResize);

    if (reduceMotionRef.current) {
      drawScene(ctx, canvas.width, canvas.height, 0, palRef.current);
    } else {
      const loop = (ts) => {
        drawScene(ctx, canvas.width, canvas.height, ts || 0, palRef.current);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <canvas id="bg-canvas" ref={canvasRef} aria-hidden="true" />;
}
