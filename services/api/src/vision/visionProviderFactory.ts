import { OpenAiCompatibleClient, readLlmApiKey, readLlmBaseUrl } from "../ai/openAiCompatibleClient";
import { MockVisionProvider } from "./mockVisionProvider";
import { OpenAiVisionProvider } from "./openAiVisionProvider";
import type { VisionProvider } from "./visionProvider";
import { VolcArkResponsesVisionProvider } from "./volcArkResponsesVisionProvider";

export type VisionProviderEnv = {
  ARK_API_KEY?: string;
  ARK_VISION_MODEL?: string;
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_JSON_MODE?: string;
  LLM_VISION_MODEL?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_VISION_MODEL?: string;
  VISION_LLM_API_KEY?: string;
  VISION_LLM_BASE_URL?: string;
  VISION_LLM_JSON_MODE?: string;
  VISION_LLM_MODEL?: string;
  VISION_PROVIDER?: string;
};

const doubaoBaseUrl = "https://ark.cn-beijing.volces.com/api/v3";

export const createVisionProvider = (env: VisionProviderEnv = process.env): VisionProvider => {
  const provider = env.VISION_PROVIDER ?? "mock";

  if (provider === "mock") {
    return new MockVisionProvider();
  }

  if (provider === "openai" || provider === "openai-compatible") {
    const apiKey = readVisionApiKey(env);
    if (!apiKey) {
      throw new Error("VISION_LLM_API_KEY, ARK_API_KEY, LLM_API_KEY, or OPENAI_API_KEY is required when VISION_PROVIDER uses a remote vision model");
    }
    return new OpenAiVisionProvider(
      new OpenAiCompatibleClient({
        apiKey,
        baseUrl: readVisionBaseUrl(env, provider),
        jsonMode: readVisionJsonMode(env),
      }),
      readVisionModel(env, provider),
    );
  }

  if (provider === "doubao") {
    const apiKey = readVisionApiKey(env);
    if (!apiKey) {
      throw new Error("VISION_LLM_API_KEY, ARK_API_KEY, LLM_API_KEY, or OPENAI_API_KEY is required when VISION_PROVIDER uses a remote vision model");
    }
    return new VolcArkResponsesVisionProvider({
      apiKey,
      baseUrl: readVisionBaseUrl(env, provider),
      model: readVisionModel(env, provider),
    });
  }

  throw new Error(`Unsupported VISION_PROVIDER: ${provider}`);
};

const readVisionApiKey = (env: VisionProviderEnv) => env.VISION_LLM_API_KEY ?? env.ARK_API_KEY ?? readLlmApiKey(env);

const readVisionBaseUrl = (env: VisionProviderEnv, provider: string) => {
  if (env.VISION_LLM_BASE_URL) {
    return env.VISION_LLM_BASE_URL;
  }
  if (provider === "doubao") {
    return doubaoBaseUrl;
  }
  return readLlmBaseUrl(env);
};

const readVisionModel = (env: VisionProviderEnv, provider: string) => {
  if (env.VISION_LLM_MODEL) {
    return env.VISION_LLM_MODEL;
  }
  if (provider === "doubao") {
    return env.ARK_VISION_MODEL ?? "doubao-seed-2-0-lite-260428";
  }
  return env.LLM_VISION_MODEL ?? env.OPENAI_VISION_MODEL ?? "gpt-4o-mini";
};

const readVisionJsonMode = (env: VisionProviderEnv) => {
  const value = env.VISION_LLM_JSON_MODE ?? env.LLM_JSON_MODE;
  if (!value) {
    return undefined;
  }
  return value !== "false";
};
