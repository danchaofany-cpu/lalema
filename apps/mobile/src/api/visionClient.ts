import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";

export const analyzePhoto = async (
  request: VisionAnalyzeRequest,
  apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL,
): Promise<VisionAnalyzeResult> => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }

  const response = await fetch(`${apiBaseUrl}/vision/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Vision analysis failed with status ${response.status}`);
  }

  return (await response.json()) as VisionAnalyzeResult;
};
