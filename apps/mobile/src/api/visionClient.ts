import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";

type HealthResponse = {
  status: "ok";
  service: "lalema-api";
};

const visionRequestTimeoutMs = 50_000;

export const analyzePhoto = async (
  request: VisionAnalyzeRequest,
  apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL,
): Promise<VisionAnalyzeResult> => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }

  const response = await fetchWithTimeout(`${apiBaseUrl}/vision/analyze`, {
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

  const uploadUri = await preparePhotoForUpload(photoLocalUri);
  const extension = inferImageExtension(uploadUri);
  const formData = new FormData();
  const fileName = `photo.${extension}`;
  const mimeType = extension.toLowerCase() === "png" ? "image/png" : extension.toLowerCase() === "webp" ? "image/webp" : "image/jpeg";

  if (uploadUri.startsWith("blob:") || uploadUri.startsWith("data:")) {
    const blob = await fetch(uploadUri).then((response) => response.blob());
    formData.append("photo", blob, fileName);
  } else {
    formData.append("photo", {
      uri: uploadUri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob);
  }

  Object.entries(request).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  const response = await fetchWithTimeout(`${apiBaseUrl}/vision/analyze-upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Vision upload analysis failed with status ${response.status}`);
  }

  return (await response.json()) as VisionAnalyzeResult;
};

const fetchWithTimeout = async (url: string, init: RequestInit, timeoutMs = visionRequestTimeoutMs) => {
  const controller = typeof AbortController === "undefined" ? null : new AbortController();
  let timeout: ReturnType<typeof setTimeout> | null = null;

  const timeoutPromise = new Promise<Response>((_, reject) => {
    timeout = setTimeout(() => {
      controller?.abort();
      reject(new Error(`Vision request timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([
      fetch(url, {
        ...init,
        signal: controller?.signal,
      }),
      timeoutPromise,
    ]);
    return response;
  } finally {
    if (timeout) {
      clearTimeout(timeout);
    }
  }
};

const preparePhotoForUpload = async (uri: string) => {
  if (uri.startsWith("blob:") || uri.startsWith("data:")) {
    return uri;
  }

  try {
    const result = await manipulateAsync(uri, [{ resize: { width: 1280 } }], {
      compress: 0.72,
      format: SaveFormat.JPEG,
    });
    return result.uri;
  } catch {
    return uri;
  }
};

const inferImageExtension = (uri: string) => {
  if (uri.startsWith("data:image/png")) {
    return "png";
  }
  if (uri.startsWith("data:image/webp")) {
    return "webp";
  }
  const matched = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  return matched?.[1]?.toLowerCase() || "jpg";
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
