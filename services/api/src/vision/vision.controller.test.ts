import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../app.module";

describe("VisionController", () => {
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

  it("POST /vision/analyze returns a mock analysis", async () => {
    await request(app.getHttpServer())
      .post("/vision/analyze")
      .send({ recordId: "record_1", photoLocalUri: "file:///tmp/photo.jpg" })
      .expect(201)
      .expect(({ body }) => {
        expect(body.provider).toBe("mock-vision");
        expect(body.recordId).toBe("record_1");
        expect(body.explanation).toContain("AI 初步判断");
      });
  });

  it("POST /vision/analyze-upload stores a local upload and returns a remote key", async () => {
    await request(app.getHttpServer())
      .post("/vision/analyze-upload")
      .field("recordId", "record_upload_1")
      .attach("photo", Buffer.from("fake-image"), {
        filename: "photo.jpg",
        contentType: "image/jpeg",
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.provider).toBe("mock-vision");
        expect(body.recordId).toBe("record_upload_1");
        expect(body.photoRemoteKey).toContain("local/");
      });
  });
});
