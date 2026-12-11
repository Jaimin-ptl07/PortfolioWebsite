"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { getLayer, stackLayers, stackProjects, type LayerId } from "@/content/stack";
import { setPinnedLayer, usePinnedLayer } from "@/lib/layer-pin";

const stroke = { stroke: "currentColor", strokeWidth: 1.4, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/**
 * The form data takes at each layer: a page, a scan, blocks, a graph,
 * tokens, a JSON payload, a window. Each station wears its form as an icon,
 * and the packets on the bus change into it as they pass.
 */
function StationForm({ index, className = "" }: { index: number; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      {index === 0 && (
        <>
          <path d="M4 1.8h5.2L12.5 5v9.2H4z" {...stroke} />
          <path d="M9.2 1.8V5h3.3" {...stroke} />
        </>
      )}
      {index === 1 && (
        <>
          <path d="M2 4.5V2h2.5M11.5 2H14v2.5M14 11.5V14h-2.5M4.5 14H2v-2.5" {...stroke} />
          <path d="M4.5 6h7M4.5 8h7M4.5 10h4.5" {...stroke} />
        </>
      )}
      {index === 2 && (
        <>
          <rect x={2} y={2} width={5} height={5} {...stroke} />
          <rect x={9} y={2} width={5} height={5} {...stroke} />
          <rect x={2} y={9.5} width={12} height={4.5} {...stroke} />
        </>
      )}
      {index === 3 && (
        <>
          <path d="M8 8L3.4 3.4M8 8l5-3.2M8 8l1.6 5" {...stroke} />
          <circle cx={8} cy={8} r={2.2} fill="currentColor" />
          <circle cx={3.2} cy={3.2} r={1.5} fill="currentColor" />
          <circle cx={13.2} cy={4.8} r={1.5} fill="currentColor" />
          <circle cx={9.6} cy={13.2} r={1.5} fill="currentColor" />
        </>
      )}
      {index === 4 && (
        <>
          <rect x={1.5} y={6} width={3} height={4} fill="currentColor" />
          <rect x={5.5} y={6} width={3} height={4} fill="currentColor" />
          <rect x={9.5} y={6} width={3} height={4} fill="currentColor" />
          <path d="M14.3 5v6" {...stroke} />
        </>
      )}
      {index === 5 && (
        <>
          <path d="M6 2.5c-1.6 0-2 .7-2 2v1.6c0 1-.5 1.6-1.5 1.9 1 .3 1.5.9 1.5 1.9v1.6c0 1.3.4 2 2 2" {...stroke} />
          <path d="M10 2.5c1.6 0 2 .7 2 2v1.6c0 1 .5 1.6 1.5 1.9-1 .3-1.5.9-1.5 1.9v1.6c0 1.3-.4 2-2 2" {...stroke} />
        </>
      )}
      {index === 6 && (
        <>
          <rect x={2} y={3} width={12} height={10} rx={1} {...stroke} />
          <path d="M2 6h12M4.5 9h4M4.5 11h2.5" {...stroke} />
        </>
      )}
    </svg>
  );
}

/** One packet: a yellow tile that crosses the bus, showing each station's form in turn. */
function Packet({ delay }: { delay: number }) {
  return (
    <span className="packet" style={{ "--packet-delay": `${delay}s` } as React.CSSProperties}>
      <span className="packet-head">
        {stackLayers.map((l, i) => (
          <span key={l.id} className="packet-form" style={{ "--form-index": i } as React.CSSProperties}>
            <StationForm index={i} className="size-full" />
          </span>
        ))}
      </span>
    </span>
  );
}

const packets = [0, -3, -6];

export function StackFigure() {
  const figure = useRef<HTMLDivElement>(null);
  const pinned = usePinnedLayer();
  const [preview, setPreview] = useState<LayerId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const uid = useId();

  const active = preview ?? pinned;
  const activeLayer = getLayer(active);
  const activeIndex = activeLayer ? stackLayers.indexOf(activeLayer) : -1;

  // The pin belongs to this figure; leaving the page releases it.
  useEffect(() => () => setPinnedLayer(null), []);

  // Packets only move while the figure is on screen and the tab is visible.
  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    let onScreen = true;
    const sync = () => {
      el.dataset.flow = onScreen && !document.hidden ? "running" : "paused";
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const pin = (id: LayerId | null) => {
    const next = id && pinned === id ? null : id;
    setPinnedLayer(next);
    const layer = getLayer(next);
    setAnnouncement(
      layer
        ? `${layer.label} selected. ${layer.projects.length} projects: ${layer.projects.map((p) => p.name).join(", ")}. Featured work below is filtered to this layer.`
        : "Layer selection cleared.",
    );
  };

  const onStationKey = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = stackLayers.length - 1;
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = index === 0 ? last : index - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = last;
    else if (e.key === "Escape" && pinned) {
      pin(null);
      return;
    }
    if (to < 0) return;
    e.preventDefault();
    e.currentTarget.closest("[data-stations]")?.querySelectorAll<HTMLButtonElement>("[data-station]")[to]?.focus();
  };

  return (
    <div
      ref={figure}
      data-flow="paused"
      onPointerLeave={() => setPreview(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPreview(null);
      }}
    >
      <p className="sr-only" role="status">
        {announcement}
      </p>

      {/* ---------- Wide screens: stations across, coverage below ---------- */}
      <table className="hidden w-full table-fixed border-separate border-spacing-0 lg:table" data-stations>
        <caption className="sr-only">Which projects work at each layer of the stack. Select a layer to filter the featured work below.</caption>
        <colgroup>
          <col className="w-[9.5rem] xl:w-[11.5rem]" />
          {stackLayers.map((l) => (
            <col key={l.id} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <td className="p-0" />
            {stackLayers.map((l, i) => {
              const on = active === l.id;
              return (
                <th key={l.id} scope="col" className="p-0 align-top font-normal">
                  <button
                    type="button"
                    data-station
                    aria-pressed={pinned === l.id}
                    onClick={() => pin(l.id)}
                    onKeyDown={(e) => onStationKey(e, i)}
                    onFocus={() => setPreview(l.id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(l.id)}
                    className={`relative flex h-full min-h-[5.75rem] w-full flex-col items-start gap-1.5 rounded-t-sm border-t-2 px-3 pb-3 pt-2.5 text-left transition-colors duration-150 xl:min-h-[9.25rem] ${
                      on ? "border-accent-ink bg-accent-wash" : "border-rule-strong hover:bg-accent-wash"
                    }`}
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className="font-mono text-label text-ink-3">{i + 1}</span>
                      <StationForm index={i} className={`size-4 transition-colors duration-150 ${on ? "text-ink" : "text-ink-3"}`} />
                    </span>
                    <span className="text-body-sm font-semibold leading-snug text-ink">{l.label}</span>
                    <span className="hidden text-caption text-ink-2 xl:block">{l.sub}</span>
                    {pinned === l.id && <span className="absolute -top-0.5 right-0 h-0.5 w-full bg-accent-ink" aria-hidden />}
                  </button>
                </th>
              );
            })}
          </tr>
          <tr aria-hidden="true">
            <td className="p-0" />
            <td colSpan={stackLayers.length} className="p-0">
              <div className="bus">
                {stackLayers.map((l, i) => (
                  <span
                    key={l.id}
                    className={`bus-node ${active === l.id ? "bg-accent-ink border-accent-ink" : "bg-bg border-rule-strong"}`}
                    style={{ left: `${((i + 0.5) / stackLayers.length) * 100}%` }}
                  />
                ))}
                {packets.map((d) => (
                  <Packet key={d} delay={d} />
                ))}
              </div>
            </td>
          </tr>
        </thead>
        <tbody data-reveal>
          {stackProjects.map((p, row) => {
            const off = Boolean(active) && !p.layers.includes(active as LayerId);
            return (
              <tr key={p.href} className="group/row">
                <th scope="row" className="py-0 pl-0 pr-3 text-left font-normal">
                  <Link href={p.href} className={`inline-flex min-h-8 items-center text-body-sm transition-colors duration-150 ${off ? "text-ink-3" : "text-ink"}`}>
                    <span className="link-underline">{p.name}</span>
                  </Link>
                </th>
                {stackLayers.map((l, i) => {
                  const has = p.layers.includes(l.id);
                  const startsRun = has && (i === 0 || !p.layers.includes(stackLayers[i - 1].id));
                  const endsRun = has && (i === stackLayers.length - 1 || !p.layers.includes(stackLayers[i + 1].id));
                  const on = active === l.id;
                  return (
                    <td key={l.id} className={`relative h-8 p-0 transition-colors duration-150 ${on ? "bg-accent-wash" : ""}`}>
                      {has && (
                        // The outer span is drawn cell by cell when the table scrolls into view; the inner one carries the colour.
                        <span aria-hidden className={`sweep-x absolute top-1/2 -mt-1 h-2 ${startsRun ? "left-2" : "left-0"} ${endsRun ? "right-2" : "right-0"}`} style={{ "--draw-delay": `${i * 130 + row * 70}ms` } as React.CSSProperties}>
                          <span
                            className={`block size-full transition-[opacity,background-color] duration-150 ${startsRun ? "rounded-l-xs" : ""} ${endsRun ? "rounded-r-xs" : ""} ${
                              on ? "bg-accent shadow-[inset_0_0_0_1px_var(--accent-ink)]" : `bg-ink-3 group-hover/row:bg-ink ${off ? "opacity-30" : ""}`
                            }`}
                          />
                        </span>
                      )}
                      <span className="sr-only">{has ? "Yes" : "No"}</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Readout for the layer under the pointer, in focus, or pinned. Fixed height: nothing below it moves. */}
      <div className="mt-5 hidden min-h-[6.5rem] grid-cols-12 items-start gap-x-6 border-t border-rule pt-4 lg:grid">
        {activeLayer ? (
          <>
            <div className="col-span-5">
              <p className="font-mono text-label text-ink-3">
                Layer {activeIndex + 1} of {stackLayers.length}
                {pinned === activeLayer.id && ", selected"}
              </p>
              <p className="mt-1 text-h4 text-ink">{activeLayer.label}</p>
              <p className="text-body-sm text-ink-2">{activeLayer.sub}</p>
            </div>
            <div className="col-span-4">
              <p className="font-mono text-label text-ink-3">Work at this layer</p>
              <ul className="mt-1 flex flex-wrap gap-x-5">
                {activeLayer.projects.map((p) => (
                  <li key={p.href + p.name}>
                    <Link href={p.href} className="link-accent inline-flex min-h-8 items-center text-body-sm">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-3 flex flex-wrap items-center justify-end gap-3 pt-3">
              {pinned === activeLayer.id ? (
                <>
                  <Link href={`/work?layer=${activeLayer.id}`} className="btn btn-sm">
                    Open in Work
                  </Link>
                  <button type="button" onClick={() => pin(null)} className="btn btn-sm">
                    Clear
                  </button>
                </>
              ) : (
                <p className="text-right text-caption text-ink-3">Click to keep it selected</p>
              )}
            </div>
          </>
        ) : (
          <p className="col-span-12 max-w-[66ch] text-body-sm text-ink-2">
            Select a layer to see the projects that work there. A selected layer also filters the featured work below.
          </p>
        )}
      </div>

      {/* ---------- Narrow screens: stations down the page, each one opens ---------- */}
      <div className="stack-vertical relative lg:hidden" data-stations>
        <div className="bus-v" aria-hidden="true">
          {packets.map((d) => (
            <Packet key={d} delay={d} />
          ))}
        </div>
        <ol data-reveal className="border-t border-rule">
          {stackLayers.map((l, i) => {
            const open = pinned === l.id;
            return (
              <li key={l.id} className={`border-b border-rule pl-10 transition-colors duration-150 ${open ? "bg-accent-wash" : ""}`}>
                <button
                  type="button"
                  data-station
                  aria-expanded={open}
                  aria-controls={`${uid}-${l.id}`}
                  onClick={() => pin(l.id)}
                  onKeyDown={(e) => onStationKey(e, i)}
                  className="draw-fade flex min-h-14 w-full items-start gap-3 py-3 pr-3 text-left"
                  style={{ "--draw-delay": `${i * 70}ms` } as React.CSSProperties}
                >
                  <span className="mt-0.5 w-4 shrink-0 font-mono text-label text-ink-3">{i + 1}</span>
                  <span className="min-w-0 flex-1 md:grid md:grid-cols-[13rem_1fr] md:gap-4">
                    <span className="block text-body font-semibold text-ink">{l.label}</span>
                    <span className="block text-body-sm text-ink-2">{l.sub}</span>
                  </span>
                  <StationForm index={i} className="mt-1 size-4 shrink-0 text-ink-3" />
                  <Plus aria-hidden className={`mt-1 size-4 shrink-0 text-ink-2 transition-transform duration-[260ms] ease-out ${open ? "rotate-45" : ""}`} />
                </button>
                <div id={`${uid}-${l.id}`} hidden={!open} className="pb-4 pl-7 pr-3">
                  <p className="font-mono text-label text-ink-3">Work at this layer</p>
                  <ul className="mt-1 flex flex-wrap gap-x-5">
                    {l.projects.map((p) => (
                      <li key={p.href + p.name}>
                        <Link href={p.href} className="link-accent inline-flex min-h-11 items-center text-body-sm">
                          {p.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/work?layer=${l.id}`} className="btn btn-sm mt-2">
                    Open in Work
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
