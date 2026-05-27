import { describe, expect, it } from "vitest";
import { MockVisionProvider } from "./mockVisionProvider";
import { OpenAiVisionProvider } from "./openAiVisionProvider";
import { createVisionProvider } from "./visionProviderFactory";
import { VolcArkResponsesVisionProvider } from "./volcArkResponsesVisionProvider";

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

  it("creates OpenAI-compatible provider when configured with a server key", () => {
    expect(
      createVisionProvider({
        VISION_LLM_API_KEY: "server-key",
        VISION_PROVIDER: "openai-compatible",
      }),
    ).toBeInstanceOf(OpenAiVisionProvider);
  });

  it("requires a server key for OpenAI-compatible provider", () => {
    expect(() => createVisionProvider({ VISION_PROVIDER: "openai-compatible" })).toThrow("VISION_LLM_API_KEY");
  });

  it("uses Doubao Ark responses provider", () => {
    expect(
      createVisionProvider({
        ARK_API_KEY: "ark-key",
        VISION_PROVIDER: "doubao",
      }),
    ).toBeInstanceOf(VolcArkResponsesVisionProvider);
  });
});
