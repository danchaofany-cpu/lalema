import { OpenAiCompatibleClient, readLlmApiKey, readLlmBaseUrl } from "../ai/openAiCompatibleClient";
import { MockVisionProvider } from "./mockVisionProvider";
import { OpenAiVisionProvider } from "./openAiVisionProvider";
import type { VisionProvider } from "./visionProvider";

export type VisionProviderEnv = {
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_VISION_MODEL?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_VISION_MODEL?: string;
  VISION_PROVIDER?: string;
};

export const createVisionProvider = (env: VisionProviderEnv = process.env): VisionProvider => {
  const provider = env.VISION_PROVIDER ?? "mock";

  if (provider === "mock") {
    return new MockVisionProvider();
  }

  if (provider === "openai" || provider === "openai-compatible") {
    const apiKey = readLlmApiKey(env);
    if (!apiKey) {
      throw new Error("LLM_API_KEY or OPENAI_API_KEY is required when VISION_PROVIDER=openai-compatible");
    }
    return new OpenAiVisionProvider(
      new OpenAiCompatibleClient({
        apiKey,
        baseUrl: readLlmBaseUrl(env),
      }),
      env.LLM_VISION_MODEL ?? env.OPENAI_VISION_MODEL ?? "gpt-4o-mini",
    );
  }

  throw new Error(`Unsupported VISION_PROVIDER: ${provider}`);
};
