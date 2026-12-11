"use client";

import { useState } from "react";
import { EvidenceBadge } from "@/components/ui/Evidence";
import { Segmented } from "@/components/ui/Segmented";

type Config = { label: string; app: number; gateway: number; throughput: number; queue: string };

/**
 * Application-level bottleneck: pipe width is proportional to each layer's
 * concurrency cap. The model server's configuration is deliberately not drawn
 * as a number: it was not part of this change, and mixing snapshots would be
 * misleading.
 */
export function BottleneckMap({ configs }: { configs: [Config, Config] }) {
  const [idx, setIdx] = useState(0);
  const c = configs[idx];
  const maxCap = 64;
  const binding = c.app <= c.gateway ? "app" : "gateway";
  const layers = [
    { id: "app", name: "PARAKH app", cap: c.app, capLabel: `concurrency ${c.app}` },
    { id: "gateway", name: "API gateway", cap: c.gateway, capLabel: `cap ${c.gateway}` },
  ];

  return (
    <div className="rounded-sm border border-rule bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <div>
          <p className="text-h4 text-ink">Where requests queued</p>
          <p className="text-body-sm text-ink-2">Pipe width is proportional to each layer&apos;s concurrency cap.</p>
        </div>
        <Segmented label="Configuration" options={configs.map((cfg) => cfg.label)} value={idx} onChange={setIdx} />
      </div>

      <div className="px-5 py-8">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-0">
          {layers.map((l) => (
            <div key={l.id} className="flex flex-1 flex-col sm:flex-row sm:items-center">
              <div className="sm:w-full">
                <p className="mb-2 flex items-baseline justify-between text-body-sm text-ink">
                  {l.name}
                  <span className="font-mono text-label text-ink-2">{l.capLabel}</span>
                </p>
                <div className="h-16" aria-hidden="true">
                  {/* Full height, scaled to the cap: only transform animates. */}
                  <div
                    className={`h-full w-full rounded-xs transition-[transform,background-color] duration-[480ms] ease-out ${binding === l.id ? "bg-ink" : "bg-ev-observed"}`}
                    style={{ transform: `scaleY(${Math.max(0.08, l.cap / maxCap)})` }}
                  />
                </div>
                <p className={`mt-2 h-5 font-mono text-label ${binding === l.id ? "text-ink" : "text-transparent"}`} aria-hidden={binding !== l.id}>
                  {binding === l.id ? "Binding limit" : "."}
                </p>
              </div>
              <span className="hidden px-3 text-ink-3 sm:block" aria-hidden>
                →
              </span>
            </div>
          ))}
          <div className="flex-1">
            <p className="mb-2 text-body-sm text-ink">vLLM model server</p>
            <div className="flex h-16 items-center justify-center rounded-xs border border-dashed border-rule-strong px-3 text-center text-caption text-ink-2">configured separately, not part of this change</div>
            <p className="mt-2 h-5" />
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-rule pt-5 sm:grid-cols-2" aria-live="polite">
          <div>
            <p className="text-body-sm text-ink-2">Application-level throughput</p>
            <p className="font-mono text-readout-md text-ink">
              {c.throughput} <span className="text-body-sm text-ink-2">tok/s</span>
            </p>
          </div>
          <div>
            <p className="text-body-sm text-ink-2">Queue wait in front of the model</p>
            <p className="font-mono text-readout-md text-ink">{c.queue}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <EvidenceBadge kind="observed" />
          <p className="text-body-sm text-ink-2">Application-level throughput includes queueing. It is not model-server output throughput.</p>
        </div>
      </div>
    </div>
  );
}
