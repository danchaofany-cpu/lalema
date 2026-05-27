type ChatMessage =
  | {
      role: "system";
      content: string;
    }
  | {
      role: "user";
      content:
        | string
        | Array<
            | {
                type: "text";
                text: string;
              }
            | {
                type: "image_url";
                image_url: {
                  url: string;
                };
              }
          >;
    };

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export type OpenAiCompatibleClientOptions = {
  apiKey: string;
  baseUrl?: string;
  jsonMode?: boolean;
};

export class OpenAiCompatibleClient {
  private readonly baseUrl: string;

  constructor(private readonly options: OpenAiCompatibleClientOptions) {
    this.baseUrl = (options.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "");
  }

  async createJsonCompletion<T>(model: string, messages: ChatMessage[], timeoutMs = 30_000): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const body: Record<string, unknown> = {
        model,
        messages,
        temperature: 0.25,
      };

      if (this.options.jsonMode !== false) {
        body.response_format = { type: "json_object" };
      }

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.options.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(`LLM request failed with status ${response.status}${detail ? `: ${detail.slice(0, 240)}` : ""}`);
      }

      const payload = (await response.json()) as ChatCompletionResponse;
      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("LLM response missing message content");
      }

      return parseJsonObject<T>(content);
    } finally {
      clearTimeout(timeout);
    }
  }
}

export const parseJsonObject = <T>(content: string): T => {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("LLM response is not JSON");
    }
    return JSON.parse(trimmed.slice(start, end + 1)) as T;
  }
};

type LlmEnv = Record<string, string | undefined>;

export const readLlmApiKey = (env: LlmEnv = process.env) => env.LLM_API_KEY ?? env.OPENAI_API_KEY;

export const readLlmBaseUrl = (env: LlmEnv = process.env) => env.LLM_BASE_URL ?? env.OPENAI_BASE_URL;
