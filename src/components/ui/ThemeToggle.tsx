"use client";

import { Contrast } from "lucide-react";
import { effectiveTheme, setTheme } from "@/lib/theme";

/** Switches between light and dark. The new theme opens from the button. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Switch between light and dark theme"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTheme(effectiveTheme() === "dark" ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={`group inline-flex size-9 items-center justify-center rounded-md border border-transparent text-ink-2 transition-colors hover:border-rule-strong hover:text-ink ${className}`}
    >
      <Contrast aria-hidden className="size-[1.125rem] transition-transform duration-[480ms] ease-out group-hover:rotate-180" />
    </button>
  );
}
