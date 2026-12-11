"use client";

import { useEffect, useRef } from "react";

const DURATION = 1100;

/**
 * Counts up to `value` once when scrolled into view. The server renders the
 * final value and its width is reserved, so nothing shifts. The text node is
 * updated directly: no React render per frame.
 */
export function CountUp({ value, decimals = 0, className = "" }: { value: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const final = fmt(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = (n: number) => {
      const text = n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      if (el.firstChild) el.firstChild.nodeValue = text;
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.ready = "";
      return;
    }
    let raf = 0;
    write(0);
    el.dataset.ready = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / DURATION);
          write(value * (1 - Math.pow(1 - p, 4)));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      write(value);
    };
  }, [value, decimals]);

  return (
    <span ref={ref} className={`countup inline-block ${className}`} style={{ minWidth: `${final.length}ch` }}>
      {final}
    </span>
  );
}
