import type { Metadata } from "next";
import { Mail, BookOpen } from "lucide-react";
import { site } from "@/config/site";
import { CopyEmail } from "@/components/home/CopyEmail";
import { ResumeLink } from "@/components/ui/Links";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Jaimin Patel about applied AI, AI systems, LLM infrastructure and document intelligence roles or projects.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const channels = [
    { label: "Email", value: site.links.email, href: `mailto:${site.links.email}`, Icon: Mail, note: "Direct email.", external: false },
    { label: "LinkedIn", value: "jaimin-patel-aa470721a", href: site.links.linkedin, Icon: LinkedinIcon, note: "Professional updates and messages.", external: true },
    { label: "GitHub", value: site.github.username, href: site.links.github, Icon: GithubIcon, note: "Public code.", external: true },
    ...(site.links.medium ? [{ label: "Medium", value: "Articles", href: site.links.medium, Icon: BookOpen, note: "Long-form technical writing.", external: true }] : []),
  ];
  return (
    <div className="wrap pt-14 md:pt-20">
      <header className="max-w-3xl">
        <h1 className="font-display text-h1 text-ink">Let&apos;s talk engineering</h1>
        <p className="mt-5 max-w-[58ch] text-lead text-ink-2">
          I&apos;m interested in applied AI, AI systems and LLM infrastructure work: document intelligence, retrieval, inference and the backend systems around them.
        </p>
      </header>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a href={`mailto:${site.links.email}`} className="btn btn-primary">
          <Mail aria-hidden className="size-4" />
          Write an email
        </a>
        <CopyEmail email={site.links.email} />
        <ResumeLink />
      </div>

      <ul className="mt-16 border-t border-rule-strong">
        {channels.map(({ label, value, href, Icon, note, external }) => (
          <li key={label} className="border-b border-rule">
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer me" } : {})}
              className="group grid items-center gap-2 py-6 transition-colors duration-150 hover:bg-surface sm:grid-cols-12 sm:gap-6 sm:px-4"
            >
              <span className="flex items-center gap-3 font-semibold text-ink sm:col-span-3">
                <Icon aria-hidden className="size-4" />
                {label}
              </span>
              <span className="break-all font-mono text-body-sm text-ink sm:col-span-5">
                <span className="link-underline">{value}</span>
              </span>
              <span className="text-body-sm text-ink-2 sm:col-span-4">{note}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-body-sm text-ink-2">Based in {site.location}.</p>
    </div>
  );
}
