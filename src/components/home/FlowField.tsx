"use client";

import { useEffect, useRef } from "react";

const CELL = 26;
const DASH = 9;
const RADIUS = 190;

/**
 * The hero's ambient element: a field of short dashes that all run in the
 * direction data flows on this site, left to right. A mouse pointer acts as
 * an obstacle and the flow bends around it.
 *
 * It draws only when something changes (first paint, resize, theme, pointer),
 * never in a permanent loop. Touch and reduced-motion visitors get the still
 * field. Setup waits for an idle moment so it cannot delay first paint.
 */
export function FlowField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let width = 0;
    let height = 0;
    let ink = "#888";
    let accent = "#fc0";
    let raf = 0;
    // Pointer position eased toward its target, and how strongly it acts (0 to 1).
    const p = { x: 0, y: 0, tx: 0, ty: 0, k: 0, tk: 0 };

    const readColours = () => {
      const s = getComputedStyle(document.documentElement);
      ink = s.getPropertyValue("--ink-3").trim() || ink;
      accent = s.getPropertyValue("--accent-ink").trim() || accent;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      for (let y = CELL / 2; y < height; y += CELL) {
        for (let x = CELL / 2; x < width; x += CELL) {
          let angle = Math.sin(x * 0.0042 + y * 0.0061) * 0.42 + Math.cos(y * 0.011) * 0.16;
          let near = 0;
          if (p.k > 0.01) {
            const dx = x - p.x;
            const dy = y - p.y;
            const d = Math.hypot(dx, dy);
            if (d < RADIUS) {
              near = (1 - d / RADIUS) ** 2 * p.k;
              // Tangent to the pointer, on the side that keeps the flow heading right.
              const tangent = Math.atan2(dy, dx) + (dy < 0 ? Math.PI / 2 : -Math.PI / 2);
              angle += (tangent - angle) * Math.min(1, near * 1.6);
            }
          }
          const hx = (Math.cos(angle) * DASH) / 2;
          const hy = (Math.sin(angle) * DASH) / 2;
          ctx.globalAlpha = 0.34 + near * 0.66;
          ctx.strokeStyle = near > 0.18 ? accent : ink;
          ctx.beginPath();
          ctx.moveTo(x - hx, y - hy);
          ctx.lineTo(x + hx, y + hy);
          ctx.stroke();
        }
      }
    };

    const tick = () => {
      raf = 0;
      p.x += (p.tx - p.x) * 0.16;
      p.y += (p.ty - p.y) * 0.16;
      p.k += (p.tk - p.k) * 0.12;
      draw();
      const settled = Math.abs(p.tx - p.x) < 0.4 && Math.abs(p.ty - p.y) < 0.4 && Math.abs(p.tk - p.k) < 0.01;
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = r.width;
      height = r.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      if (p.k < 0.01) {
        p.x = p.tx;
        p.y = p.ty;
      }
      p.tk = 1;
      schedule();
    };
    const onLeave = () => {
      p.tk = 0;
      schedule();
    };
    const onTheme = () => {
      readColours();
      draw();
    };

    let ro: ResizeObserver | undefined;
    let mo: MutationObserver | undefined;
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const start = () => {
      readColours();
      resize();
      canvas.style.opacity = "1";
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
      mo = new MutationObserver(onTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      scheme.addEventListener("change", onTheme);
      if (!still) {
        host.addEventListener("pointermove", onMove);
        host.addEventListener("pointerleave", onLeave);
      }
    };

    const idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 300);
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      mo?.disconnect();
      scheme.removeEventListener("change", onTheme);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none opacity-0 transition-opacity duration-[700ms] ${className}`} />;
}
