"use client";

import { useRef, useState } from "react";
import { Copy } from "lucide-react";

/**
 * Copies the address and confirms it: the icon becomes a check that draws
 * itself, and the new label is announced to screen readers.
 */
export function CopyEmail({ email, className = "btn" }: { email: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setState("copied");
        } catch {
          setState("failed");
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState("idle"), 2200);
      }}
      className={className}
    >
      {state === "copied" ? (
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8.5l3.2 3.2L13 4.8" pathLength={1} className="check-draw" />
        </svg>
      ) : (
        <Copy aria-hidden className="size-4" />
      )}
      <span aria-live="polite">{state === "copied" ? "Email address copied" : state === "failed" ? "Copy failed. Select the address instead." : "Copy email address"}</span>
    </button>
  );
}
