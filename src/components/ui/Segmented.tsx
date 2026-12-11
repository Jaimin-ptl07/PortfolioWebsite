"use client";

/**
 * A row of mutually exclusive toggle buttons. Each is an ordinary button with
 * `aria-pressed`, so it is reachable with Tab and works with Enter or Space.
 */
export function Segmented({ label, options, value, onChange, mono }: { label: string; options: string[]; value: number; onChange: (index: number) => void; mono?: boolean }) {
  return (
    <div role="group" aria-label={label} className={`inline-flex rounded-md border border-rule-strong p-0.5 ${mono ? "font-mono text-label" : "text-caption"}`}>
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === i}
          onClick={() => onChange(i)}
          className={`min-h-9 whitespace-nowrap rounded-sm px-2.5 transition-colors sm:px-3.5 duration-150 ${value === i ? "bg-ink font-semibold text-bg" : "text-ink-2 hover:text-ink"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
