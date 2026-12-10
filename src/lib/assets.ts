/**
 * True when the configured resume PDF exists in /public. Decided at build time
 * in next.config.ts (RESUME_AVAILABLE), because Cloudflare Workers cannot read
 * /public through the filesystem at request time.
 */
export function resumeAvailable() {
  return process.env.RESUME_AVAILABLE === "1";
}
