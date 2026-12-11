import Link from "next/link";

export type TimelineItem = { when: string; title: string; org: string; body: string; links?: { href: string; label: string }[]; current?: boolean };

/** Vertical timeline. Its rule draws once, top to bottom, when it scrolls into view. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol data-reveal className="relative">
      <span className="absolute bottom-2 left-[0.31rem] top-2 w-px bg-rule md:left-[11.31rem]" aria-hidden />
      <span className="draw-y absolute bottom-2 left-[0.31rem] top-2 w-px bg-accent-ink md:left-[11.31rem]" style={{ transitionDuration: "1400ms" }} aria-hidden />
      {items.map((it) => (
        <li key={it.title + it.when} className="relative grid gap-2 pb-12 pl-8 last:pb-0 md:grid-cols-[10rem_1fr] md:gap-10 md:pl-0">
          <p className="font-mono text-label leading-7 text-ink-2 md:text-right">{it.when}</p>
          <div className="relative md:pl-8">
            <span className={`absolute -left-8 top-2 size-[0.7rem] border md:-left-[0.35rem] ${it.current ? "border-accent-ink bg-accent" : "border-rule-strong bg-bg"}`} aria-hidden />
            <h3 className="font-display text-h3 text-ink">{it.title}</h3>
            <p className="text-body-sm text-ink-2">{it.org}</p>
            <p className="mt-3 max-w-[62ch] text-body text-ink">{it.body}</p>
            {it.links && (
              <p className="mt-2 flex flex-wrap gap-x-5">
                {it.links.map((l) => (
                  <Link key={l.href} href={l.href} className="link-accent inline-flex min-h-9 items-center text-body-sm">
                    {l.label}
                  </Link>
                ))}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
