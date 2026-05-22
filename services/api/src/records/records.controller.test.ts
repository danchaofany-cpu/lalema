import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { createManualRecord } from "@lalema/shared";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../app.module";

describe("RecordsController", () => {
  let app: INestApplication;
  let tempDir: string;
  const originalRecordsFile = process.env.LALEMA_RECORDS_FILE;

  beforeAll(async () => {
    tempDir = mkdtempSync(join(tmpdir(), "lalema-records-controller-"));
    process.env.LALEMA_RECORDS_FILE = join(tempDir, "records.json");

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (originalRecordsFile === undefined) {
      delete process.env.LALEMA_RECORDS_FILE;
    } else {
      process.env.LALEMA_RECORDS_FILE = originalRecordsFile;
    }
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("creates, lists, and soft deletes records", async () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00",
      notes: "",
      habits: [],
    });

    await request(app.getHttpServer()).post("/records").send(record).expect(201);

    await request(app.getHttpServer())
      .get("/records")
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(record.id);
      });

    await request(app.getHttpServer())
      .delete(`/records/${record.id}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.deletedAt).not.toBeNull();
      });
  });

  it("filters listed records by user and device", async () => {
    const first = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00",
      notes: "",
      habits: [],
      deviceId: "device_a",
    });
    const second = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T09:00:00",
      notes: "",
      habits: [],
      deviceId: "device_b",
    });

    await request(app.getHttpServer()).post("/records").send(first).expect(201);
    await request(app.getHttpServer()).post("/records").send(second).expect(201);

    await request(app.getHttpServer())
      .get("/records")
      .query({ userId: "guest", deviceId: "device_a" })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(first.id);
      });
  });

  it("rejects records with an invalid Bristol type", async () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00",
      notes: "",
      habits: [],
    });

    await request(app.getHttpServer())
      .post("/records")
      .send({ ...record, bristolType: 9 })
      .expect(400)
      .expect(({ body }) => {
        expect(body.message).toBe("Invalid record payload");
        expect(body.errors).toContain("bristolType must be an integer from 1 to 7");
      });
  });

  it("rejects record updates with an invalid tendency", async () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00",
      notes: "",
      habits: [],
    });

    await request(app.getHttpServer())
      .patch(`/records/${record.id}`)
      .send({ ...record, tendency: "未知" })
      .expect(400)
      .expect(({ body }) => {
        expect(body.message).toBe("Invalid record payload");
        expect(body.errors).toContain("tendency must be a known stool tendency");
      });
  });
});
