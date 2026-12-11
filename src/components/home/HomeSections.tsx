import { Fragment, ViewTransition } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { site } from "@/config/site";
import { featuredProjects, projectsForFocus } from "@/content/projects";
import { focusAreas, experience } from "@/content/profile";
import { notes, readingMinutes } from "@/content/notes";
import { recentArticles, formatArticleDate } from "@/content/articles";
import { experiments, featuredMetrics, numberIn, scaleFor, type FeaturedMetric } from "@/content/home";
import { layersForHref, stackCaption } from "@/content/stack";
import type { Project } from "@/content/types";
import { ProjectGlyph } from "@/components/ui/ProjectGlyph";
import { EvidenceBadge, EvidenceKey } from "@/components/ui/Evidence";
import { ExternalLink, SocialLinks } from "@/components/ui/Links";
import { Magnetic } from "@/components/ui/Magnetic";
import { CountUp } from "@/components/viz/CountUp";
import { DimBars } from "@/components/viz/DimBars";
import { StatusMark } from "@/components/case-study/sections";
import { StackFigure } from "./StackFigure";
import { FlowField } from "./FlowField";
import { PinNotice } from "./PinNotice";
import { CopyEmail } from "./CopyEmail";

const section = "wrap relative pt-20 md:pt-32";

/** Delay for a draw-in, so the parts of one block arrive in reading order. */
const after = (ms: number) => ({ "--draw-delay": `${ms}ms` }) as React.CSSProperties;

/** Heading text that rises out of a mask when its block scrolls into view. */
function Rise({ children }: { children: React.ReactNode }) {
  return (
    <span className="rise-in-mask">
      <span className="rise-in">{children}</span>
    </span>
  );
}

