"use client";

import { useState } from "react";
import { EvidenceBadge, evidenceFill } from "@/components/ui/Evidence";
import type { EvidenceKind } from "@/content/types";
import { Segmented } from "@/components/ui/Segmented";

/**
 * 196 cells, one per target field. Cell order is arbitrary: it shows counts,
 * not which specific fields were found.
 */
export function RecallWaffle({ total, modes, kind = "poc" }: { total: number; modes: { label: string; found: number }[]; kind?: EvidenceKind }) {
  const [idx, setIdx] = useState(modes.length - 1);
  const found = modes[idx].found;
  const base = modes[0].found;
  const cols = 14;

  return (
    <div className="rounded-sm border border-rule bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <p className="text-h4 text-ink">Target fields whose source passage was retrieved</p>
        <Segmented label="Retrieval method" options={modes.map((m) => m.label)} value={idx} onChange={setIdx} />
      </div>
      <div className="grid gap-8 px-5 py-6 md:grid-cols-[19rem_1fr] md:items-center">
        <div
          className="grid w-full max-w-[19rem] gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`${found} of ${total} fields retrieved with ${modes[idx].label}`}
        >
          {Array.from({ length: total }, (_, i) => {
            const state = i < base ? "base" : i < found ? "gained" : "missed";
            return (
              <span
                key={i}
                className={`aspect-square rounded-xs transition-colors duration-200 ${state === "base" ? "bg-ink" : state === "gained" ? evidenceFill[kind] : "bg-sunk"}`}
                style={{ transitionDelay: state === "gained" ? `${(i - base) * 12}ms` : "0ms" }}
              />
            );
          })}
        </div>
        <div className="space-y-4">
          <div aria-live="polite">
            <p className="font-mono text-readout-xl text-ink">
              {found}
              <span className="text-lead text-ink-2">/{total}</span>
            </p>
            <p className="mt-3 font-mono text-body-sm text-ink-2">recall {((found / total) * 100).toFixed(1)}%</p>
          </div>
          <ul className="space-y-1.5 text-body-sm text-ink-2">
            <li className="flex items-center gap-2.5">
              <span className="size-3 rounded-xs bg-ink" />
              found by dense-only ({base})
            </li>
            <li className="flex items-center gap-2.5">
              <span className={`size-3 rounded-xs ${evidenceFill[kind]}`} />
              added by hybrid ({modes[modes.length - 1].found - base})
            </li>
            <li className="flex items-center gap-2.5">
              <span className="size-3 rounded-xs border border-rule-strong bg-sunk" />
              missed
            </li>
          </ul>
          <p className="text-caption text-ink-2">Cell order is illustrative. It shows counts, not which fields.</p>
          <EvidenceBadge kind={kind} />
        </div>
      </div>
    </div>
  );
}
