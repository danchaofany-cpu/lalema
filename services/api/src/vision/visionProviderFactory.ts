import { MockVisionProvider } from "./mockVisionProvider";
import type { VisionProvider } from "./visionProvider";

export type VisionProviderEnv = {
  VISION_PROVIDER?: string;
};

export const createVisionProvider = (env: VisionProviderEnv = process.env): VisionProvider => {
  const provider = env.VISION_PROVIDER ?? "mock";

  if (provider === "mock") {
    return new MockVisionProvider();
  }

  throw new Error(`Unsupported VISION_PROVIDER: ${provider}`);
};
