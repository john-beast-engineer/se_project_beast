import { useEffect, useRef } from "react";

/* Hand-rolled on a canvas rather than pulled from npm. Confetti is a
   few hundred rectangles under gravity; a dependency for that is a
   supply chain and a bundle cost for something this file does in under
   a hundred lines.

   Everything lives inside the effect. Nothing here touches React state
   per frame — sixty re-renders a second to move some paper would make
   the whole dashboard re-reconcile behind the overlay. */

const COUNT = 140;
const DURATION_MS = 4200;
const GRAVITY = 0.00042;
const DRAG = 0.9985;

function Confetti({ colors }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    /* Someone who has asked their OS to reduce motion has asked for
       exactly this not to happen. The card still appears; it just
       does not throw paper at them. */
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    /* Burst from behind the card, biased upward, so it reads as the
       beast arriving rather than as weather. */
    const originX = width / 2;
    const originY = height * 0.42;

    const particles = Array.from({ length: COUNT }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.25 + Math.random() * 0.75;
      return {
        x: originX + (Math.random() - 0.5) * 60,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.45,
        w: 5 + Math.random() * 6,
        h: 9 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.012,
        color: colors[Math.floor(Math.random() * colors.length)],
tilt: Math.random() * Math.PI * 2,
        vtilt: 0.004 + Math.random() * 0.006,
      };
    });

    let raf = 0;
    let startedAt = 0;
    let previous = 0;

    const frame = (now) => {
      if (!startedAt) {
        startedAt = now;
        previous = now;
      }
      /* Elapsed is measured off the start stamp and the step off the
         previous frame, rather than accumulated per tick. An
         accumulator drifts, and stalls outright when the tab is
         backgrounded and rAF stops firing. */
      const elapsed = now - startedAt;
      const step = Math.min(now - previous, 48);
      previous = now;

      ctx.clearRect(0, 0, width, height);

      /* Fade the whole field out over the last second instead of
         letting pieces vanish mid-air. */
      const fade = elapsed > DURATION_MS - 1000
        ? Math.max(0, (DURATION_MS - elapsed) / 1000)
        : 1;

      for (const p of particles) {
        p.vy += GRAVITY * step;
        p.vx *= DRAG;
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.rot += p.vr * step;
        p.tilt += p.vtilt * step;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        /* Scaling the width by the tilt makes each piece look like it
           is turning over in the air, which is most of what sells
           confetti as paper rather than as dots. */
        ctx.scale(Math.cos(p.tilt), 1);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (elapsed < DURATION_MS) raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [colors]);

  return <canvas ref={canvasRef} className="levelup__confetti" aria-hidden="true" />;
}

export default Confetti;
