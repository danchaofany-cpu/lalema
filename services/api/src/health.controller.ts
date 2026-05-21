import { Controller, Get } from "@nestjs/common";

export type HealthResponse = {
  status: "ok";
  service: "lalema-api";
};

@Controller("health")
export class HealthController {
  @Get()
  health(): HealthResponse {
    return {
      status: "ok",
      service: "lalema-api",
    };
  }
}
