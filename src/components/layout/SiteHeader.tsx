"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { FileDown, Menu, Search, X } from "lucide-react";
import { nav, site } from "@/config/site";
import type { PaletteItem } from "@/lib/palette";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// The palette is fetched the first time it is opened, never on page load.
const CommandPalette = dynamic(() => import("@/components/ui/CommandPalette").then((m) => m.CommandPalette), { ssr: false });

const CONDENSE_AFTER = 80;
const noop = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function SiteHeader({ resumeAvailable, paletteItems }: { resumeAvailable: boolean; paletteItems: PaletteItem[] }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const [section, setSection] = useState<{ path: string; label: string } | null>(null);
  const [palette, setPalette] = useState<"unused" | "open" | "closed">("unused");
  const apple = useSyncExternalStore(noop, isApple, () => false);

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > CONDENSE_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Name the section that is crossing the upper part of the viewport.
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-section-label]");
    if (!targets.length) return;
    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target as HTMLElement);
          else visible.delete(e.target as HTMLElement);
        }
        const current = [...targets].filter((t) => visible.has(t)).pop();
        setSection(current ? { path: pathname, label: current.dataset.sectionLabel ?? "" } : null);
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => (p === "open" ? "closed" : "open"));
      } else if (e.key === "Escape") {
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closePalette = useCallback(() => setPalette("closed"), []);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const sectionLabel = section && section.path === pathname ? section.label : null;

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-16" style={{ viewTransitionName: "site-header" }}>
      <a href="#main" className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-bg">
        Skip to content
      </a>
      {/* The bar condenses inside a slot of fixed height, so the page below never moves. */}
      <div
        className={`pointer-events-auto absolute inset-x-0 top-0 border-b bg-bg transition-[height,border-color] duration-[260ms] ease-out ${
          condensed || menu ? "border-rule" : "border-transparent"
        } ${condensed ? "h-12" : "h-16"}`}
      >
        <div className="wrap flex h-full items-center justify-between gap-4">
          <div className="flex min-w-0 items-baseline gap-3">
            <Link href="/" className="shrink-0 font-display text-[1.3rem] leading-none tracking-tight text-ink" aria-label={`${site.name}, home`} onClick={() => setMenu(false)}>
              {site.name}
            </Link>
            <span className="hidden truncate font-mono text-label text-ink-3 lg:inline" aria-hidden={sectionLabel ? undefined : true}>
              {sectionLabel ? (
                <span key={sectionLabel} className="fade-up inline-block text-ink-2">
                  {sectionLabel}
                </span>
              ) : (
                "applied AI / AI systems"
              )}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <nav aria-label="Primary" className="mr-2 hidden items-center md:flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`group relative px-3 py-2 text-body-sm transition-colors ${isActive(item.href) ? "text-ink" : "text-ink-2 hover:text-ink"}`}
                >
                  {item.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 bottom-1 h-0.5 origin-left bg-accent-ink transition-transform duration-[260ms] ease-out ${
                      isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-hover:bg-rule-strong"
                    }`}
                  />
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setPalette("open")}
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-rule px-2.5 text-ink-2 transition-colors hover:border-rule-strong hover:text-ink"
            >
              <Search aria-hidden className="size-4" />
              <span className="sr-only">Search and jump to a page</span>
              <kbd aria-hidden className="hidden font-mono text-label sm:inline" suppressHydrationWarning>
                {apple ? "⌘ K" : "Ctrl K"}
              </kbd>
            </button>
            <ThemeToggle />
            {resumeAvailable && (
              <a href={site.resume.path} download={site.resume.fileName} className="btn btn-sm ml-2 hidden md:inline-flex">
                <FileDown aria-hidden className="size-4" />
                Resume
              </a>
            )}
            <button
              type="button"
              className="-mr-2 inline-flex size-11 items-center justify-center text-ink md:hidden"
              aria-expanded={menu}
              aria-controls="mobile-nav"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu((v) => !v)}
            >
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        <span className="scroll-trace" aria-hidden />

        {menu && (
          <nav id="mobile-nav" aria-label="Primary" className="fade-up absolute inset-x-0 top-full border-b border-rule bg-bg px-5 pb-6 pt-2 md:hidden" style={{ animationDuration: "180ms" }}>
            <ul>
              <li>
                <Link href="/" onClick={() => setMenu(false)} className="flex min-h-12 items-center border-b border-rule text-lead text-ink">
                  Home
                </Link>
              </li>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenu(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`flex min-h-12 items-center justify-between border-b border-rule text-lead ${isActive(item.href) ? "text-accent-ink" : "text-ink"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {resumeAvailable && (
              <a href={site.resume.path} download={site.resume.fileName} className="btn mt-5">
                <FileDown aria-hidden className="size-4" />
                Download resume
              </a>
            )}
          </nav>
        )}
      </div>

      {palette !== "unused" && <CommandPalette items={paletteItems} open={palette === "open"} onClose={closePalette} />}
    </header>
  );
}
