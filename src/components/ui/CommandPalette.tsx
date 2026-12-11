"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CornerDownLeft, Search } from "lucide-react";
import { site } from "@/config/site";
import type { PaletteItem } from "@/lib/palette";
import { setTheme } from "@/lib/theme";

/**
 * Jump to any page, case study, note or action from the keyboard.
 * Built on a native <dialog>: focus is trapped, Escape closes it and focus
 * returns to whatever opened it, without any focus-management code here.
 */
export function CommandPalette({ items, open, onClose }: { items: PaletteItem[]; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      input.current?.select();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return items;
    return items.filter((item) => {
      const text = `${item.label} ${item.hint ?? ""} ${item.group}`.toLowerCase();
      return tokens.every((t) => text.includes(t));
    });
  }, [items, query]);

  const groups = useMemo(() => {
    const out: { name: string; items: { item: PaletteItem; index: number }[] }[] = [];
    results.forEach((item, index) => {
      const last = out[out.length - 1];
      if (last && last.name === item.group) last.items.push({ item, index });
      else out.push({ name: item.group, items: [{ item, index }] });
    });
    return out;
  }, [results]);

  const current = Math.min(active, Math.max(0, results.length - 1));

  const move = (to: number) => {
    if (!results.length) return;
    const next = (to + results.length) % results.length;
    setActive(next);
    list.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const run = async (item: PaletteItem | undefined) => {
    if (!item) return;
    if (item.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(site.links.email);
        setStatus("Email address copied");
      } catch {
        setStatus("Copy failed. Select the address instead.");
      }
      setTimeout(onClose, 900);
      return;
    }
    if (item.action) {
      const r = dialog.current?.getBoundingClientRect();
      setTheme(item.action === "theme-light" ? "light" : item.action === "theme-dark" ? "dark" : "system", r ? { x: r.left + r.width / 2, y: r.top } : undefined);
      onClose();
      return;
    }
    if (!item.href) return;
    onClose();
    if (item.download) {
      const a = document.createElement("a");
      a.href = item.href;
      a.download = item.download;
      a.click();
    } else if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else if (item.href.startsWith("mailto:")) {
      window.location.href = item.href;
    } else {
      router.push(item.href);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Search and jump to a page"
      className="palette pointer-events-auto"
      onClose={() => {
        setQuery("");
        setActive(0);
        setStatus("");
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[min(34rem,calc(100dvh-8rem))] flex-col">
        <div className="flex items-center gap-3 border-b border-rule px-4">
          <Search aria-hidden className="size-[1.125rem] shrink-0 text-ink-3" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results.length ? `palette-opt-${current}` : undefined}
            aria-autocomplete="list"
            aria-label="Search work, writing and actions"
            placeholder="Search work, writing and actions"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                move(current + 1);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                move(current - 1);
              } else if (e.key === "Home") {
                e.preventDefault();
                move(0);
              } else if (e.key === "End") {
                e.preventDefault();
                move(results.length - 1);
              } else if (e.key === "Enter") {
                e.preventDefault();
                run(results[current]);
              }
            }}
            className="h-14 w-full bg-transparent text-body text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-xs border border-rule px-1.5 py-0.5 font-mono text-label text-ink-3 sm:inline">Esc</kbd>
        </div>

        <div ref={list} id="palette-list" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {groups.length === 0 && <p className="px-3 py-8 text-center text-body-sm text-ink-2">Nothing matches “{query}”. Try a project name or a topic.</p>}
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <p aria-hidden className="px-3 pb-1 pt-3 font-mono text-label text-ink-3">
                {g.name}
              </p>
              {g.items.map(({ item, index }) => (
                <div
                  key={item.id}
                  id={`palette-opt-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={index === current}
                  onPointerMove={() => index !== current && setActive(index)}
                  onClick={() => run(item)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border-l-2 px-3 py-2 ${index === current ? "border-accent-ink bg-accent-wash" : "border-transparent"}`}
                >
                  <span className="max-w-[78%] shrink-0 truncate text-body-sm text-ink">{item.label}</span>
                  <span className="hidden min-w-0 flex-1 truncate text-right font-mono text-label text-ink-2 sm:inline">{item.hint}</span>
                  <span className="flex-1 sm:hidden" />
                  {item.external && <ArrowUpRight aria-hidden className="size-4 shrink-0 text-ink-3" />}
                  {index === current && !item.external && <CornerDownLeft aria-hidden className="size-4 shrink-0 text-ink-3" />}
                </div>
              ))}
            </div>
          ))}
        </div>

        <p className="flex items-center justify-between gap-4 border-t border-rule px-4 py-2.5 font-mono text-label text-ink-3">
          <span aria-hidden>↑ ↓ to move, Enter to open</span>
          <span role="status" className="text-ink">
            {status}
          </span>
        </p>
      </div>
    </dialog>
  );
}
