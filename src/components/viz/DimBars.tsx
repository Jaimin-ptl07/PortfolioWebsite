import type { EvidenceKind } from "@/content/types";
import { evidenceFill } from "@/components/ui/Evidence";

/**
 * Before and after as two bars on one zero-based scale, the way a length is
 * dimensioned on a drawing. The after bar takes the hue of the metric's
 * evidence class. Decorative: the values are always printed next to it.
 *
 * `max` sets the full scale when the values are parts of a known total
 * (for example 179 of 196). Otherwise the larger value is full scale.
 */
export function DimBars({
  before,
  after,
  max,
  kind,
  tradeoff,
  delay = 0,
  className = "",
}: {
  before?: number;
  after: number;
  max?: number;
  kind: EvidenceKind;
  tradeoff?: boolean;
  delay?: number;
  className?: string;
}) {
  const scale = max ?? Math.max(before ?? 0, after);
  const ratio = (n: number) => (scale > 0 ? Math.min(1, Math.max(0, n / scale)) : 0);
  return (
    <div data-reveal className={`grid gap-[7px] ${className}`} aria-hidden="true">
      {before !== undefined && (
        <div className="dim-track">
          <span className="dim-bar bg-ink-3/45" style={{ "--v": ratio(before), "--draw-delay": `${delay}ms` } as React.CSSProperties} />
        </div>
      )}
      <div className="dim-track">
        <span
          className={`dim-bar ${tradeoff ? "shadow-[inset_0_0_0_1.5px_var(--ink-2)]" : evidenceFill[kind]}`}
          style={{ "--v": ratio(after), "--draw-delay": `${delay + (before !== undefined ? 120 : 0)}ms` } as React.CSSProperties}
        />
      </div>
    </div>
  );
}
