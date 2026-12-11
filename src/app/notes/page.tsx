import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notes, readingMinutes } from "@/content/notes";
import { recentArticles, earlierArticles, formatArticleDate } from "@/content/articles";
import { getProject } from "@/content/projects";
import { site } from "@/config/site";
import { ExternalLink } from "@/components/ui/Links";

export const metadata: Metadata = {
  title: "Writing: articles and engineering notes",
  description:
    "Articles on document intelligence, retrieval and backend performance, plus measured engineering notes on vLLM scheduling, concurrency trade-offs, hybrid retrieval and deterministic boundaries.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  const topics = Array.from(new Set(notes.map((n) => n.topic)));
  return (
    <div className="wrap pt-14 md:pt-20">
      <header className="max-w-3xl">
        <h1 className="font-display text-h1 text-ink">Writing</h1>
        <p className="mt-5 max-w-[58ch] text-lead text-ink-2">
          Long-form articles on Medium about how AI systems behave once they leave the notebook, and shorter notes on changes I measured on real systems.
        </p>
      </header>

      <section aria-labelledby="articles-h" className="mt-16 md:mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="articles-h" className="font-display text-h2 text-ink">Articles</h2>
          {site.links.medium && (
            <ExternalLink href={site.links.medium} className="text-body-sm text-accent-ink">
              All on Medium
            </ExternalLink>
          )}
        </div>
        <ol className="mt-6 border-t border-rule-strong">
          {recentArticles.map((a) => (
            <li key={a.id} className="grid gap-4 border-b border-rule py-9 md:grid-cols-12 md:gap-8">
              <p className="font-mono text-label leading-relaxed text-ink-3 md:col-span-2">
                <time dateTime={a.date}>{formatArticleDate(a.date)}</time>
                <span className="block text-ink-2">{a.topic}</span>
              </p>
              <div className="md:col-span-6">
                <h3 className="font-display text-h3 text-ink">
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="group">
                    <span className="link-underline">{a.title}</span>
                    <ArrowUpRight aria-hidden className="ml-1 inline size-[1.125rem] align-[-0.1em] text-ink-2 transition-transform duration-[160ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    <span className="sr-only"> (opens Medium in a new tab)</span>
                  </a>
                </h3>
                <p className="mt-3 max-w-[62ch] text-body text-ink-2">{a.summary}</p>
              </div>
              {a.quote && (
                <blockquote className="border-l-2 border-rule-strong pl-5 md:col-span-4 md:self-center">
                  <p className="text-lead italic leading-snug text-ink">{a.quote}</p>
                </blockquote>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="notes-h" className="mt-20 md:mt-32">
        <h2 id="notes-h" className="font-display text-h2 text-ink">Engineering notes</h2>
        <p className="mt-3 max-w-[58ch] text-body text-ink-2">
          Short write-ups of changes I measured: what I changed, what moved, what it cost and what the numbers don&apos;t prove.
        </p>
        {topics.map((topic) => (
          <div key={topic} className="mt-12">
            <h3 className="font-mono text-caption font-normal text-ink-2">{topic}</h3>
            <ul className="mt-4 border-t border-rule">
              {notes
                .filter((n) => n.topic === topic)
                .map((n) => {
                  const p = n.project ? getProject(n.project) : undefined;
                  return (
                    <li key={n.slug} className="border-b border-rule">
                      <Link href={`/notes/${n.slug}`} className="group grid gap-3 py-7 md:grid-cols-12 md:gap-8">
                        <span className="font-display text-h3 text-ink md:col-span-5">
                          <span className="link-underline">{n.title}</span>
                        </span>
                        <span className="text-body text-ink-2 md:col-span-5">{n.summary}</span>
                        <span className="font-mono text-label text-ink-3 md:col-span-2 md:text-right">
                          {readingMinutes(n)} min read
                          {p && <span className="block">{p.shortTitle}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>

      {earlierArticles.length > 0 && (
        <section aria-labelledby="earlier-h" className="mt-20 md:mt-32">
          <h2 id="earlier-h" className="font-display text-h3 text-ink">Earlier writing</h2>
          <ul className="mt-4 border-t border-rule">
            {earlierArticles.map((a) => (
              <li key={a.id} className="grid gap-1 border-b border-rule py-4 md:grid-cols-12 md:gap-8">
                <p className="font-mono text-label text-ink-3 md:col-span-2">
                  <time dateTime={a.date}>{formatArticleDate(a.date)}</time>
                </p>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="group text-body-sm text-ink md:col-span-4">
                  <span className="link-underline">{a.title}</span>
                  <ArrowUpRight aria-hidden className="ml-1 inline size-4 align-[-0.15em] text-ink-2" />
                  <span className="sr-only"> (opens Medium in a new tab)</span>
                </a>
                <p className="text-body-sm text-ink-2 md:col-span-6">{a.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
