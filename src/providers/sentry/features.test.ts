import { describe, expect, it } from "vitest";
import { isSentryLibraryMode, parseSentryFeatures } from "./features.js";

describe("parseSentryFeatures", () => {
  it("parses reactRouter library mode", () => {
    const features = parseSentryFeatures({
      reactRouter: { mode: "library" },
    });
    expect(features?.reactRouter).toMatchObject({ mode: "library" });
  });
});

describe("isSentryLibraryMode", () => {
  it("is true for library mode", () => {
    expect(
      isSentryLibraryMode({
        reactRouter: { mode: "library" },
      }),
    ).toBe(true);
  });

  it("is false for framework mode", () => {
    expect(
      isSentryLibraryMode({
        reactRouter: { mode: "framework" },
      }),
    ).toBe(false);
  });
});
