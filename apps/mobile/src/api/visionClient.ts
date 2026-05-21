import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";

type HealthResponse = {
  status: "ok";
  service: "lalema-api";
};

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

export const analyzeUploadedPhoto = async (
  photoLocalUri: string,
  request: Omit<VisionAnalyzeRequest, "photoLocalUri"> = {},
  apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL,
): Promise<VisionAnalyzeResult> => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }

  const extension = photoLocalUri.split(".").pop()?.split("?")[0] || "jpg";
  const formData = new FormData();
  formData.append("photo", {
    uri: photoLocalUri,
    name: `photo.${extension}`,
    type: extension.toLowerCase() === "png" ? "image/png" : "image/jpeg",
  } as unknown as Blob);

  Object.entries(request).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  const response = await fetch(`${apiBaseUrl}/vision/analyze-upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Vision upload analysis failed with status ${response.status}`);
  }

  return (await response.json()) as VisionAnalyzeResult;
};

export const getApiHealth = async (apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL): Promise<HealthResponse> => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }

  const response = await fetch(`${apiBaseUrl}/health`);
  if (!response.ok) {
    throw new Error(`API health failed with status ${response.status}`);
  }

  return (await response.json()) as HealthResponse;
};
