import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/config/site";

/*
 * Default social card (LinkedIn, X, Slack, WhatsApp ...). Also used for
 * twitter:image. The route is static, so this renders once at build time.
 *
 * Colours mirror the light-theme tokens in globals.css; fonts are static TTF
 * cuts of the site's typefaces (Newsreader, Geist, JetBrains Mono, all OFL)
 * kept in /assets/fonts, because next/og cannot read next/font or woff2.
 */

export const alt = `${site.name}, ${site.title.replace(" | ", " and ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const c = {
  paper: "#f3f4f1",
  raised: "#fafbf9",
  ink: "#1b1e22",
  graphite: "#5a6068",
  rule: "#d8dbd6",
  ruleStrong: "#b9bdb7",
  signal: "#1e49f0",
  signalWash: "#e3e8fd",
  grid: "rgba(27, 30, 34, 0.055)",
};

const role = site.title.replace(" | ", "  ·  ");
const focus = ["RAG", "Agentic AI", "Distributed Systems", "Backend"];

/** The favicon mark (src/app/icon.svg), drawn larger. */
const mark =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#1b1e22"/><rect x="6" y="9" width="7" height="14" rx="1.5" fill="none" stroke="#f3f4f1" stroke-width="1.6"/><path d="M13 16h6" stroke="#f3f4f1" stroke-width="1.6"/><rect x="19" y="12" width="7" height="8" rx="1.5" fill="#6f8cff"/></svg>',
  );

type Font = { name: string; data: Buffer; weight: 400 | 500; style: "normal" | "italic" };

/** Load the site fonts; fall back to built-in fonts if any file is missing. */
async function loadFonts(): Promise<Font[]> {
  const dir = join(process.cwd(), "assets/fonts");
  const files: [string, string, Font["weight"], Font["style"]][] = [
    ["Newsreader", "Newsreader-Regular.ttf", 400, "normal"],
    ["Newsreader", "Newsreader-Italic.ttf", 400, "italic"],
    ["Geist", "Geist-Medium.ttf", 500, "normal"],
    ["JetBrains Mono", "JetBrainsMono-Medium.ttf", 500, "normal"],
  ];
  try {
    return await Promise.all(
      files.map(async ([name, file, weight, style]) => ({ name, data: await readFile(join(dir, file)), weight, style })),
    );
  } catch {
    return [];
  }
}

export default async function OpenGraphImage() {
  const fonts = await loadFonts();
  const serif = "Newsreader, serif";
  const sans = "Geist, sans-serif";
  const mono = "JetBrains Mono, monospace";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px 56px",
          background: c.paper,
          backgroundImage: `linear-gradient(${c.grid} 1px, transparent 1px), linear-gradient(90deg, ${c.grid} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          color: c.ink,
          fontFamily: sans,
        }}
      >
        {/* Kicker */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: mono, fontSize: 22, letterSpacing: 3, color: c.graphite }}>
            <div style={{ display: "flex", width: 12, height: 12, background: c.signal, borderRadius: 2 }} />
            {`PORTFOLIO  ·  ${site.name.toUpperCase()}`}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={mark} width={56} height={56} />
        </div>

        {/* Role and headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: c.ink }}>
            <div style={{ display: "flex", width: 36, height: 3, background: c.signal }} />
            {role}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: serif, fontSize: 92, lineHeight: 1.02, letterSpacing: -1.5 }}>
            <div style={{ display: "flex" }}>
              Building&nbsp;<span style={{ fontStyle: "italic", color: c.signal }}>production-grade</span>
            </div>
            <div style={{ display: "flex" }}>AI systems.</div>
          </div>
        </div>

        {/* Focus areas, drawn as connected pipeline nodes like the site's diagrams */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", height: 1, background: c.rule }} />
          <div style={{ display: "flex", alignItems: "center" }}>
            {focus.map((label, i) => (
              <div key={label} style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    padding: "10px 18px",
                    fontFamily: mono,
                    fontSize: 21,
                    border: `2px solid ${i === 0 ? c.signal : c.ruleStrong}`,
                    background: i === 0 ? c.signalWash : c.raised,
                    color: c.ink,
                    borderRadius: 6,
                  }}
                >
                  {label}
                </div>
                {i < focus.length - 1 && <div style={{ display: "flex", width: 22, height: 2, background: c.ruleStrong }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
