import { evidenceMeta } from "@/content/evidence";
import type { EvidenceKind } from "@/content/types";
import { EvidenceChip } from "./EvidenceChip";

/*
 * Evidence is encoded twice. Shape is the primary encoding and works in
 * greyscale; hue is added on top. Design target and workload scope are not
 * measurements, so they stay neutral.
 */
export const evidenceText: Record<EvidenceKind, string> = {
  production: "text-ev-production",
  benchmark: "text-ev-benchmark",
  "load-test": "text-ev-load-test",
  observed: "text-ev-observed",
  research: "text-ev-research",
  poc: "text-ev-poc",
  target: "text-ev-neutral",
  scope: "text-ev-neutral",
};

/** Fill class for chart marks that carry a metric's evidence class. */
export const evidenceFill: Record<EvidenceKind, string> = {
  production: "bg-ev-production",
  benchmark: "bg-ev-benchmark",
  "load-test": "bg-ev-load-test",
  observed: "bg-ev-observed",
  research: "bg-ev-research",
  poc: "bg-ev-poc",
  target: "bg-ev-neutral",
  scope: "bg-ev-neutral",
};

/** Shape-encoded evidence glyph, coloured by class. */
export function EvidenceGlyph({ kind, size = 12, className = "" }: { kind: EvidenceKind; size?: number; className?: string }) {
  const g = evidenceMeta[kind].glyph;
  const stroke = { stroke: "currentColor", strokeWidth: 1.8, fill: "none" } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true" className={`shrink-0 ${evidenceText[kind]} ${className}`}>
      {g === "disc" && <circle cx={6} cy={6} r={5} fill="currentColor" />}
      {g === "ring" && <circle cx={6} cy={6} r={4.3} {...stroke} />}
      {g === "half" && (
        <>
          <circle cx={6} cy={6} r={4.3} {...stroke} />
          <path d="M6 1.7A4.3 4.3 0 0 0 6 10.3Z" fill="currentColor" />
        </>
      )}
      {g === "square" && <rect x={1.5} y={1.5} width={9} height={9} {...stroke} />}
      {g === "diamond" && <path d="M6 1L11 6L6 11L1 6Z" {...stroke} />}
      {g === "triangle" && <path d="M6 1.5L11 10.5H1Z" {...stroke} />}
      {g === "dashed" && <circle cx={6} cy={6} r={4.3} {...stroke} strokeWidth={1.6} strokeDasharray="2 2" />}
      {g === "bar" && <rect x={1} y={4.2} width={10} height={3.6} fill="currentColor" />}
    </svg>
  );
}

/**
 * The evidence label for one figure. It is a button: hover, focus-and-press
 * or tap opens an explanation of how the figure was measured. Pass the
 * metric's own `context` and `note` when it has them.
 */
export function EvidenceBadge({ kind, className = "", context, note }: { kind: EvidenceKind; className?: string; context?: string; note?: string }) {
  const meta = evidenceMeta[kind];
  return (
    <EvidenceChip label={meta.label} definition={meta.definition} context={context} note={note} className={className}>
      <EvidenceGlyph kind={kind} />
    </EvidenceChip>
  );
}

/** Legend explaining every evidence class, written out in full. */
export function EvidenceLegend({ kinds }: { kinds?: EvidenceKind[] }) {
  const list = kinds ?? (Object.keys(evidenceMeta) as EvidenceKind[]);
  return (
    <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      {list.map((k) => (
        <div key={k} className="flex gap-3">
          <dt className="mt-[0.4rem]">
            <EvidenceGlyph kind={k} />
            <span className="sr-only">{evidenceMeta[k].label}</span>
          </dt>
          <dd className="text-body-sm text-ink-2">
            <span className="font-semibold text-ink">{evidenceMeta[k].label}.</span> {evidenceMeta[k].definition}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The evidence key as a row of chips, each opening its definition. */
export function EvidenceKey({ kinds, className = "" }: { kinds?: EvidenceKind[]; className?: string }) {
  const list = kinds ?? (Object.keys(evidenceMeta) as EvidenceKind[]);
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Evidence labels used on this site">
      {list.map((k) => (
        <li key={k}>
          <EvidenceBadge kind={k} />
        </li>
      ))}
    </ul>
  );
}
