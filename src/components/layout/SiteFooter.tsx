import Link from "next/link";
import { nav, site } from "@/config/site";
import { SocialLinks, ResumeLink } from "@/components/ui/Links";
import { EvidenceKey } from "@/components/ui/Evidence";

export function SiteFooter() {
  return (
    <footer className="render-late mt-24 border-t border-rule [--h:1000px] md:mt-32 md:[--h:490px] xl:[--h:450px]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-h3 text-ink">{site.name}</p>
          <p className="mt-2 max-w-sm text-body-sm text-ink-2">
            Applied AI engineer building document intelligence, knowledge pipelines and LLM inference infrastructure. Based in {site.location}.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="text-body-sm">
            <li>
              <Link href="/" className="inline-flex min-h-9 items-center text-ink-2 hover:text-ink">
                <span className="link-underline">Home</span>
              </Link>
            </li>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-9 items-center text-ink-2 hover:text-ink">
                  <span className="link-underline">{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4 md:col-span-4">
          <SocialLinks className="flex-col !items-start !gap-y-0" />
          <ResumeLink variant="text" />
        </div>
      </div>
      <div className="wrap pb-10">
        <div className="border-t border-rule pt-8">
          <p className="text-body-sm text-ink-2">Every figure on this site is labelled with how it was measured.</p>
          <EvidenceKey className="mt-4" />
        </div>
      </div>
    </footer>
  );
}
