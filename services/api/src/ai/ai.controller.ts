import { Body, Controller, Get, Inject, Post } from "@nestjs/common";
import type { DailyCopyResponse, RecentAdviceRequest, RecentAdviceResponse } from "@lalema/shared";
import { AiService } from "./ai.service";

@Controller("ai")
export class AiController {
  constructor(@Inject(AiService) private readonly aiService: AiService) {}

  @Get("daily-copy")
  dailyCopy(): Promise<DailyCopyResponse> {
    return this.aiService.getDailyCopy();
  }

  @Post("recent-advice")
  recentAdvice(@Body() body: RecentAdviceRequest): Promise<RecentAdviceResponse> {
    return this.aiService.getRecentAdvice(body);
  }
}
