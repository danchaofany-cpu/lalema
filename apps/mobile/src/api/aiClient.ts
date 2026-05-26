import type { DailyCopyResponse, RecentAdviceRequest, RecentAdviceResponse } from "@lalema/shared";

const getApiBaseUrl = (apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL) => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }
  return apiBaseUrl;
};

export const fetchDailyCopy = async (apiBaseUrl?: string): Promise<DailyCopyResponse> => {
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/ai/daily-copy`);
  if (!response.ok) {
    throw new Error(`Daily copy failed with status ${response.status}`);
  }
  return (await response.json()) as DailyCopyResponse;
};

export const fetchRecentAdvice = async (
  request: RecentAdviceRequest,
  apiBaseUrl?: string,
): Promise<RecentAdviceResponse> => {
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/ai/recent-advice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Recent advice failed with status ${response.status}`);
  }

  return (await response.json()) as RecentAdviceResponse;
};
