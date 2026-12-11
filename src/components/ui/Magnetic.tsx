"use client";

import { useRef } from "react";

const PULL = 0.22;
const MAX = 7;

/**
 * Pulls its child a few pixels toward a nearby mouse pointer. Mouse only:
 * touch, pen and reduced-motion visitors get an ordinary control.
 */
export function Magnetic({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const set = (x: number, y: number) => {
    if (ref.current) ref.current.style.transform = x || y ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` : "";
  };
  return (
    <span
      className={`-m-3 inline-block p-3 ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        const clamp = (n: number) => Math.max(-MAX, Math.min(MAX, n * PULL));
        set(clamp(e.clientX - (r.left + r.width / 2)), clamp(e.clientY - (r.top + r.height / 2)));
      }}
      onPointerLeave={() => set(0, 0)}
    >
      <span ref={ref} className="inline-block transition-transform duration-[260ms] ease-out will-change-transform">
        {children}
      </span>
    </span>
  );
}
