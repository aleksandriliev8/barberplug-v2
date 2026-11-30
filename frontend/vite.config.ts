import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

import { resolveSiteUrl } from "./site-url.ts";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: {
    // The public site's address, fixed at build time (see site-url.ts).
    __SITE_URL__: JSON.stringify(resolveSiteUrl()),
  },
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    // Same origin as production (CloudFront routes /api/* to the backend, ADR-0006),
    // so session and CSRF cookies behave the same in development.
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
});
