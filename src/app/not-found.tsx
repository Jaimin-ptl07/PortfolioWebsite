import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-32">
      <p className="font-mono text-label text-ink-3">404</p>
      <h1 className="mt-3 font-display text-h1 text-ink">This page doesn&apos;t exist.</h1>
      <p className="mt-4 max-w-[50ch] text-ink-2">The link may be out of date. The case studies and notes are all listed from the pages below.</p>
      <div className="mt-8 flex flex-wrap gap-4 text-body-sm">
        <Link href="/work" className="link-accent inline-flex min-h-9 items-center">Work</Link>
        <Link href="/notes" className="link-accent inline-flex min-h-9 items-center">Notes</Link>
        <Link href="/" className="link-accent inline-flex min-h-9 items-center">Home</Link>
      </div>
    </div>
  );
}
