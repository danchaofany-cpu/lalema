import type { BowelRecord } from "./records";
import type { TrendWindowDays } from "./trends";

export type AiProviderId = "mock-ai" | "openai-compatible" | "deepseek";

export type DailyCopyResponse = {
  date: string;
  provider: AiProviderId;
  model: string;
  home: {
    title: string;
    subtitle: string;
    emptyState: string;
    photoAssistHint: string;
  };
  trends: {
    subtitle: string;
    lowDataHint: string;
    enoughDataHint: string;
  };
  profile: {
    privacyHint: string;
    aiHint: string;
  };
};

export type RecentAdviceRecord = Pick<
  BowelRecord,
  "bristolType" | "color" | "habits" | "recordedAt" | "shape" | "tendency"
>;

export type RecentAdviceRequest = {
  records: RecentAdviceRecord[];
  windowDays?: TrendWindowDays;
};

export type RecentAdviceResponse = {
  generatedAt: string;
  provider: AiProviderId;
  model: string;
  windowDays: TrendWindowDays;
  sourceRecordCount: number;
  title: string;
  summary: string;
  action_tags: string[];
  advice: string;
  todayHint: string;
  observations: string[];
  chips: string[];
  disclaimer: string;
};