function SectionHead({ id, title, children, action }: { id: string; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div data-reveal className="grid gap-4 md:grid-cols-12 md:items-end">
      <span className="spine-node" aria-hidden />
      <div className="md:col-span-8">
        <h2 id={id} className="font-display text-h2 text-ink">
          <Rise>{title}</Rise>
        </h2>
        {children && (
          <p className="draw-fade mt-4 max-w-[58ch] text-body text-ink-2" style={after(140)}>
            {children}
          </p>
        )}
      </div>
      {action && (
        <div className="draw-fade md:col-span-4 md:text-right" style={after(240)}>
          {action}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const heading = "Engineering intelligent systems that work beyond the demo.";

export function Hero({ resumeAvailable }: { resumeAvailable: boolean }) {
  const words = heading.split(" ");
  return (
    <section aria-labelledby="hero-h" className="relative overflow-clip">
      <FlowField className="absolute inset-y-0 right-0 h-full w-full [mask-image:linear-gradient(to_left,black,transparent_88%)] md:w-[68%] md:[mask-image:linear-gradient(to_left,black_30%,transparent)]" />
      <div className="wrap relative pb-14 pt-12 md:pb-20 md:pt-20">
        <p className="fade-up font-mono text-caption text-ink-2">
          Applied AI Engineer <span className="text-ink-3">/</span> AI Systems Engineer
        </p>
        <h1 id="hero-h" className="mt-6 max-w-[12em] text-balance font-display text-hero text-ink" aria-label={heading}>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span aria-hidden="true" className="rise-mask">
                <span className="rise" style={{ animationDelay: `${60 + i * 55}ms` }}>
                  {w}
                </span>
              </span>
              {i < words.length - 1 && " "}
            </Fragment>
          ))}
        </h1>
        <p className="mt-8 max-w-[58ch] text-lead text-ink-2">
          I build AI-powered applications, document intelligence platforms, reliable backend systems and self-hosted LLM infrastructure, with a focus on architecture, performance and real-world engineering constraints.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/work" className="btn btn-primary group">
            Explore my work
            <ArrowRight aria-hidden className="size-4 transition-transform duration-[160ms] group-hover:translate-x-0.5" />
          </Link>
          {resumeAvailable && (
            <a href={site.resume.path} target="_blank" rel="noopener noreferrer" className="btn">
              <FileText aria-hidden className="size-4" />
              View resume
            </a>
          )}
        </div>
        <SocialLinks className="mt-6" />
        {site.availability && <p className="mt-4 font-mono text-caption text-accent-ink">{site.availability}</p>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function Stack() {
  return (
    <section aria-labelledby="stack-h" id="stack" data-section-label="The stack" className="wrap relative">
      <div className="border-t border-rule-strong pt-5">
        <h2 id="stack-h" className="flex flex-wrap items-baseline gap-x-3 font-mono text-caption font-normal text-ink-2">
          <span className="text-ink">Fig. 1</span>
          {stackCaption}
        </h2>
        <div className="mt-5">
          <StackFigure />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Readout({ metric }: { metric: FeaturedMetric }) {
  const [beforeText] = metric.prefix?.includes("→") ? metric.prefix.split("→") : [undefined];
  const before = numberIn(beforeText);
  const lead = beforeText === undefined ? metric.prefix : undefined;
  return (
    <div className="mt-7 border-t border-rule pt-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <p className="text-caption text-ink-2">{metric.label}</p>
        <EvidenceBadge kind={metric.evidence} />
      </div>
      <p className="mt-2 font-mono text-readout-lg text-ink">
        {beforeText !== undefined && (
          <>
            <span className="text-ink-2">{beforeText.trim()}</span>
            <span className="px-2 text-ink-3">→</span>
          </>
        )}
        {lead}
        {metric.display ?? <CountUp value={metric.value ?? 0} decimals={metric.decimals} />}
        <span className="ml-1.5 text-body-sm text-ink-2">{metric.unit}</span>
      </p>
      {before !== undefined && metric.value !== undefined && <DimBars before={before} after={metric.value} max={scaleFor(metric.unit)} kind={metric.evidence} className="mt-3 max-w-[22rem]" />}
    </div>
  );
}

function FeaturedCard({ p, wide, delay = 0 }: { p: Project; wide?: boolean; delay?: number }) {
  const metric = featuredMetrics[p.slug];
  const href = `/work/${p.slug}`;
  return (
    <article data-reveal data-layers={layersForHref(href).join(" ")} style={after(delay)} className={`card-reveal render-late group relative flex flex-col rounded-sm border border-rule bg-surface [--h:980px] hover:border-rule-strong focus-within:border-rule-strong md:[--h:1470px] lg:[--h:1065px] xl:[--h:880px] ${wide ? "md:col-span-7" : "md:col-span-5"}`}>
      <ViewTransition name={`glyph-${p.slug}`} share="morph" default="none">
        <div className={`reg-marks flex items-center justify-center rounded-t-sm border-b border-rule bg-bg px-6 h-52 md:h-64`}>
          <ProjectGlyph id={p.glyph} className={`h-auto max-h-full w-full transition-transform duration-[480ms] ease-out group-hover:scale-[1.04] ${wide ? "max-w-[21rem]" : "max-w-[17rem]"}`} />
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusMark status={p.status} />
          <span className="font-mono text-label text-ink-3">{p.category}</span>
        </div>
        <h3 className="mt-4 font-display text-h3 text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-sm focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent-ink">
            <span className="link-underline">{p.title}</span>
          </Link>
        </h3>
        <dl className="mt-5 space-y-3 text-body-sm">
          {(
            [
              ["Problem", p.card.problem],
              ["Approach", p.card.solution],
              ["Outcome", p.card.impact],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="grid gap-x-3 sm:grid-cols-[5.5rem_1fr]">
              <dt className="font-mono text-label leading-[1.55rem] text-ink-3">{k}</dt>
              <dd className="text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
        {metric && <Readout metric={metric} />}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-body-sm font-semibold text-accent-ink" aria-hidden>
          Read the case study
          <ArrowRight className="size-4 transition-transform duration-[260ms] ease-out group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}

export function FeaturedWork() {
  const [idp, parakh, gemma, fdi] = featuredProjects;
  return (
    <section aria-labelledby="work-h" className={`${section} render-late [--h:4200px] md:[--h:3150px] lg:[--h:2320px] xl:[--h:1950px]`} id="work" data-section-label="Featured work">
      <SectionHead
        id="work-h"
        title="Featured work"
        action={
          <Link href="/work" className="link-accent text-body-sm">
            All projects
          </Link>
        }
      >
        Four systems, each written up in full: the problem, the architecture, the decisions and what they cost, and how the outcome was measured.
      </SectionHead>
      <PinNotice />
      <div className="mt-10 grid gap-5 md:mt-12 md:grid-cols-12 md:gap-6">
        <FeaturedCard p={idp} wide />
        <FeaturedCard p={parakh} delay={120} />
        <FeaturedCard p={gemma} />
        <FeaturedCard p={fdi} wide delay={120} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function FocusAreas() {
  return (
    <section aria-labelledby="focus-h" className={`${section} render-late [--h:1320px] md:[--h:815px] lg:[--h:695px] xl:[--h:575px]`} data-section-label="Where I work">
      <SectionHead id="focus-h" title="Where I work">
        Four areas, each linked to the projects where I did the work.
      </SectionHead>
      <div className="mt-10 grid border-t border-rule md:mt-12 md:grid-cols-2">
        {focusAreas.map((f, i) => (
          <div key={f.id} data-reveal style={after((i % 2) * 110)} className={`draw-fade border-b border-rule py-8 md:px-8 ${i % 2 === 0 ? "md:border-r md:pl-0" : "md:pr-0"}`}>
            <h3 className="font-display text-h3 text-ink">{f.title}</h3>
            <p className="mt-2 max-w-[52ch] text-body-sm text-ink-2">{f.body}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5">
              {projectsForFocus(f.id).map((p) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`} className="link-accent inline-flex min-h-9 items-center text-body-sm">
                    {p.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function Experiments() {
  return (
    <section aria-labelledby="exp-h" className={`${section} render-late [--h:2070px] md:[--h:1215px] lg:[--h:1200px] xl:[--h:1115px]`} data-section-label="Experiments">
      <SectionHead
        id="exp-h"
        title="Selected engineering experiments"
        action={
          <Link href="/notes" className="link-accent text-body-sm">
            All notes
          </Link>
        }
      >
        Measured changes, each labelled with how it was measured. Trade-offs and caveats are part of the result.
      </SectionHead>
      <ul className="mt-10 border-t border-rule md:mt-12">
        {experiments.map((e, i) => (
          <li key={e.title} data-reveal className="group relative grid gap-x-8 gap-y-4 border-b border-rule py-6 transition-colors duration-150 hover:bg-surface md:grid-cols-12 md:items-center md:px-4">
            <div className="draw-fade md:col-span-5">
              <h3 className="text-h4 text-ink">
                <Link href={e.href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent-ink">
                  <span className="link-underline">{e.title}</span>
                </Link>
              </h3>
              <p className="mt-1 font-mono text-label text-ink-2">{e.setup}</p>
            </div>
            <div className="draw-fade md:col-span-4" style={after(90)}>
              <p className="font-mono text-ink">
                <span className="text-ink-2">{e.before}</span>
                <span className="px-2 text-ink-3">→</span>
                <CountUp value={e.after} decimals={e.decimals} className="text-readout-md" />
                {e.unit && <span className="ml-1.5 text-body-sm text-ink-2">{e.unit}</span>}
              </p>
              <DimBars before={numberIn(e.before)} after={e.after} max={scaleFor(e.unit)} kind={e.evidence} delay={i * 40} className="mt-2.5 max-w-[20rem]" />
              <p className="mt-2 text-caption text-ink-2">{e.metric}</p>
            </div>
            <div className="draw-fade flex flex-wrap items-center gap-x-4 gap-y-2 md:col-span-3 md:flex-col md:items-end" style={after(180)}>
              <EvidenceBadge kind={e.evidence} note={e.caveat} />
              {e.caveat && <span className="text-caption text-ink-2 md:text-right">{e.caveat}</span>}
            </div>
          </li>
        ))}
      </ul>
      <div data-reveal className="draw-fade mt-8">
        <p className="text-body-sm text-ink-2">What the evidence labels mean</p>
        <EvidenceKey className="mt-3" />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function AboutPreview() {
  return (
    <section aria-labelledby="about-h" className={`${section} render-late [--h:850px] md:[--h:545px] lg:[--h:460px] xl:[--h:375px]`} data-section-label="About">
      <span className="spine-node" aria-hidden />
      <div className="grid gap-12 md:grid-cols-12">
        <div data-reveal className="md:col-span-7">
          <h2 id="about-h" className="max-w-[22ch] font-display text-h2 text-ink">
            <Rise>I start with the workload, then choose the architecture.</Rise>
          </h2>
          <div className="draw-fade prose-body mt-6 text-ink-2" style={after(140)}>
            <p>
              I&apos;m an AI/ML Engineer at Silver Touch Technologies, where I lead document-intelligence work, design knowledge pipelines and run self-hosted LLM inference. Before that I spent a year as a research intern at SAC-ISRO, predicting flood extent along the Ganga from river discharge.
            </p>
            <p>
              What I care about is the part after the demo: separating what the model guesses from what code must guarantee, designing for failure, and measuring before claiming.
            </p>
          </div>
          <p className="draw-fade mt-6" style={after(240)}>
            <Link href="/about" className="link-accent inline-flex min-h-9 items-center text-body-sm">
              My engineering journey
            </Link>
          </p>
        </div>
        <div data-reveal className="md:col-span-5">
          <ol className="border-l border-rule-strong">
            {experience.map((x, i) => (
              <li key={x.org} className="draw-fade relative pb-8 pl-6" style={after(i * 110)}>
                <span className="absolute -left-[5px] top-2 size-[9px] border border-accent-ink bg-accent" aria-hidden />
                <p className="font-mono text-label text-ink-3">
                  {x.start} – {x.end}
                </p>
                <p className="mt-1 font-semibold text-ink">{x.role}</p>
                <p className="text-body-sm text-ink-2">{x.org}</p>
              </li>
            ))}
            <li className="draw-fade relative pl-6" style={after(experience.length * 110)}>
              <span className="absolute -left-[5px] top-2 size-[9px] border border-rule-strong bg-bg" aria-hidden />
              <p className="font-mono text-label text-ink-3">Sep 2021 – Apr 2025</p>
              <p className="mt-1 font-semibold text-ink">B.Tech, Computer Engineering</p>
              <p className="text-body-sm text-ink-2">CHARUSAT, CGPA 8.81</p>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function WritingPreview() {
  const list = notes.slice(0, 3);
  return (
    <section aria-labelledby="writing-h" className={`${section} render-late [--h:1480px] md:[--h:940px] lg:[--h:775px] xl:[--h:675px]`} data-section-label="Writing">
      <SectionHead
        id="writing-h"
        title="Writing"
        action={
          <span className="flex flex-wrap items-center gap-5 md:justify-end">
            <Link href="/notes" className="link-accent text-body-sm">
              All writing
            </Link>
            {site.links.medium && (
              <ExternalLink href={site.links.medium} className="text-body-sm text-ink-2">
                Medium
              </ExternalLink>
            )}
          </span>
        }
      >
        Articles on what happens around the model: document processing, retrieval and backend capacity. Plus shorter notes on changes I measured.
      </SectionHead>
      <ul data-reveal className="draw-fade mt-10 grid gap-px overflow-hidden rounded-sm border border-rule bg-rule md:mt-12 md:grid-cols-3">
        {recentArticles.slice(0, 3).map((a) => (
          <li key={a.id} className="bg-bg">
            <a href={a.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col p-6 transition-colors duration-150 hover:bg-surface">
              <p className="font-mono text-label text-ink-3">
                <time dateTime={a.date}>{formatArticleDate(a.date)}</time>, {a.topic.toLowerCase()}
              </p>
              <h3 className="mt-3 font-display text-h3 text-ink">
                <span className="link-underline">{a.title}</span>
              </h3>
              {a.quote && <p className="mt-4 border-l-2 border-rule-strong pl-4 text-body-sm italic text-ink-2">{a.quote}</p>}
              <p className="mt-auto inline-flex items-center gap-1 pt-6 text-caption text-ink-2">
                Read on Medium <ArrowUpRight aria-hidden className="size-4 transition-transform duration-[160ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </p>
            </a>
          </li>
        ))}
      </ul>
      <div data-reveal className="draw-fade mt-10 grid gap-4 md:grid-cols-12 md:gap-8">
        <h3 className="text-h4 text-ink md:col-span-3">Engineering notes</h3>
        <ul className="border-t border-rule md:col-span-9">
          {list.map((n) => (
            <li key={n.slug} className="border-b border-rule">
              <Link href={`/notes/${n.slug}`} className="group flex min-h-12 items-baseline justify-between gap-4 py-3">
                <span className="text-body text-ink">
                  <span className="link-underline">{n.title}</span>
                </span>
                <span className="shrink-0 font-mono text-label text-ink-3">{readingMinutes(n)} min</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function ContactCTA({ resumeAvailable }: { resumeAvailable: boolean }) {
  return (
    <section aria-labelledby="contact-h" className={`${section} render-late [--h:530px] md:[--h:565px] lg:[--h:630px] xl:[--h:570px]`} id="contact" data-section-label="Contact">
      <span className="spine-node spine-end" aria-hidden />
      <div data-reveal className="border-t border-rule-strong pt-12 md:pt-16">
        <h2 id="contact-h" className="max-w-[15em] text-balance font-display text-h1 text-ink md:text-hero">
          <Rise>Building something interesting with AI systems? Let&apos;s talk engineering.</Rise>
        </h2>
        <p className="draw-fade mt-10 md:mt-14" style={after(220)}>
          <a href={`mailto:${site.links.email}`} aria-label={`Email ${site.links.email}`} className="group inline-block max-w-full break-all font-mono text-[clamp(1.125rem,0.5rem+2.9vw,2.5rem)] leading-tight tracking-[-0.02em] text-ink">
            <span className="link-underline bg-[length:0%_2px] group-hover:bg-[length:100%_2px]">{site.links.email}</span>
          </a>
        </p>
        <div className="draw-fade mt-8 flex flex-wrap items-center gap-3" style={after(320)}>
          <Magnetic>
            <CopyEmail email={site.links.email} className="btn btn-primary" />
          </Magnetic>
          {resumeAvailable && (
            <a href={site.resume.path} download={site.resume.fileName} className="btn">
              Download resume
            </a>
          )}
        </div>
        <div className="draw-fade mt-8" style={after(400)}>
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/**
 * The bus from the stack figure, continued down the left gutter on wide
 * screens. Each section marks a node on it and a packet stays level with
 * the reader. Decorative, and drawn with CSS only.
 */
export function Spine({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="spine wrap" aria-hidden="true">
        <span className="spine-line" />
        <span className="spine-packet" />
      </div>
      {children}
    </div>
  );
}
