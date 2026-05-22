import { describe, expect, it } from "vitest";
import { MockVisionProvider } from "./mockVisionProvider";
import { createVisionProvider } from "./visionProviderFactory";

describe("createVisionProvider", () => {
  it("uses mock provider by default", () => {
    expect(createVisionProvider({})).toBeInstanceOf(MockVisionProvider);
  });

  it("uses mock provider when explicitly configured", () => {
    expect(createVisionProvider({ VISION_PROVIDER: "mock" })).toBeInstanceOf(MockVisionProvider);
  });

  it("throws on unsupported providers", () => {
    expect(() => createVisionProvider({ VISION_PROVIDER: "unknown" })).toThrow("Unsupported VISION_PROVIDER: unknown");
  });
});
