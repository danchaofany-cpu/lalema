import type { BowelRecord } from "@lalema/shared";

const getApiBaseUrl = (apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL) => {
  if (!apiBaseUrl) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
  }
  return apiBaseUrl;
};

export const uploadRecord = async (record: BowelRecord, apiBaseUrl?: string): Promise<BowelRecord> => {
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/records`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(record),
  });

  if (!response.ok) {
    throw new Error(`Record upload failed with status ${response.status}`);
  }

  return (await response.json()) as BowelRecord;
};

type FetchRecordsOptions = {
  apiBaseUrl?: string;
  userId?: string;
  deviceId?: string;
};

export const fetchRecords = async (options: FetchRecordsOptions = {}): Promise<BowelRecord[]> => {
  const query: string[] = [];
  if (options.userId) {
    query.push(`userId=${encodeURIComponent(options.userId)}`);
  }
  if (options.deviceId) {
    query.push(`deviceId=${encodeURIComponent(options.deviceId)}`);
  }
  const queryString = query.join("&");
  const url = `${getApiBaseUrl(options.apiBaseUrl)}/records${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Records fetch failed with status ${response.status}`);
  }

  const records = (await response.json()) as BowelRecord[];
  if (!Array.isArray(records)) {
    throw new Error("Records fetch returned an invalid payload");
  }

  return records;
};
