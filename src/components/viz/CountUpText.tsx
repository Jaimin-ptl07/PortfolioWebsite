"use client";

import { useEffect, useRef } from "react";

const DURATION = 1100;

/** Formats a passing, in-between value. The final value is never formatted here. */
function passing(n: number, decimals: number) {
  const [whole, fraction] = n.toFixed(decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/**
 * The moving part of CountUp. The server-rendered text keeps its place and its
 * reserved width, so nothing shifts. The text node is updated directly: no
 * React render per frame. The last frame writes `text` back unchanged.
 */
export function CountUpText({ value, decimals, text, className }: { value: number; decimals: number; text: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = (s: string) => {
      if (el.firstChild) el.firstChild.nodeValue = s;
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.ready = "";
      return;
    }
    let raf = 0;
    write(passing(0, decimals));
    el.dataset.ready = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / DURATION);
          if (p < 1) {
            write(passing(value * (1 - Math.pow(1 - p, 4)), decimals));
            raf = requestAnimationFrame(tick);
          } else {
            write(text);
          }
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      write(text);
    };
  }, [value, decimals, text]);

  return (
    <span ref={ref} className={`countup inline-block ${className}`} style={{ minWidth: `${text.length}ch` }}>
      {text}
    </span>
  );
}
