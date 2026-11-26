import { describe, expect, it } from "vitest";
import { UnverifiedSourceSchema, VerificationTag } from "./verification.js";

describe("VerificationTag", () => {
  it("includes NO_VERIFICADO for community RNG profiles", () => {
    expect(VerificationTag.parse("NO_VERIFICADO")).toBe("NO_VERIFICADO");
  });

  it("requires source + consultedAt for unverified profiles", () => {
    const parsed = UnverifiedSourceSchema.parse({
      tag: "NO_VERIFICADO",
      source: "https://example.com/charm-odds",
      consultedAt: "2026-11-26",
      notes: "Community calculator; not from mhdb",
    });
    expect(parsed.tag).toBe("NO_VERIFICADO");
  });
});
