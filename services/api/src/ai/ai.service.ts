import { Injectable } from "@nestjs/common";
import { buildTrendWindow, type DailyCopyResponse, type RecentAdviceRequest, type RecentAdviceResponse, type TrendWindowDays } from "@lalema/shared";
import { OpenAiCompatibleClient, readLlmApiKey, readLlmBaseUrl } from "./openAiCompatibleClient";

type RawDailyCopy = Partial<DailyCopyResponse>;
type RawRecentAdvice = Partial<Pick<RecentAdviceResponse, "action_tags" | "summary" | "title">>;

const validWindowDays = new Set<TrendWindowDays>([7, 14, 30]);
const disclaimer = "轻量观察，不做诊断；如果持续不舒服，请结合自身情况及时关注。";
const maxRecentAdviceCacheEntries = 80;
const recentAdviceLimits = {
  actionTagMax: 15,
  actionTagMin: 8,
  actionTags: 2,
  summaryMax: 35,
  summaryMin: 20,
  titleMax: 10,
  titleMin: 6,
  todayHint: 24,
};

@Injectable()
export class AiService {
  private dailyCopyCache = new Map<string, DailyCopyResponse>();
  private recentAdviceCache = new Map<string, RecentAdviceResponse>();

  async getDailyCopy(date = new Date()): Promise<DailyCopyResponse> {
    const dateKey = date.toISOString().slice(0, 10);
    const cached = this.dailyCopyCache.get(dateKey);
    if (cached) {
      return cached;
    }

    const generated = await this.generateDailyCopy(dateKey);
    this.dailyCopyCache.set(dateKey, generated);
    return generated;
  }

  async getRecentAdvice(request: RecentAdviceRequest): Promise<RecentAdviceResponse> {
    const windowDays = normalizeWindowDays(request.windowDays);
    const records = Array.isArray(request.records) ? request.records.slice(0, 90) : [];
    const cacheKey = createRecentAdviceCacheKey(records, windowDays);
    const cached = this.recentAdviceCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const fallback = createFallbackAdvice(records, windowDays);

    if (!this.shouldUseModel()) {
      this.cacheRecentAdvice(cacheKey, fallback);
      return fallback;
    }

    try {
      const client = this.createClient();
      const model = readTextModel();
      const metrics = createAdviceMetrics(records, windowDays);
      const raw = await client.createJsonCompletion<RawRecentAdvice>(model, [
        {
          role: "system",
          content:
            "你是一位现代营养学的健康陪伴助手，名为“便便精灵”。语言松弛、自然、带有温度，拒绝冰冷医疗术语和爹味说教。只根据结构化记录做轻量观察，不诊断疾病，不制造焦虑。必须且只能输出一个合法 JSON 对象，不要包含 markdown 或其他多余文字。",
        },
        {
          role: "user",
          content: JSON.stringify({
            fieldLimits: recentAdviceLimits,
            outputSchema: {
              action_tags: "string[]",
              summary: "string",
              title: "string",
            },
            task:
              "请基于近期数据生成趋势页底部建议卡片文案。必须且只能返回 JSON 字段：title、summary、action_tags。title 必须 6-10 个中文字符；summary 必须 20-35 个中文字符，像贴心朋友的温和总结或安抚；action_tags 必须正好 2 条，每条 8-15 个中文字符，是极简行动建议或状态亮点。不要使用疾病诊断、治疗建议、恐吓、训诫语气。",
            windowDays,
            metrics,
            records,
          }),
        },
      ]);

      const response = {
        generatedAt: new Date().toISOString(),
        provider: readTextProviderId(),
        model,
        windowDays,
        sourceRecordCount: records.length,
        title: normalizeBoundedText(raw.title, fallback.title, recentAdviceLimits.titleMin, recentAdviceLimits.titleMax),
        summary: normalizeBoundedText(raw.summary, fallback.summary, recentAdviceLimits.summaryMin, recentAdviceLimits.summaryMax),
        action_tags: normalizeActionTags(raw.action_tags, fallback.action_tags),
        advice: normalizeBoundedText(raw.summary, fallback.summary, recentAdviceLimits.summaryMin, recentAdviceLimits.summaryMax),
        todayHint: fallback.todayHint,
        observations: normalizeActionTags(raw.action_tags, fallback.action_tags),
        chips: normalizeActionTags(raw.action_tags, fallback.action_tags),
        disclaimer,
      };
      this.cacheRecentAdvice(cacheKey, response);
      return response;
    } catch {
      this.cacheRecentAdvice(cacheKey, fallback);
      return fallback;
    }
  }

