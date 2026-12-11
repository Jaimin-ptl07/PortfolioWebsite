"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One observer for the whole site. Anything marked `data-reveal` gets
 * `data-inview` the first time it enters the viewport, and CSS draws it.
 * Server components can therefore animate in without becoming client
 * components.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-inview", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );
    // Tells the boot script's failsafe that reveals are being handled.
    document.documentElement.dataset.revealReady = "";
    let queued = false;
    const scan = () => {
      queued = false;
      document.querySelectorAll("[data-reveal]:not([data-inview])").forEach((el) => io.observe(el));
    };
    scan();
    // Content added later (filters, disclosures) is picked up on the next frame.
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(scan);
    });
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
