"use client";

import { useEffect, useId, useRef, useState } from "react";

const GAP = 8;
const EDGE = 12;

/**
 * Glyph and label in a bordered tag that opens a popover. The popover uses
 * the native Popover API, so it sits in the top layer (never clipped by a
 * card), closes on Escape or an outside tap, and needs no focus management.
 * Mouse users also get it on hover.
 */
export function EvidenceChip({
  label,
  definition,
  context,
  note,
  className = "",
  children,
}: {
  label: string;
  definition: string;
  context?: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const byHover = useRef(false);
  const [open, setOpen] = useState(false);

  const place = () => {
    const b = button.current?.getBoundingClientRect();
    const p = popover.current;
    if (!b || !p) return;
    const w = p.offsetWidth;
    const h = p.offsetHeight;
    const left = Math.min(Math.max(EDGE, b.left), window.innerWidth - w - EDGE);
    const below = b.bottom + GAP;
    const top = below + h > window.innerHeight - EDGE && b.top - h - GAP > EDGE ? b.top - h - GAP : below;
    p.style.left = `${Math.round(left)}px`;
    p.style.top = `${Math.round(top)}px`;
  };

  const isOpen = () => Boolean(popover.current?.matches(":popover-open"));
  const show = () => {
    if (!popover.current || isOpen()) return;
    popover.current.showPopover();
  };
  const hide = () => {
    if (isOpen()) popover.current?.hidePopover();
  };
  const later = (fn: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };

  // The popover is fixed-position, so it follows its chip while the page
  // scrolls and closes once the chip has left the screen.
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const follow = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const b = button.current?.getBoundingClientRect();
        if (!b || b.bottom < 0 || b.top > window.innerHeight) popover.current?.hidePopover();
        else place();
      });
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <button
        ref={button}
        type="button"
        popoverTarget={id}
        aria-expanded={open}
        aria-describedby={id}
        onClick={(e) => {
          // Opened by hover, then clicked: keep it open (pin) instead of toggling it shut.
          if (byHover.current && isOpen()) {
            e.preventDefault();
            byHover.current = false;
          }
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          later(() => {
            if (isOpen()) return;
            byHover.current = true;
            show();
          }, 140);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          later(() => byHover.current && hide(), 200);
        }}
        className={`relative z-10 inline-flex h-7 cursor-help items-center gap-2 rounded-xs border border-rule bg-surface pl-2 pr-2.5 font-mono text-label text-ink-2 transition-colors duration-150 hover:border-rule-strong hover:text-ink aria-expanded:border-rule-strong aria-expanded:text-ink ${className}`}
      >
        {children}
        {label}
      </button>
      <div
        ref={popover}
        id={id}
        popover="auto"
        className="ev-popover"
        onToggle={(e) => {
          const next = e.newState === "open";
          if (next) place();
          else byHover.current = false;
          setOpen(next);
        }}
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          later(() => byHover.current && hide(), 200);
        }}
      >
        <p className="font-mono text-label text-ink-3">How this was measured</p>
        <p className="mt-2 flex items-center gap-2 text-body-sm font-semibold text-ink">
          {children}
          {label}
        </p>
        <p className="mt-1 text-body-sm text-ink-2">{definition}</p>
        {context && (
          <p className="mt-3 border-t border-rule pt-3 text-body-sm text-ink">
            <span className="block font-mono text-label text-ink-3">This figure</span>
            {context}
          </p>
        )}
        {note && (
          <p className="mt-3 border-t border-rule pt-3 text-body-sm text-ink">
            <span className="block font-mono text-label text-ink-3">Note</span>
            {note}
          </p>
        )}
      </div>
    </>
  );
}
