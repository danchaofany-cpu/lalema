import type { DailyCopyResponse, RecentAdviceRequest, RecentAdviceResponse } from "@lalema/shared";

const recentAdviceCache = new Map<string, Promise<RecentAdviceResponse>>();

const getApiBaseUrl = (apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL) => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }
  return apiBaseUrl;
};

const buildRecentAdviceCacheKey = (request: RecentAdviceRequest, apiBaseUrl?: string) =>
  JSON.stringify({
    apiBaseUrl: getApiBaseUrl(apiBaseUrl),
    date: new Date().toISOString().slice(0, 10),
    windowDays: request.windowDays ?? 7,
    records: request.records.map((record) => ({
      bristolType: record.bristolType,
      color: record.color,
      habits: record.habits,
      recordedAt: record.recordedAt,
      shape: record.shape,
      tendency: record.tendency,
    })),
  });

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
  const cacheKey = buildRecentAdviceCacheKey(request, apiBaseUrl);
  const cached = recentAdviceCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const promise = fetch(`${getApiBaseUrl(apiBaseUrl)}/ai/recent-advice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  }).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Recent advice failed with status ${response.status}`);
    }

    return (await response.json()) as RecentAdviceResponse;
  });

  recentAdviceCache.set(cacheKey, promise);
  try {
    return await promise;
  } catch (error) {
    recentAdviceCache.delete(cacheKey);
    throw error;
  }
};
