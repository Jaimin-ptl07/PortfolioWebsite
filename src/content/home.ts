import type { EvidenceKind } from "./types";

/**
 * Figures shown on the home page. Moved here from the home page component
 * unchanged. Every value is quoted from a case study or note; change it
 * there first, then here.
 */

export type FeaturedMetric = {
  /** Animated value. Omit when `display` is used. */
  value?: number;
  /** A value that is not a single number, shown as written. */
  display?: string;
  decimals?: number;
  /** Text before the value, including a "before → " figure where there is one. */
  prefix?: string;
  unit: string;
  label: string;
  evidence: EvidenceKind;
};

/** Headline figure on each featured card, keyed by project slug. */
export const featuredMetrics: Record<string, FeaturedMetric> = {
  "intelligent-document-processing": { display: "≈2–3", unit: "projects", label: "internal projects reuse the platform", evidence: "observed" },
  parakh: { value: 7000, prefix: "≈", unit: "pages", label: "OCR load test cleared", evidence: "load-test" },
  "gemma-4-inference": { value: 4.9, decimals: 1, prefix: "39.4 → ", unit: "s", label: "P95 time to first token", evidence: "benchmark" },
  "financial-document-intelligence": { value: 91.3, decimals: 1, prefix: "70.4 → ", unit: "%", label: "field recall, dense-only → hybrid", evidence: "poc" },
};

export type Experiment = {
  title: string;
  setup: string;
  before: string;
  after: number;
  decimals?: number;
  unit: string;
  metric: string;
  evidence: EvidenceKind;
  href: string;
  caveat?: string;
};

export const experiments: Experiment[] = [
  { title: "vLLM per-step token budget", setup: "max_num_batched_tokens 8,192 → 20,480, 25 concurrent production prompts", before: "39.4", after: 4.9, decimals: 1, unit: "s", metric: "P95 TTFT", evidence: "benchmark", href: "/notes/max-num-batched-tokens-prefill", caveat: "Baseline may include other traffic" },
  { title: "Concurrent sequences vs. latency", setup: "max_num_seqs 25 → 64, 100 offered requests", before: "120", after: 44, unit: "s", metric: "P95 TTFT, at the cost of ITL 125 → 318 ms", evidence: "benchmark", href: "/notes/max-num-seqs-tradeoff" },
  { title: "Queues outside the model server", setup: "App concurrency 10 → 32, gateway cap 20 → 64", before: "221", after: 890, unit: "tok/s", metric: "application-level throughput", evidence: "observed", href: "/notes/bottleneck-outside-the-model" },
  { title: "Hybrid vs. dense-only retrieval", setup: "Dense + BM25 + RRF on 196 target fields", before: "138", after: 179, unit: "of 196", metric: "fields retrieved", evidence: "poc", href: "/notes/dense-only-missed-58-fields" },
  { title: "Re-chunking before embedding", setup: "≈1,985 → 767 chunks, recall unchanged", before: "≈1,080", after: 210, unit: "s", metric: "embedding preparation", evidence: "poc", href: "/work/financial-document-intelligence#results" },
  { title: "Flood extent prediction", setup: "Per-pixel LinearFit vs 10-category baseline, 45 evaluations", before: "0.723", after: 0.794, decimals: 3, unit: "", metric: "mean F1 (initial)", evidence: "research", href: "/work/sac-isro-flood-inundation#results", caveat: "Not threshold-matched, years not fully held out" },
];

/** Reads the number out of a figure written as text, such as "≈1,080". */
export function numberIn(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const n = Number.parseFloat(text.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Full scale for a figure's bar, when its unit states one: "of 196" is out
 * of 196, a percentage is out of 100. Otherwise the larger value is full scale.
 */
export function scaleFor(unit: string): number | undefined {
  if (unit === "%") return 100;
  const of = /^of ([\d,]+)$/.exec(unit);
  return of ? numberIn(of[1]) : undefined;
}
