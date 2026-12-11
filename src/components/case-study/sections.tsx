import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import type { Challenge, Decision, Metric, Project, ProjectStatus } from "@/content/types";
import { EvidenceBadge, EvidenceKey as EvidenceChips } from "@/components/ui/Evidence";
import { ProjectGlyph } from "@/components/ui/ProjectGlyph";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { ExternalLink } from "@/components/ui/Links";
import { CountUp } from "@/components/viz/CountUp";
import { DimBars } from "@/components/viz/DimBars";
import { metricValue } from "@/lib/format";
import { getNote, readingMinutes } from "@/content/notes";
import { getProject, projects } from "@/content/projects";
import { getArticle, type Article } from "@/content/articles";

/* ---------------------------------------------------------------- */

export function StatusMark({ status }: { status: ProjectStatus }) {
  const solid = status === "Production" || status === "Internal platform" || status === "Enterprise project" || status === "Client-delivered";
  return (
    <span className="inline-flex items-center gap-2 text-body-sm text-ink">
      <span className={`size-2 ${solid ? "bg-ink" : "border border-ink"}`} aria-hidden />
      {status}
    </span>
  );
}

export function CaseSection({ id, title, children, lead }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} data-section-label={title} aria-labelledby={`${id}-h`} className="border-t border-rule pb-16 pt-10 first:border-t-0 first:pt-0 md:pb-20">
      <div data-reveal>
        <h2 id={`${id}-h`} className="font-display text-h2 text-ink">
          <span className="rise-in-mask">
            <span className="rise-in">{title}</span>
          </span>
        </h2>
        {lead && (
          <p className="draw-fade mt-3 max-w-[58ch] text-lead text-ink-2" style={{ "--draw-delay": "140ms" } as React.CSSProperties}>
            {lead}
          </p>
        )}
      </div>
      <div data-reveal className="draw-fade mt-8">
        {children}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function ProjectHero({ project }: { project: Project }) {
  return (
    <header className="wrap pt-10 md:pt-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center font-mono text-label text-ink-3">
        <Link href="/work" className="inline-flex min-h-9 items-center text-ink-2 hover:text-ink">
          <span className="link-underline">Work</span>
        </Link>
        <span className="px-2" aria-hidden>
          /
        </span>
        <span className="text-ink-2" aria-current="page">
          {project.shortTitle}
        </span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="font-mono text-caption text-ink-2">{project.category}</p>
          <h1 className="mt-4 text-balance font-display text-h1 text-ink">
            {project.title}
          </h1>
          <p className="mt-6 max-w-[58ch] text-lead text-ink-2">{project.subtitle}</p>
        </div>
        <div className="group hidden lg:col-span-4 lg:block">
          <ViewTransition name={`glyph-${project.slug}`} share="morph" default="none">
            <div className="reg-marks rounded-sm border border-rule bg-surface p-6">
              <ProjectGlyph id={project.glyph} className="h-auto w-full" />
            </div>
          </ViewTransition>
        </div>
      </div>
      <ProjectMetadata project={project} />
    </header>
  );
}

