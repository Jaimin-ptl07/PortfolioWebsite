"use client";

import { useEffect, useRef } from "react";

const CELL = 26;
const DASH = 9;
const RADIUS = 190;
/** A packet's trail: this many points, one stored every few pixels of travel. */
const TRAIL_POINTS = 14;
const TRAIL_STEP = 4;

type Packet = { x: number; y: number; speed: number; trail: number[] };

/**
 * The hero's ambient element: a field of short dashes that all run in the
 * direction data flows on this site, left to right. The field sways slowly
 * and a few packets ride it across the hero. A mouse pointer acts as an
 * obstacle: the flow, and the packets in it, bend around it.
 *
 * It animates only while the hero is on screen and the tab is visible.
 * Reduced-motion visitors get one still frame with no packets. Setup waits
 * for an idle moment so it cannot delay first paint.
 */
export function FlowField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Phones draw at half the frame rate and with fainter packets: the field
    // sits behind the text there, and the battery matters more.
    const minFrame = mouse ? 0 : 30;
    const packetAlpha = mouse ? 0.9 : 0.6;

    let width = 0;
    let height = 0;
    let ink = "#888";
    let accent = "#fc0";
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = false;
    let packets: Packet[] = [];
    // Pointer position eased toward its target, and how strongly it acts (0 to 1).
    const p = { x: 0, y: 0, tx: 0, ty: 0, k: 0, tk: 0 };
    // How close the last sampled point was to the pointer (0 to 1).
    let near = 0;
    // Dashes near the pointer are drawn one by one; the rest in a single stroke.
    const lit: number[] = [];

    const readColours = () => {
      const s = getComputedStyle(document.documentElement);
      ink = s.getPropertyValue("--ink-3").trim() || ink;
      accent = s.getPropertyValue("--accent-ink").trim() || accent;
    };

    /** Direction of flow at a point. Also sets `near`. */
    const angleAt = (x: number, y: number) => {
      let angle = Math.sin(x * 0.0042 + y * 0.0061 + time * 0.00034) * 0.42 + Math.cos(y * 0.011 - time * 0.00022) * 0.16;
      near = 0;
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
      return angle;
    };

    const spawn = (pk: Packet, anywhere: boolean) => {
      pk.x = anywhere ? Math.random() * width : -10 - Math.random() * 60;
      pk.y = CELL + Math.random() * Math.max(1, height - CELL * 2);
      pk.speed = 55 + Math.random() * 60;
      pk.trail.length = 0;
    };

    const seed = () => {
      const count = reduce ? 0 : Math.max(5, Math.min(13, Math.round(width / 85)));
      if (packets.length === count) return;
      packets = Array.from({ length: count }, () => {
        const pk: Packet = { x: 0, y: 0, speed: 0, trail: [] };
        spawn(pk, true);
        return pk;
      });
    };

    const step = (dt: number) => {
      time += dt;
      p.x += (p.tx - p.x) * 0.16;
      p.y += (p.ty - p.y) * 0.16;
      p.k += (p.tk - p.k) * 0.12;
      for (const pk of packets) {
        const a = angleAt(pk.x, pk.y);
        pk.x += (Math.cos(a) * pk.speed * dt) / 1000;
        pk.y += (Math.sin(a) * pk.speed * dt) / 1000;
        const t = pk.trail;
        if (t.length === 0 || Math.hypot(pk.x - t[0], pk.y - t[1]) >= TRAIL_STEP) {
          t.unshift(pk.x, pk.y);
          if (t.length > TRAIL_POINTS * 2) t.length = TRAIL_POINTS * 2;
        }
        if (pk.x - TRAIL_POINTS * TRAIL_STEP > width || pk.y < -CELL || pk.y > height + CELL) spawn(pk, false);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      lit.length = 0;

      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      for (let y = CELL / 2; y < height; y += CELL) {
        for (let x = CELL / 2; x < width; x += CELL) {
          const angle = angleAt(x, y);
          const hx = (Math.cos(angle) * DASH) / 2;
          const hy = (Math.sin(angle) * DASH) / 2;
          if (near > 0.02) {
            lit.push(x - hx, y - hy, x + hx, y + hy, near);
          } else {
            ctx.moveTo(x - hx, y - hy);
            ctx.lineTo(x + hx, y + hy);
          }
        }
      }
      ctx.stroke();

      for (let i = 0; i < lit.length; i += 5) {
        ctx.globalAlpha = 0.34 + lit[i + 4] * 0.66;
        ctx.strokeStyle = lit[i + 4] > 0.18 ? accent : ink;
        ctx.beginPath();
        ctx.moveTo(lit[i], lit[i + 1]);
        ctx.lineTo(lit[i + 2], lit[i + 3]);
        ctx.stroke();
      }

      // Packets: a square head, like the tiles on the stack figure's bus, and a fading trail.
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1.5;
      for (const pk of packets) {
        const t = pk.trail;
        const segments = t.length / 2 - 1;
        for (let i = 0; i < segments; i++) {
          ctx.globalAlpha = packetAlpha * 0.7 * (1 - i / segments);
          ctx.beginPath();
          ctx.moveTo(t[i * 2], t[i * 2 + 1]);
          ctx.lineTo(t[i * 2 + 2], t[i * 2 + 3]);
          ctx.stroke();
        }
        ctx.globalAlpha = packetAlpha;
        ctx.fillRect(pk.x - 2.5, pk.y - 2.5, 5, 5);
      }
      ctx.globalAlpha = 1;
    };

    const running = () => onScreen && !document.hidden && !reduce;
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? now - last : 16;
      if (dt >= minFrame) {
        last = now;
        // A long gap (tab was hidden, a slow frame) must not fling the packets forward.
        step(Math.min(dt, 50));
        draw();
      }
      if (running()) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && running()) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = r.width;
      height = r.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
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
    };
    const onLeave = () => {
      p.tk = 0;
    };
    const onTheme = () => {
      readColours();
      draw();
    };

    let ro: ResizeObserver | undefined;
    let mo: MutationObserver | undefined;
    let io: IntersectionObserver | undefined;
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
      if (reduce) return;
      io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        kick();
      });
      io.observe(canvas);
      document.addEventListener("visibilitychange", kick);
      if (mouse) {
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
      io?.disconnect();
      scheme.removeEventListener("change", onTheme);
      document.removeEventListener("visibilitychange", kick);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none opacity-0 transition-opacity duration-[700ms] ${className}`} />;
}