  private async generateDailyCopy(dateKey: string): Promise<DailyCopyResponse> {
    if (!this.shouldUseModel()) {
      return createFallbackDailyCopy(dateKey);
    }

    try {
      const client = this.createClient();
      const model = readTextModel();
      const raw = await client.createJsonCompletion<RawDailyCopy>(model, [
        {
          role: "system",
          content:
            "你是轻量健康记录 App「拉了吗」的中文文案助手。文案要现代、温和、可信，不医疗恐吓，不搞笑过度。必须只返回 JSON。",
        },
        {
          role: "user",
          content: JSON.stringify({
            date: dateKey,
            task:
              "生成今天的 App 文案。JSON 字段：home{title,subtitle,emptyState,photoAssistHint}, trends{subtitle,lowDataHint,enoughDataHint}, profile{privacyHint,aiHint}。每句 20 字以内。",
          }),
        },
      ]);

      return mergeDailyCopy(dateKey, raw, model);
    } catch {
      return createFallbackDailyCopy(dateKey);
    }
  }

  private shouldUseModel() {
    const provider = readTextProvider();
    return (provider === "openai" || provider === "openai-compatible" || provider === "deepseek") && Boolean(readTextApiKey());
  }

  private createClient() {
    const apiKey = readTextApiKey();
    if (!apiKey) {
      throw new Error("TEXT_LLM_API_KEY, DEEPSEEK_API_KEY, LLM_API_KEY, or OPENAI_API_KEY is required");
    }
    return new OpenAiCompatibleClient({
      apiKey,
      baseUrl: readTextBaseUrl(),
      jsonMode: readTextJsonMode(),
    });
  }

  private cacheRecentAdvice(cacheKey: string, value: RecentAdviceResponse) {
    if (this.recentAdviceCache.size >= maxRecentAdviceCacheEntries) {
      const firstKey = this.recentAdviceCache.keys().next().value;
      if (firstKey) {
        this.recentAdviceCache.delete(firstKey);
      }
    }
    this.recentAdviceCache.set(cacheKey, value);
  }
}

const readTextApiKey = () => process.env.TEXT_LLM_API_KEY ?? process.env.DEEPSEEK_API_KEY ?? readLlmApiKey();

const readTextProvider = () => process.env.AI_TEXT_PROVIDER ?? process.env.TEXT_LLM_PROVIDER ?? process.env.LLM_PROVIDER ?? "mock";

const readTextProviderId = (): RecentAdviceResponse["provider"] => (readTextProvider() === "deepseek" ? "deepseek" : "openai-compatible");

const readTextBaseUrl = () => process.env.TEXT_LLM_BASE_URL ?? process.env.DEEPSEEK_BASE_URL ?? (readTextProvider() === "deepseek" ? "https://api.deepseek.com" : readLlmBaseUrl());

const readTextModel = () => process.env.TEXT_LLM_MODEL ?? process.env.LLM_TEXT_MODEL ?? process.env.OPENAI_TEXT_MODEL ?? (readTextProvider() === "deepseek" ? "deepseek-chat" : "gpt-4o-mini");

const readTextJsonMode = () => {
  const value = process.env.TEXT_LLM_JSON_MODE ?? process.env.LLM_JSON_MODE;
  if (!value) {
    return undefined;
  }
  return value !== "false";
};

const normalizeWindowDays = (value: unknown): TrendWindowDays => {
  const numeric = Number(value);
  return validWindowDays.has(numeric as TrendWindowDays) ? (numeric as TrendWindowDays) : 7;
};

const createFallbackDailyCopy = (dateKey: string): DailyCopyResponse => {
  const variants = [
    {
      subtitle: "顺手记一下身体信号",
      emptyState: "今天还没有记录，轻轻点一下就好。",
      lowDataHint: "记录还不多，先把变化留住。",
    },
    {
      subtitle: "规律来自每一次小记录",
      emptyState: "还没有留下今天的记录。",
      lowDataHint: "再记录几天，规律会更清楚。",
    },
    {
      subtitle: "低压力观察身体变化",
      emptyState: "今天可以先记一条简单记录。",
      lowDataHint: "不用着急，连续记录更有参考。",
    },
  ];
  const variant = variants[Math.abs(hash(dateKey)) % variants.length] ?? variants[0]!;

  return {
    date: dateKey,
    provider: "mock-ai",
    model: "daily-copy-v1",
    home: {
      title: "今日",
      subtitle: variant.subtitle,
      emptyState: variant.emptyState,
      photoAssistHint: "拍照辅助填写，保存前可修改。",
    },
    trends: {
      subtitle: "最近有没有变化",
      lowDataHint: variant.lowDataHint,
      enoughDataHint: "看看类型、颜色和时段有没有变化。",
    },
    profile: {
      privacyHint: "记录默认保存在本机。",
      aiHint: "AI 只辅助填写，不替代判断。",
    },
  };
};

