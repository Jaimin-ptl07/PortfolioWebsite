import { nav, site } from "@/config/site";
import { additionalProjects, projects } from "@/content/projects";
import { notes } from "@/content/notes";
import { recentArticles } from "@/content/articles";

export type PaletteAction = "copy-email" | "theme-light" | "theme-dark" | "theme-system";

export type PaletteItem = {
  id: string;
  group: "Pages" | "Case studies" | "More projects" | "Engineering notes" | "Articles on Medium" | "Actions" | "Elsewhere";
  label: string;
  /** Secondary text, shown dimmed and also searched. */
  hint?: string;
  href?: string;
  external?: boolean;
  download?: string;
  action?: PaletteAction;
};

/**
 * Everything the command palette can jump to, built on the server from the
 * content files so the palette itself ships no content of its own.
 */
export function paletteItems(resumeAvailable: boolean): PaletteItem[] {
  const items: PaletteItem[] = [
    { id: "page-home", group: "Pages", label: "Home", href: "/" },
    ...nav.map((n) => ({ id: `page-${n.href}`, group: "Pages" as const, label: n.label, href: n.href })),
    ...projects.map((p) => ({ id: `work-${p.slug}`, group: "Case studies" as const, label: p.title, hint: p.category, href: `/work/${p.slug}` })),
    ...additionalProjects.map((p) => ({ id: `more-${p.slug}`, group: "More projects" as const, label: p.title, hint: p.status, href: `/work#${p.slug}` })),
    ...notes.map((n) => ({ id: `note-${n.slug}`, group: "Engineering notes" as const, label: n.title, hint: n.topic, href: `/notes/${n.slug}` })),
    ...recentArticles.map((a) => ({ id: `article-${a.id}`, group: "Articles on Medium" as const, label: a.title, hint: a.topic, href: a.url, external: true })),
  ];
  if (resumeAvailable) {
    items.push({ id: "resume-view", group: "Actions", label: "View resume", hint: "PDF", href: site.resume.path, external: true });
    items.push({ id: "resume-download", group: "Actions", label: "Download resume", hint: "PDF", href: site.resume.path, download: site.resume.fileName });
  }
  items.push(
    { id: "copy-email", group: "Actions", label: "Copy email address", hint: site.links.email, action: "copy-email" },
    { id: "email", group: "Actions", label: "Write an email", hint: site.links.email, href: `mailto:${site.links.email}` },
    { id: "theme-light", group: "Actions", label: "Switch to light theme", action: "theme-light" },
    { id: "theme-dark", group: "Actions", label: "Switch to dark theme", action: "theme-dark" },
    { id: "theme-system", group: "Actions", label: "Use system theme", action: "theme-system" },
    { id: "github", group: "Elsewhere", label: "GitHub", hint: site.github.username, href: site.links.github, external: true },
    { id: "linkedin", group: "Elsewhere", label: "LinkedIn", href: site.links.linkedin, external: true },
  );
  if (site.links.medium) items.push({ id: "medium", group: "Elsewhere", label: "Medium", href: site.links.medium, external: true });
  return items;
}
