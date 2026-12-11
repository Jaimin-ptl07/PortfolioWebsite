/**
 * The stack on the home page: seven layers in data-flow order, and the
 * projects that work at each one. Moved here from the home page component
 * unchanged. Edit names, sub lines and the mapping here, not in components.
 */

export type LayerId = "docs" | "ingest" | "process" | "knowledge" | "inference" | "api" | "apps";

export type StackLayer = {
  id: LayerId;
  label: string;
  sub: string;
  /** Name as shown at this layer. A project can go by a more specific name at one layer. */
  projects: { href: string; name: string }[];
};

export const stackCaption = "the systems I build, in data-flow order";

export const stackLayers: StackLayer[] = [
  {
    id: "docs",
    label: "Documents",
    sub: "RFPs, DPRs, annual reports, rule books",
    projects: [
      { href: "/work/intelligent-document-processing", name: "IDP" },
      { href: "/work/parakh", name: "PARAKH" },
      { href: "/work/financial-document-intelligence", name: "FDI" },
      { href: "/work#tender-ai", name: "Tender AI" },
    ],
  },
  {
    id: "ingest",
    label: "Ingestion + OCR",
    sub: "Scanned and digital PDFs up to 2,500+ pages",
    projects: [
      { href: "/work/intelligent-document-processing", name: "IDP" },
      { href: "/work/parakh", name: "PARAKH" },
      { href: "/work/financial-document-intelligence", name: "FDI" },
    ],
  },
  {
    id: "process",
    label: "Processing",
    sub: "Reading order, normalisation, table rebuild",
    projects: [
      { href: "/work/intelligent-document-processing", name: "IDP" },
      { href: "/work/parakh", name: "PARAKH" },
      { href: "/work/financial-document-intelligence", name: "FDI" },
    ],
  },
  {
    id: "knowledge",
    label: "Knowledge",
    sub: "ETL, RBAC-governed stores, hybrid retrieval",
    projects: [
      { href: "/work/parakh", name: "PARAKH" },
      { href: "/work/financial-document-intelligence", name: "FDI" },
      { href: "/work#tender-ai", name: "Tender AI" },
    ],
  },
  {
    id: "inference",
    label: "LLM inference",
    sub: "vLLM on MI300X, schema-driven extraction",
    projects: [
      { href: "/work/gemma-4-inference", name: "Gemma 4 31B" },
      { href: "/work/intelligent-document-processing", name: "IDP" },
      { href: "/work/financial-document-intelligence", name: "FDI" },
    ],
  },
  {
    id: "api",
    label: "Backend APIs",
    sub: "FastAPI, queues, adapters, circuit breakers",
    projects: [
      { href: "/work/intelligent-document-processing", name: "IDP" },
      { href: "/work/parakh", name: "PARAKH" },
      { href: "/work/finqora", name: "Finqora" },
    ],
  },
  {
    id: "apps",
    label: "Applications",
    sub: "Appraisal, RFP workflows, investor app",
    projects: [
      { href: "/work/parakh", name: "PARAKH appraisal" },
      { href: "/work/intelligent-document-processing", name: "NHAI RFP workflow" },
      { href: "/work/finqora", name: "Finqora" },
    ],
  },
];

export type StackProject = { href: string; name: string; layers: LayerId[] };

/**
 * The same mapping read the other way: one entry per project with the layers
 * it touches. Derived, never edited by hand. A project takes the name it has
 * at the first layer it appears in.
 */
export const stackProjects: StackProject[] = (() => {
  const byHref = new Map<string, StackProject>();
  for (const layer of stackLayers) {
    for (const p of layer.projects) {
      const entry = byHref.get(p.href) ?? { href: p.href, name: p.name, layers: [] };
      entry.layers.push(layer.id);
      byHref.set(p.href, entry);
    }
  }
  return [...byHref.values()];
})();

export function layersForHref(href: string): LayerId[] {
  return stackProjects.find((p) => p.href === href)?.layers ?? [];
}

export function getLayer(id: string | null | undefined) {
  return stackLayers.find((l) => l.id === id);
}
