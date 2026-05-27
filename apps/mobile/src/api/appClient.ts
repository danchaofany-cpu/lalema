import type { AppVersionResponse, FeedbackRequest, FeedbackResponse } from "@lalema/shared";

const defaultApiBaseUrl = "https://lalema.onrender.com";

const getApiBaseUrl = (apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL) => {
  return apiBaseUrl || defaultApiBaseUrl;
};

export const fetchAppVersion = async (currentVersion: string, apiBaseUrl?: string): Promise<AppVersionResponse> => {
  const query = `currentVersion=${encodeURIComponent(currentVersion)}`;
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/app/version?${query}`);
  if (!response.ok) {
    throw new Error(`Version check failed with status ${response.status}`);
  }
  return (await response.json()) as AppVersionResponse;
};

export const submitFeedback = async (request: FeedbackRequest, apiBaseUrl?: string): Promise<FeedbackResponse> => {
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/app/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Feedback submit failed with status ${response.status}`);
  }

  return (await response.json()) as FeedbackResponse;
};
