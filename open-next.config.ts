import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext Cloudflare adapter config — required for `npx opennextjs-cloudflare build`.
 * Every route in this app is statically prerendered (no ISR/cache overrides needed),
 * so the default config (worker + static assets binding) is all we need.
 */
export default defineCloudflareConfig();