const mergeDailyCopy = (dateKey: string, raw: RawDailyCopy, model: string): DailyCopyResponse => {
  const fallback = createFallbackDailyCopy(dateKey);
  return {
    date: dateKey,
    provider: "openai-compatible",
    model,
    home: {
      title: normalizeText(raw.home?.title, fallback.home.title, 12),
      subtitle: normalizeText(raw.home?.subtitle, fallback.home.subtitle, 24),
      emptyState: normalizeText(raw.home?.emptyState, fallback.home.emptyState, 28),
      photoAssistHint: normalizeText(raw.home?.photoAssistHint, fallback.home.photoAssistHint, 28),
    },
    trends: {
      subtitle: normalizeText(raw.trends?.subtitle, fallback.trends.subtitle, 24),
      lowDataHint: normalizeText(raw.trends?.lowDataHint, fallback.trends.lowDataHint, 32),
      enoughDataHint: normalizeText(raw.trends?.enoughDataHint, fallback.trends.enoughDataHint, 32),
    },
    profile: {
      privacyHint: normalizeText(raw.profile?.privacyHint, fallback.profile.privacyHint, 28),
      aiHint: normalizeText(raw.profile?.aiHint, fallback.profile.aiHint, 28),
    },
  };
};

const createFallbackAdvice = (records: RecentAdviceRequest["records"], windowDays: TrendWindowDays): RecentAdviceResponse => {
  const metrics = createAdviceMetrics(records, windowDays);

  const summary =
    records.length < 5
      ? "身体信号还在积累，先轻轻记录几天就好呀。"
      : "身体状态有迹可循，这两天先把饮水和纤维照顾好。";
  const actionTags = records.length < 5
    ? ["顺手记录身体信号", "先别急着判断趋势"]
    : ["多摄入高纤维果蔬", "保持规律作息节奏"];

  const todayHint = metrics.todayCount > 0
    ? `今天记录${metrics.todayCount}次，趋势已更新。`
    : records.length < 5
      ? "今天还没记，顺手留一条。"
      : "今天记录后，趋势会更准。";

  return {
    generatedAt: new Date().toISOString(),
    provider: "mock-ai",
    model: "recent-advice-v1",
    windowDays,
    sourceRecordCount: records.length,
    title: records.length < 5 ? "记录还在积累" : "近期状态平稳",
    summary,
    action_tags: actionTags,
    advice: summary,
    todayHint,
    observations: actionTags,
    chips: actionTags,
    disclaimer,
  };
};

const createRecentAdviceCacheKey = (records: RecentAdviceRequest["records"], windowDays: TrendWindowDays) =>
  JSON.stringify({
    date: new Date().toISOString().slice(0, 10),
    windowDays,
    records: records.map((record) => ({
      bristolType: record.bristolType,
      color: record.color,
      habits: record.habits,
      recordedAt: record.recordedAt,
      shape: record.shape,
      tendency: record.tendency,
    })),
  });

const createAdviceMetrics = (records: RecentAdviceRequest["records"], windowDays: TrendWindowDays) => {
  const trendRecords = records.map((record, index) => ({
    ...record,
    id: `advice_${index}`,
    userId: "guest",
    inputType: "manual" as const,
    confidence: 1,
    aiExplanation: "",
    userEdited: true,
    photoLocalUri: null,
    photoRemoteKey: null,
    photoRetention: "no_upload" as const,
    notes: "",
    deviceId: "guest-device",
    syncStatus: "pending" as const,
    lastSyncedAt: null,
    createdAt: record.recordedAt,
    updatedAt: record.recordedAt,
    deletedAt: null,
  }));
  const trends = buildTrendWindow(trendRecords, windowDays);
  const todayKey = new Date().toDateString();
  const todayCount = records.filter((record) => new Date(record.recordedAt).toDateString() === todayKey).length;
  const topType = (Object.entries(trends.bristolDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "4") as string;
  const topTendency = Object.entries(trends.tendencyDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "正常";

  return {
    windowDays,
    total: trends.total,
    todayCount,
    summary: trends.summary,
    topType,
    topTendency,
    bristolDistribution: trends.bristolDistribution,
    tendencyDistribution: trends.tendencyDistribution,
    timeOfDayDistribution: trends.timeOfDayDistribution,
  };
};

const normalizeBoundedText = (value: unknown, fallback: string, minLength: number, maxLength: number) => {
  if (typeof value !== "string") {
    return fallback;
  }
  const text = value.trim();
  if (text.length < minLength) {
    return fallback;
  }
  return text.slice(0, maxLength);
};

const normalizeText = (value: unknown, fallback: string, maxLength: number) => {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }
  return value.trim().slice(0, maxLength);
};

const normalizeActionTags = (value: unknown, fallback: string[]) => {
  if (!Array.isArray(value)) {
    return fallback;
  }
  const tags = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length >= recentAdviceLimits.actionTagMin)
    .map((item) => item.slice(0, recentAdviceLimits.actionTagMax))
    .slice(0, recentAdviceLimits.actionTags);
  return tags.length === recentAdviceLimits.actionTags ? tags : fallback;
};

const hash = (value: string) => {
  return value.split("").reduce((result, char) => result + char.charCodeAt(0), 0);
};
