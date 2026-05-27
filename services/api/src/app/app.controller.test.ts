import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../app.module";

describe("AppController", () => {
  let app: INestApplication;
  let tempDir: string;
  let previousFeedbackFile: string | undefined;

  beforeAll(async () => {
    tempDir = await mkdtemp(join(tmpdir(), "lalema-feedback-"));
    previousFeedbackFile = process.env.FEEDBACK_FILE;
    process.env.FEEDBACK_FILE = join(tempDir, "feedback.json");

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (previousFeedbackFile === undefined) {
      delete process.env.FEEDBACK_FILE;
    } else {
      process.env.FEEDBACK_FILE = previousFeedbackFile;
    }
    await rm(tempDir, { force: true, recursive: true });
  });

  it("GET /app/version reports update state", async () => {
    const previousLatest = process.env.APP_LATEST_VERSION;
    process.env.APP_LATEST_VERSION = "0.1.1";

    await request(app.getHttpServer())
      .get("/app/version")
      .query({ currentVersion: "0.1.0" })
      .expect(200)
      .expect(({ body }) => {
        expect(body.currentVersion).toBe("0.1.0");
        expect(body.latestVersion).toBe("0.1.1");
        expect(body.updateAvailable).toBe(true);
        expect(body.forceUpdate).toBe(false);
      });

    if (previousLatest === undefined) {
      delete process.env.APP_LATEST_VERSION;
    } else {
      process.env.APP_LATEST_VERSION = previousLatest;
    }
  });

  it("POST /app/feedback stores a feedback entry", async () => {
    await request(app.getHttpServer())
      .post("/app/feedback")
      .send({
        appVersion: "0.1.0",
        deviceId: "device_1",
        message: "希望增加反馈提交",
        page: "profile",
        platform: "web",
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.status).toBe("received");
        expect(body.id).toMatch(/^feedback_/);
      });

    const content = await readFile(process.env.FEEDBACK_FILE as string, "utf-8");
    expect(content).toContain("希望增加反馈提交");
    expect(content).toContain("device_1");
  });

  it("POST /app/feedback rejects empty feedback", async () => {
    await request(app.getHttpServer()).post("/app/feedback").send({ message: "   " }).expect(400);
  });
});
