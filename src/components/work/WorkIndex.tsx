"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, ViewTransition, startTransition, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { FocusId, GlyphId, ProjectStatus } from "@/content/types";
import { getLayer, stackProjects, type LayerId } from "@/content/stack";
import { ProjectGlyph } from "@/components/ui/ProjectGlyph";

export type WorkItem = {
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  role: string;
  glyph: GlyphId;
  focus: FocusId[];
  /** Layers of the home page stack this project works at. */
  layers: LayerId[];
  problem: string;
  impact: string;
};

type Props = { items: WorkItem[]; filters: { id: FocusId; label: string }[] };

/**
 * The case study list, filtered by area with the buttons and by stack layer
 * with `?layer=` (which is how the home page's stack figure links here).
 * Reading the query string needs a Suspense boundary; its fallback is the
 * full list, which is also what is prerendered.
 */
export function WorkIndex(props: Props) {
  return (
    <Suspense fallback={<List {...props} layerId={null} />}>
      <FromQuery {...props} />
    </Suspense>
  );
}

function FromQuery(props: Props) {
  return <List {...props} layerId={useSearchParams().get("layer")} />;
}

function List({ items, filters, layerId }: Props & { layerId: string | null }) {
  const [focus, setFocus] = useState<FocusId | "all">("all");
  const layer = getLayer(layerId);
  const shown = items.filter((i) => (focus === "all" || i.focus.includes(focus)) && (!layer || i.layers.includes(layer.id)));
  // Smaller projects at this layer live further down the page, not in this list.
  const elsewhere = layer ? stackProjects.filter((p) => p.href.startsWith("/work#") && p.layers.includes(layer.id)) : [];

  return (
    <div>
      <div role="group" aria-label="Filter by area" className="flex flex-wrap gap-2">
        {[{ id: "all" as const, label: "All" }, ...filters].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={focus === f.id}
            onClick={() => startTransition(() => setFocus(f.id))}
            className={`min-h-10 rounded-md border px-3.5 text-body-sm transition-colors duration-150 ${
              focus === f.id ? "border-ink bg-ink font-semibold text-bg" : "border-rule-strong text-ink-2 hover:border-ink hover:text-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {layer && (
        <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-l-2 border-accent-ink bg-accent-wash py-2 pl-4 pr-3 text-body-sm text-ink">
          <span>
            Showing work at <strong className="font-semibold">{layer.label}</strong>
          </span>
          {elsewhere.map((p) => (
            <Link key={p.href} href={p.href} className="link-accent">
              Also: {p.name}
            </Link>
          ))}
          <Link href="/work" scroll={false} className="link-accent">
            Clear
          </Link>
        </p>
      )}
      <p className="sr-only" role="status">
        {shown.length} projects shown
      </p>

      <ul className="mt-8 border-t border-rule">
        {shown.map((p) => (
          <ViewTransition key={p.slug}>
            <li className="border-b border-rule">
              <Link href={`/work/${p.slug}`} className="group grid gap-6 py-8 md:grid-cols-12 md:items-center">
                <ViewTransition name={`glyph-${p.slug}`} share="morph" default="none">
                  <div className="reg-marks hidden rounded-sm border border-rule bg-surface p-4 transition-colors duration-[260ms] group-hover:border-rule-strong md:col-span-3 md:block">
                    <ProjectGlyph id={p.glyph} className="h-auto w-full" />
                  </div>
                </ViewTransition>
                <div className="md:col-span-6">
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-label text-ink-3">
                    <span className="text-ink-2">{p.status}</span>
                    <span>{p.category}</span>
                  </p>
                  <h2 className="mt-2 font-display text-h3 text-ink">
                    <span className="link-underline">{p.title}</span>
                  </h2>
                  <p className="mt-2 max-w-[60ch] text-body-sm text-ink-2">{p.problem}</p>
                </div>
                <div className="md:col-span-3">
                  <p className="text-body-sm text-ink">{p.impact}</p>
                  <p className="mt-2 text-body-sm text-ink-2">{p.role}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-body-sm font-semibold text-accent-ink" aria-hidden>
                    Case study <ArrowRight className="size-4 transition-transform duration-[260ms] ease-out group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          </ViewTransition>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-8 text-body text-ink-2">No case study matches both filters. Clear one of them to see more.</p>}
    </div>
  );
}
