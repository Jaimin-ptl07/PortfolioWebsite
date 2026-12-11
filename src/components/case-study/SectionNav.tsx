"use client";

import { useEffect, useState } from "react";

/** Sticky case-study rail with an active-section indicator. */
export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-8% 0px -70% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav aria-label="Case study sections" className="sticky top-20">
      <p className="mb-3 font-mono text-label text-ink-3">On this page</p>
      <ol className="border-l border-rule">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "location" : undefined}
                className={`relative -ml-px flex min-h-8 items-center border-l-2 py-1 pl-4 text-caption transition-colors duration-150 ${
                  on ? "border-accent-ink font-semibold text-ink" : "border-transparent text-ink-2 hover:border-rule-strong hover:text-ink"
                }`}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
