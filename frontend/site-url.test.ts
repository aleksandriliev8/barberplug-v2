import { describe, expect, it } from "vitest";

import { resolveSiteUrl } from "./site-url.ts";

describe("resolveSiteUrl", () => {
  it("uses the placeholder until SITE_URL is set", () => {
    expect(resolveSiteUrl("")).toBe("https://barberplug.example");
  });

  it("keeps only the origin, so paths join without double slashes", () => {
    expect(resolveSiteUrl("https://barberplug.bg/")).toBe("https://barberplug.bg");
  });

  it("refuses plain http", () => {
    expect(() => resolveSiteUrl("http://barberplug.bg")).toThrow(/https/);
  });
});
