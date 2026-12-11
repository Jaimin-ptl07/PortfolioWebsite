"use client";

import Link from "next/link";
import { getLayer } from "@/content/stack";
import { setPinnedLayer, usePinnedLayer } from "@/lib/layer-pin";

/** Says which layer is filtering the featured work, and offers the way out. */
export function PinNotice() {
  const layer = getLayer(usePinnedLayer());
  if (!layer) return null;
  return (
    <p className="fade-up mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-l-2 border-accent-ink bg-accent-wash py-2 pl-4 pr-3 text-body-sm text-ink">
      <span>
        Showing work at <strong className="font-semibold">{layer.label}</strong>
      </span>
      <Link href={`/work?layer=${layer.id}`} className="link-accent">
        Open in Work
      </Link>
      <button type="button" onClick={() => setPinnedLayer(null)} className="link-accent cursor-pointer">
        Clear
      </button>
    </p>
  );
}
