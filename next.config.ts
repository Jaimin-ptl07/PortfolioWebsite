import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { site } from "./src/config/site";

/*
 * Whether the resume PDF exists is decided here, at build time, and inlined
 * into the bundle. Checking the filesystem while rendering does not work on
 * Cloudflare Workers, where /public is served as static assets and is not
 * readable through fs.
 */
const resumeAvailable = existsSync(join(process.cwd(), "public", site.resume.path));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    RESUME_AVAILABLE: resumeAvailable ? "1" : "0",
  },
};

export default nextConfig;
