import type { BowelRecord } from "@lalema/shared";

export type HealthResponse = {
  status: "ok";
  service: "lalema-api";
};

export async function fetchHealth(apiBaseUrl: string): Promise<HealthResponse> {
  const health = await requestJson<HealthResponse>(apiBaseUrl, "/health");
  if (health.status !== "ok" || health.service !== "lalema-api") {
    throw new Error("Health response is invalid");
  }
  return health;
}

export async function fetchRecords(apiBaseUrl: string): Promise<BowelRecord[]> {
  const records = await requestJson<BowelRecord[]>(apiBaseUrl, "/records");
  if (!Array.isArray(records)) {
    throw new Error("Records response is not a list");
  }
  return records;
}

export async function fetchFilteredRecords(apiBaseUrl: string, filters: { userId?: string; deviceId?: string }): Promise<BowelRecord[]> {
  const query: string[] = [];
  if (filters.userId) {
    query.push(`userId=${encodeURIComponent(filters.userId)}`);
  }
  if (filters.deviceId) {
    query.push(`deviceId=${encodeURIComponent(filters.deviceId)}`);
  }
  const suffix = query.length > 0 ? `?${query.join("&")}` : "";
  const records = await requestJson<BowelRecord[]>(apiBaseUrl, `/records${suffix}`);
  if (!Array.isArray(records)) {
    throw new Error("Records response is not a list");
  }
  return records;
}

async function requestJson<T>(apiBaseUrl: string, path: string): Promise<T> {
  const baseUrl = apiBaseUrl.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("API base URL is empty");
  }

  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}
