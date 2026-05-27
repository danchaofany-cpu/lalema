import { Body, Controller, Get, Inject, Post, Query } from "@nestjs/common";
import type { AppVersionResponse, FeedbackRequest, FeedbackResponse } from "@lalema/shared";
import { AppService } from "./app.service";

@Controller("app")
export class AppController {
  constructor(@Inject(AppService) private readonly appService: AppService) {}

  @Get("version")
  version(@Query("currentVersion") currentVersion?: string): AppVersionResponse {
    return this.appService.getVersion(currentVersion);
  }

  @Post("feedback")
  feedback(@Body() body: FeedbackRequest): Promise<FeedbackResponse> {
    return this.appService.submitFeedback(body);
  }
}
