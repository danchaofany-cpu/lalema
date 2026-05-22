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

export const fetchRecords = async (apiBaseUrl?: string): Promise<BowelRecord[]> => {
  const response = await fetch(`${getApiBaseUrl(apiBaseUrl)}/records`);

  if (!response.ok) {
    throw new Error(`Records fetch failed with status ${response.status}`);
  }

  const records = (await response.json()) as BowelRecord[];
  if (!Array.isArray(records)) {
    throw new Error("Records fetch returned an invalid payload");
  }

  return records;
};
