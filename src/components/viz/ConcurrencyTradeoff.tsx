"use client";

import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/Evidence";
import { Segmented } from "@/components/ui/Segmented";

type State = { seqs: number; throughput: number; ttft: number; itl: number; kv: number };

/** Experiment 2: max_num_seqs 25 → 64 at 100 offered requests. */
export function ConcurrencyTradeoff({ states }: { states: [State, State] }) {
  const [idx, setIdx] = useState(1);
  const s = states[idx];
  const other = states[1 - idx];

  const panels = [
    { key: "throughput", label: "Output throughput", unit: "tok/s", value: s.throughput, max: Math.max(states[0].throughput, states[1].throughput), better: "higher" as const },
    { key: "ttft", label: "TTFT P95", unit: "s", value: s.ttft, max: Math.max(states[0].ttft, states[1].ttft), better: "lower" as const },
    { key: "itl", label: "ITL P95", unit: "ms", value: s.itl, max: Math.max(states[0].itl, states[1].itl), better: "lower" as const },
  ];
  const cmp = (key: "throughput" | "ttft" | "itl", better: "higher" | "lower") => {
    const v = s[key];
    const o = other[key];
    if (v === o) return null;
    return (better === "higher" ? v > o : v < o) ? "better" : "worse";
  };

  return (
    <div className="rounded-sm border border-rule bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <div>
          <p className="text-h4 text-ink">Concurrency trade-off at 100 offered requests</p>
          <p className="text-body-sm text-ink-2">Switch the setting to see what moves. Values are from two benchmark runs.</p>
        </div>
        <Segmented label="max_num_seqs" options={states.map((st) => `max_num_seqs = ${st.seqs}`)} value={idx} onChange={setIdx} mono />
      </div>

      <div className="grid gap-px bg-rule sm:grid-cols-3" aria-live="polite">
        {panels.map((p) => {
          const verdict = cmp(p.key as "throughput" | "ttft" | "itl", p.better);
          return (
            <div key={p.key} className="bg-surface px-5 py-5">
              <p className="text-body-sm text-ink-2">{p.label}</p>
              <p className="mt-1 font-mono text-readout-lg text-ink">
                {p.value}
                <span className="ml-1 text-body-sm text-ink-2">{p.unit}</span>
              </p>
              <div className="dim-track mt-4" aria-hidden="true">
                <span className="dim-bar bg-ev-benchmark" style={{ "--v": p.value / p.max, transitionDuration: "480ms" } as React.CSSProperties} />
              </div>
              <p className={`mt-3 min-h-[2.1em] font-mono text-label ${verdict === "better" ? "text-ink" : "text-ink-2"}`}>
                {verdict ? `${verdict} than at ${other.seqs} (${p.better} is better)` : ""}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-rule px-5 py-5">
        <div className="flex items-baseline justify-between">
          <p className="text-body-sm text-ink-2">Peak KV-cache use</p>
          <p className="font-mono text-body-sm text-ink">{s.kv}%</p>
        </div>
        <div className="mt-2 grid gap-[3px]" role="img" aria-label={`Peak KV-cache use ${s.kv} percent`} style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}>
          {Array.from({ length: 20 }, (_, i) => {
            const filled = (i + 1) * 5 <= Math.round(s.kv / 5) * 5;
            return (
              <span
                key={i}
                className={`h-4 rounded-xs transition-colors duration-[260ms] ${filled ? (i >= 17 ? "bg-ink" : "bg-ev-benchmark") : "bg-sunk"}`}
                style={{ transitionDelay: `${i * 15}ms` }}
              />
            );
          })}
        </div>
        <p className="mt-3 max-w-[66ch] text-body-sm text-ink-2">
          Higher concurrency cut queueing and raised throughput, but each decode step is now shared by more sequences, and the KV cache is close to full.
        </p>
        <div className="mt-4">
          <EvidenceBadge kind="benchmark" />
        </div>
      </div>
    </div>
  );
}
