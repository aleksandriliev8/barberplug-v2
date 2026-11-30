import { defineConfig } from "vitest/config";

import { resolveSiteUrl } from "./site-url.ts";

// Separate from vite.config.ts: the React Router plugin must not run under Vitest.
export default defineConfig({
  define: {
    __SITE_URL__: JSON.stringify(resolveSiteUrl()),
  },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./app/test/setup.ts"],
    include: ["app/**/*.test.{ts,tsx}", "*.test.ts"],
  },
});
