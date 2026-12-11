import type { Metric } from "@/content/types";
import { describeChange, formatNumber, metricValue } from "@/lib/format";
import { EvidenceBadge, evidenceFill } from "@/components/ui/Evidence";

/**
 * Before → after dumbbells, one scale per row (rows have different units).
 * Every track starts at zero so dot positions are honest proportions. The
 * after dot takes the hue of the row's evidence class; a trade-off is hollow.
 * The dot travels from before to after once, when the chart scrolls into view.
 */
export function MetricComparison({ metrics, title, note }: { metrics: Metric[]; title?: string; note?: string }) {
  const rows = metrics.filter((m) => m.before !== undefined && m.after !== undefined);

  return (
    <div data-reveal className="rounded-sm border border-rule bg-surface">
      {title && (
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule px-5 py-3">
          <p className="text-h4 text-ink">{title}</p>
          <p className="flex items-center gap-4 font-mono text-label text-ink-2" aria-hidden="true">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border-[1.5px] border-ink-2" />
              Before
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-ink" />
              After
            </span>
          </p>
        </div>
      )}
      <ul className="divide-y divide-rule">
        {rows.map((m, i) => {
          const max = Math.max(m.before!, m.after!) * 1.08;
          const b = (m.before! / max) * 100;
          const a = (m.after! / max) * 100;
          const change = describeChange(m);
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          const delay = `${100 + i * 60}ms`;
          return (
            <li key={`${m.label}-${i}`} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_9.5rem] md:items-center md:gap-6">
              <div>
                <p className="text-body-sm font-semibold text-ink">{m.label}</p>
                <p className="mt-0.5 text-body-sm leading-snug text-ink-2">{m.context}</p>
              </div>
              <div>
                {/* The outer box clips the carrier sideways; the dots still fit inside it. */}
                <div className="overflow-x-clip" aria-hidden="true">
                <div className="relative mx-1.5 h-6">
                  <div className="absolute -inset-x-1.5 top-1/2 h-px bg-rule" />
                  <div
                    className={`draw-x absolute top-1/2 -mt-[1.5px] h-[3px] opacity-45 ${m.tradeoff ? "bg-ink-2" : evidenceFill[m.evidence]}`}
                    style={{ left: `${lo}%`, width: `${hi - lo}%`, transformOrigin: a >= b ? "left center" : "right center", "--draw-delay": delay } as React.CSSProperties}
                  />
                  <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink-2 bg-surface" style={{ left: `${b}%` }} />
                  {/* A full-width carrier, shifted by a share of its own width: the dot moves by transform alone. */}
                  <div className="slide-x absolute inset-0" style={{ "--from": `${b}%`, "--to": `${a}%`, "--draw-delay": delay } as React.CSSProperties}>
                    <span className={`absolute left-0 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${m.tradeoff ? "border-2 border-ink bg-surface" : evidenceFill[m.evidence]}`} />
                  </div>
                </div>
                </div>
                <p className="mt-1 font-mono text-caption text-ink">
                  <span className="text-ink-2">{metricValue(m, "before")}</span>
                  <span className="px-1.5 text-ink-3">→</span>
                  {metricValue(m, "after")}
                  <span className="ml-1 text-ink-2">{m.unit}</span>
                </p>
                <p className="sr-only">
                  {m.label}: from {formatNumber(m.before!, m.decimals ?? 0)} to {formatNumber(m.after!, m.decimals ?? 0)} {m.unit}.
                </p>
              </div>
              <div className="flex flex-row items-center justify-between gap-2 md:flex-col md:items-end">
                {change && (
                  <span className={`font-mono text-body-sm ${change.tradeoff || change.improved ? "text-ink" : "text-ink-2"}`}>
                    {change.text}
                    {change.tradeoff && <span className="ml-1.5 text-label text-ink-2">trade-off</span>}
                  </span>
                )}
                <EvidenceBadge kind={m.evidence} context={m.context} note={m.note} />
              </div>
              {m.note && <p className="text-body-sm text-ink-2 md:col-span-3">Note: {m.note}</p>}
            </li>
          );
        })}
      </ul>
      {note && <p className="border-t border-rule px-5 py-3 text-body-sm text-ink-2">{note}</p>}
    </div>
  );
}
