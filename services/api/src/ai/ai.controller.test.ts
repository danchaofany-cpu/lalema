import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../app.module";

describe("AiController", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /ai/daily-copy returns cached daily copy", async () => {
    await request(app.getHttpServer())
      .get("/ai/daily-copy")
      .expect(200)
      .expect(({ body }) => {
        expect(body.provider).toBe("mock-ai");
        expect(body.home.subtitle).toBeTruthy();
        expect(body.trends.lowDataHint).toBeTruthy();
      });
  });

  it("POST /ai/recent-advice returns a non-diagnostic suggestion", async () => {
    await request(app.getHttpServer())
      .post("/ai/recent-advice")
      .send({
        windowDays: 7,
        records: [
          {
            bristolType: 4,
            color: "棕色",
            habits: ["饮水充足"],
            recordedAt: new Date().toISOString(),
            shape: "光滑柔软",
            tendency: "正常",
          },
        ],
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.provider).toBe("mock-ai");
        expect(body.title.length).toBeGreaterThanOrEqual(6);
        expect(body.title.length).toBeLessThanOrEqual(10);
        expect(body.summary.length).toBeGreaterThanOrEqual(20);
        expect(body.summary.length).toBeLessThanOrEqual(35);
        expect(body.action_tags).toHaveLength(2);
        expect(body.action_tags.every((tag: string) => tag.length >= 8 && tag.length <= 15)).toBe(true);
        expect(body.advice).toContain("记录");
        expect(body.todayHint).toContain("记录");
        expect(body.observations.length).toBeGreaterThan(0);
        expect(body.disclaimer).toContain("不做诊断");
      });
  });
});