export function ProjectMetadata({ project }: { project: Project }) {
  const rows: [string, React.ReactNode][] = [
    ["Role", project.role],
    ...(project.team ? ([["Team", project.team]] as [string, React.ReactNode][]) : []),
    ...(project.organisation ? ([["Organisation", project.organisation]] as [string, React.ReactNode][]) : []),
    ["Status", <StatusMark key="s" status={project.status} />],
    ...(project.timeline ? ([["Timeline", project.timeline]] as [string, React.ReactNode][]) : []),
    ["Stack", project.techSummary.join(", ")],
  ];
  return (
    <dl className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-rule-strong bg-rule sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
      {rows.map(([k, v]) => (
        <div key={k} className="bg-bg px-4 py-3.5">
          <dt className="font-mono text-label text-ink-3">{k}</dt>
          <dd className="mt-1 text-body-sm text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------------------------------------------------------- */

export function HeadlineMetrics({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="wrap mt-10">
      <ul className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => {
          const compared = m.before !== undefined && m.after !== undefined;
          return (
            <li key={m.label} className="flex flex-col bg-surface p-5">
              <p className="text-body-sm text-ink-2">{m.label}</p>
              <p className="mt-4 font-mono text-ink">
                {compared ? (
                  <>
                    <span className="text-lead text-ink-2">{metricValue(m, "before")}</span>
                    <span className="px-1.5 text-ink-3">→</span>
                    <CountUp value={m.after!} decimals={m.decimals ?? 0} className="text-readout-lg" />
                  </>
                ) : (
                  <span className="text-readout-lg">{metricValue(m, "value")}</span>
                )}
                <span className="ml-1.5 text-body-sm text-ink-2">{m.unit}</span>
              </p>
              {compared && <DimBars before={m.before} after={m.after!} max={m.unit === "%" ? 100 : undefined} kind={m.evidence} tradeoff={m.tradeoff} delay={i * 60} className="mt-3" />}
              <p className="mb-4 mt-3 text-body-sm leading-snug text-ink-2">{m.context}</p>
              <div className="mt-auto">
                <EvidenceBadge kind={m.evidence} context={m.context} note={m.note} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- */

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="prose-body text-prose text-ink">
      {paragraphs.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}
    </div>
  );
}

export function ProblemStatement({ problem }: { problem: Project["problem"] }) {
  return (
    <div className="space-y-10">
      <Prose paragraphs={problem.context} />
      <dl className="grid gap-6 border-l-2 border-accent-ink pl-6 md:grid-cols-2">
        <div>
          <dt className="font-mono text-label text-ink-3">Who experienced it</dt>
          <dd className="mt-1 text-body-sm text-ink">{problem.who}</dd>
        </div>
        <div>
          <dt className="font-mono text-label text-ink-3">Why it mattered</dt>
          <dd className="mt-1 text-body-sm text-ink">{problem.why}</dd>
        </div>
        {problem.previous && (
          <div className="md:col-span-2">
            <dt className="font-mono text-label text-ink-3">Previous approach</dt>
            <dd className="mt-1 text-body-sm text-ink">{problem.previous}</dd>
          </div>
        )}
      </dl>
      {(problem.functional || problem.nonFunctional) && (
        <div className="grid gap-8 md:grid-cols-2">
          {problem.functional && <ReqList title="Functional requirements" items={problem.functional} />}
          {problem.nonFunctional && <ReqList title="Non-functional requirements" items={problem.nonFunctional} />}
        </div>
      )}
      {problem.constraints && <ReqList title="Constraints" items={problem.constraints} />}
    </div>
  );
}

function ReqList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-h4 text-ink">{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((i) => (
          <li key={i} className="flex gap-3 text-body-sm text-ink-2">
            <span className="mt-[0.75rem] h-px w-3 shrink-0 bg-rule-strong" aria-hidden />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- */

export function ContributionSection({ c }: { c: Project["contribution"] }) {
  const cols: { title: string; items?: string[]; mine: boolean }[] = [
    { title: "I designed", items: c.designed, mine: true },
    { title: "I implemented", items: c.implemented, mine: true },
    { title: "I led", items: c.led, mine: true },
    { title: "The team delivered", items: c.team, mine: false },
    { title: "Depended on", items: c.dependencies, mine: false },
  ];
  return (
    <div className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:grid-cols-2">
      {cols
        .filter((col) => col.items?.length)
        .map((col) => (
          <div key={col.title} className={`p-5 ${col.mine ? "bg-surface" : "bg-bg"}`}>
            <h3 className={`flex items-center gap-2.5 text-body-sm font-semibold ${col.mine ? "text-ink" : "text-ink-2"}`}>
              <span className={`size-2 ${col.mine ? "bg-accent shadow-[0_0_0_1px_var(--accent-ink)]" : "border border-dashed border-ink-2"}`} aria-hidden />
              {col.title}
            </h3>
            <ul className="mt-3 space-y-2">
              {col.items!.map((i) => (
                <li key={i} className={`text-body-sm ${col.mine ? "text-ink" : "text-ink-2"}`}>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */

export function EngineeringDecision({ d, index, open }: { d: Decision; index: number; open?: boolean }) {
  return (
    <details className="group/d border-b border-rule" open={open}>
      <summary className="flex cursor-pointer items-start gap-5 py-5">
        <span className="mt-1 font-mono text-label text-ink-3">D{index}</span>
        <span className="flex-1">
          <span className="block font-display text-h3 text-ink">{d.title}</span>
          <span className="mt-1 block text-body-sm text-ink-2">{d.choice}</span>
        </span>
        <ChevronDown aria-hidden className="mt-2 size-4 shrink-0 text-ink-2 transition-transform group-open/d:rotate-180" />
      </summary>
      <div className="grid gap-8 pb-8 pl-0 md:grid-cols-2 md:pl-10">
        <div className="md:col-span-2">
          <p className="font-mono text-label text-ink-3">Context</p>
          <p className="mt-1 max-w-[66ch] text-body-sm text-ink">{d.context}</p>
        </div>
        <div>
          <p className="font-mono text-label text-ink-3">Why this approach</p>
          <ul className="mt-2 space-y-2">
            {d.rationale.map((r) => (
              <li key={r} className="flex gap-3 text-body-sm text-ink">
                <span className="mt-[0.55rem] size-1.5 shrink-0 bg-accent-ink" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-label text-ink-3">What it costs</p>
          <ul className="mt-2 space-y-2">
            {d.tradeoffs.map((r) => (
              <li key={r} className="flex gap-3 text-body-sm text-ink">
                <span className="mt-[0.55rem] size-1.5 shrink-0 border border-ink" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </div>
        {d.alternatives?.length ? (
          <div className="md:col-span-2">
            <p className="font-mono text-label text-ink-3">Alternatives weighed</p>
            <ul className="mt-2 space-y-2">
              {d.alternatives.map((a) => (
                <li key={a.option} className="text-body-sm text-ink">
                  <span className="font-semibold">{a.option}:</span> {a.note}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {d.revisit && (
          <div className="md:col-span-2 border-l-2 border-rule-strong pl-4">
            <p className="font-mono text-label text-ink-3">If I rebuilt it today</p>
            <p className="mt-1 text-body-sm text-ink">{d.revisit}</p>
          </div>
        )}
      </div>
    </details>
  );
}

/* ---------------------------------------------------------------- */

export function ChallengeBreakdown({ c, index, open }: { c: Challenge; index: number; open?: boolean }) {
  const steps = [
    { k: "What failed", v: c.problem },
    { k: "Why", v: c.cause },
    { k: "How it was diagnosed", v: c.diagnosis },
    { k: "What I did", v: c.solution },
    { k: "What changed", v: c.outcome },
  ].filter((s): s is { k: string; v: string } => Boolean(s.v));
  return (
    <details className="group/c rounded-sm border border-rule bg-surface" open={open}>
      <summary className="flex cursor-pointer items-center gap-4 px-5 py-4">
        <span className="font-mono text-label text-ink-3">C{index}</span>
        <span className="flex-1 font-semibold text-ink">{c.title}</span>
        <ChevronDown aria-hidden className="size-4 text-ink-2 transition-transform group-open/c:rotate-180" />
      </summary>
      <ol className="relative mx-5 mb-5 border-l border-rule pl-6">
        {steps.map((s, i) => (
          <li key={s.k} className="relative pb-5 last:pb-1">
            <span
              className={`absolute -left-[1.83rem] top-1.5 size-[0.7rem] border ${i === steps.length - 1 ? "border-accent-ink bg-accent" : "border-rule-strong bg-bg"}`}
              aria-hidden
            />
            <p className="font-mono text-label text-ink-3">{s.k}</p>
            <p className="mt-0.5 max-w-[66ch] text-body-sm text-ink">{s.v}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}

/* ---------------------------------------------------------------- */

export function ImplementationSection({ blocks }: { blocks: Project["implementation"] }) {
  return (
    <div className="space-y-10">
      {blocks.map((b) => (
        <div key={b.title} className="grid grid-cols-1 gap-3 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
          <h3 className="text-h4 text-ink">{b.title}</h3>
          <div className="min-w-0">
            <Prose paragraphs={b.body} />
            {b.points && (
              <ul className="mt-4 space-y-2">
                {b.points.map((p) => (
                  <li key={p} className="flex gap-3 text-body-sm text-ink-2">
                    <span className="mt-[0.75rem] h-px w-3 shrink-0 bg-rule-strong" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            )}
            {b.code && <CodeBlock {...b.code} />}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */

export function SingleMetrics({ metrics }: { metrics: Metric[] }) {
  const singles = metrics.filter((m) => m.value !== undefined);
  if (!singles.length) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {singles.map((m) => (
        <li key={m.label} className="flex flex-col rounded-sm border border-rule bg-surface p-5">
          <p className="font-mono text-readout-md text-ink">
            {m.value}
            {m.unit && <span className="ml-1.5 text-body-sm text-ink-2">{m.unit}</span>}
          </p>
          <p className="mt-2 text-body-sm font-semibold text-ink">{m.label}</p>
          <p className="mt-1 text-body-sm text-ink-2">{m.context}</p>
          {m.note && <p className="mt-1 text-body-sm text-ink-2">Note: {m.note}</p>}
          <div className="mt-auto pt-4">
            <EvidenceBadge kind={m.evidence} context={m.context} note={m.note} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Caveats({ items }: { items: string[] }) {
  return (
    <aside className="rounded-sm border border-dashed border-rule-strong bg-surface p-5" aria-label="Methodology caveats">
      <p className="text-h4 text-ink">Read before comparing</p>
      <ul className="mt-3 space-y-2">
        {items.map((c) => (
          <li key={c} className="flex gap-3 text-body-sm text-ink">
            <span className="mt-[0.55rem] size-1.5 shrink-0 rotate-45 border border-ink" aria-hidden />
            {c}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function EvidenceKey({ project }: { project: Project }) {
  const kinds = Array.from(new Set([...(project.results.headline ?? []), ...project.results.metrics].map((m) => m.evidence)));
  return (
    <div>
      <p className="text-body-sm text-ink-2">How to read the evidence labels</p>
      <EvidenceChips kinds={kinds} className="mt-3" />
    </div>
  );
}

/* ---------------------------------------------------------------- */

export function LessonsLearned({ lessons }: { lessons: Project["lessons"] }) {
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
      {lessons.map((l) => (
        <div key={l.title}>
          <h3 className="font-display text-h3 text-ink">{l.title}</h3>
          <p className="mt-2 max-w-[60ch] text-body-sm text-ink-2">{l.body}</p>
        </div>
      ))}
    </div>
  );
}

export function TechStack({ stack }: { stack: Project["stack"] }) {
  return (
    <table className="w-full border-collapse text-left text-body-sm">
      <caption className="sr-only">Technologies by purpose</caption>
      <thead>
        <tr className="border-b border-rule font-mono text-label text-ink-3">
          <th scope="col" className="w-[11rem] py-2 pr-4 font-normal">Purpose</th>
          <th scope="col" className="py-2 pr-4 font-normal">Tool</th>
          <th scope="col" className="hidden py-2 font-normal sm:table-cell">Used for</th>
        </tr>
      </thead>
      <tbody>
        {stack.flatMap((g) =>
          g.items.map((it, i) => (
            <tr key={`${g.purpose}-${it.name}`} className="border-b border-rule align-top">
              <th scope="row" className="py-3 pr-4 font-normal text-ink-2">{i === 0 ? g.purpose : <span className="sr-only">{g.purpose}</span>}</th>
              <td className="py-3 pr-4 text-ink">
                {it.name}
                <span className="mt-0.5 block text-body-sm text-ink-2 sm:hidden">{it.use}</span>
              </td>
              <td className="hidden py-3 text-ink-2 sm:table-cell">{it.use}</td>
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}

/* ---------------------------------------------------------------- */

export function RelatedWriting({ project }: { project: Project }) {
  const notes = (project.related?.notes ?? []).map(getNote).filter((n): n is NonNullable<typeof n> => Boolean(n));
  const rel = (project.related?.projects ?? []).map(getProject).filter((p): p is Project => Boolean(p));
  const arts = (project.related?.articles ?? []).map(getArticle).filter((a): a is Article => Boolean(a));
  return (
    <div className="space-y-10">
      {project.evidence.length > 0 ? (
        <ul className="space-y-2">
          {project.evidence.map((e) => (
            <li key={e.url}>
              <ExternalLink href={e.url} className="min-h-9 text-accent-ink">
                {e.label} <span className="font-mono text-label text-ink-2">{e.kind}</span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-sm text-ink-2">No external project links are listed.</p>
      )}
      {arts.length > 0 && (
        <div>
          <h3 className="text-h4 text-ink">Related articles</h3>
          <ul className="mt-3 divide-y divide-rule border-y border-rule">
            {arts.map((a) => (
              <li key={a.id}>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="group flex items-baseline justify-between gap-4 py-4">
                  <span className="text-ink">
                    <span className="link-underline">{a.title}</span>
                    <span className="sr-only"> (opens Medium in a new tab)</span>
                  </span>
                  <span className="shrink-0 font-mono text-label text-ink-3">Medium</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {notes.length > 0 && (
        <div>
          <h3 className="text-h4 text-ink">Engineering notes</h3>
          <ul className="mt-3 divide-y divide-rule border-y border-rule">
            {notes.map((n) => (
              <li key={n.slug}>
                <Link href={`/notes/${n.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                  <span className="text-ink">
                    <span className="link-underline">{n.title}</span>
                  </span>
                  <span className="shrink-0 font-mono text-label text-ink-3">{readingMinutes(n)} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {rel.length > 0 && (
        <div>
          <h3 className="text-h4 text-ink">Related case studies</h3>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {rel.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="link-accent inline-flex min-h-9 items-center text-body-sm">
                  {p.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ProjectNavigation({ project }: { project: Project }) {
  const i = projects.findIndex((p) => p.slug === project.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  return (
    <div className="wrap mt-8">
      <nav aria-label="More case studies" className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2">
        <Link href={`/work/${prev.slug}`} className="group bg-bg px-5 py-7 transition-colors duration-150 hover:bg-surface sm:px-8">
          <span className="flex items-center gap-2 font-mono text-label text-ink-3">
            <ArrowLeft aria-hidden className="size-4 transition-transform duration-[260ms] ease-out group-hover:-translate-x-1" /> Previous
          </span>
          <span className="mt-2 block font-display text-h3 text-ink">
            <span className="link-underline">{prev.shortTitle}</span>
          </span>
        </Link>
        <Link href={`/work/${next.slug}`} className="group bg-bg px-5 py-7 text-right transition-colors duration-150 hover:bg-surface sm:px-8">
          <span className="flex items-center justify-end gap-2 font-mono text-label text-ink-3">
            Next <ArrowRight aria-hidden className="size-4 transition-transform duration-[260ms] ease-out group-hover:translate-x-1" />
          </span>
          <span className="mt-2 block font-display text-h3 text-ink">
            <span className="link-underline">{next.shortTitle}</span>
          </span>
        </Link>
      </nav>
    </div>
  );
}
