import Link from "next/link";
import { ArrowUpRight, FileDown, Mail, BookOpen } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { site } from "@/config/site";
import { resumeAvailable } from "@/lib/assets";

type IconT = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-1 ${className}`}>
      <span className="link-underline">{children}</span>
      <ArrowUpRight aria-hidden className="size-4 opacity-70 transition-transform duration-[160ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Profile links. Unconfigured links (null) are simply not rendered. */
export function SocialLinks({ className = "", withLabels = true }: { className?: string; withLabels?: boolean }) {
  const items = [
    { href: site.links.github as string | null, label: "GitHub", Icon: GithubIcon as IconT },
    { href: site.links.linkedin as string | null, label: "LinkedIn", Icon: LinkedinIcon as IconT },
    { href: site.links.medium as string | null, label: "Medium", Icon: BookOpen as IconT },
  ].filter((i): i is { href: string; label: string; Icon: IconT } => Boolean(i.href));
  const link = "group inline-flex min-h-9 items-center gap-2 text-body-sm text-ink-2 transition-colors hover:text-ink";
  return (
    <ul className={`flex flex-wrap items-center gap-x-6 gap-y-1 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer me" className={link} aria-label={withLabels ? undefined : label}>
            <Icon aria-hidden className="size-4" />
            {withLabels && <span className="link-underline">{label}</span>}
          </a>
        </li>
      ))}
      <li>
        <a href={`mailto:${site.links.email}`} className={link} aria-label={withLabels ? undefined : "Email"}>
          <Mail aria-hidden className="size-4" />
          {withLabels && <span className="link-underline">Email</span>}
        </a>
      </li>
    </ul>
  );
}

export function ResumeLink({ variant = "button", className = "" }: { variant?: "button" | "text"; className?: string }) {
  if (!resumeAvailable()) return null;
  if (variant === "button") {
    return (
      <a href={site.resume.path} download={site.resume.fileName} className={`btn ${className}`}>
        <FileDown aria-hidden className="size-4" />
        Download resume
      </a>
    );
  }
  return (
    <a href={site.resume.path} download={site.resume.fileName} className={`group inline-flex min-h-9 items-center gap-2 text-body-sm text-ink ${className}`}>
      <FileDown aria-hidden className="size-4" />
      <span className="link-underline">Download resume</span>
    </a>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`link-accent ${className}`}>
      {children}
    </Link>
  );
}
