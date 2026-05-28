import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";
import { VisionService } from "./vision.service";
import { VISION_PROVIDER_TOKEN, type VisionProvider } from "./visionProvider";

const failingProvider: VisionProvider = {
  analyze: async () => {
    throw new Error("remote model unavailable");
  },
};

const createUpload = (): Express.Multer.File =>
  ({
    buffer: Buffer.from("fake-image"),
    originalname: "photo.jpg",
    mimetype: "image/jpeg",
  }) as Express.Multer.File;

describe("VisionService", () => {
  it("returns a structured fallback when direct analysis fails", async () => {
    const service = await createService(failingProvider);

    const result = await service.analyze({
      recordId: "record_failed",
      photoLocalUri: "file:///photo.jpg",
    });

    expect(result.provider).toBe("fallback-vision");
    expect(result.recordId).toBe("record_failed");
    expect(result.failureReason).toBe("service_unavailable");
    expect(result.confidence).toBe(0);
    expect(result.explanation).toContain("手动选择");
  });

  it("returns a structured fallback when upload analysis fails", async () => {
    const service = await createService(failingProvider);

    const result = await service.analyzeUploadedFile(createUpload(), {
      recordId: "upload_failed",
    });

    expect(result.provider).toBe("fallback-vision");
    expect(result.recordId).toBe("upload_failed");
    expect(result.failureReason).toBe("service_unavailable");
    expect(result.photoRemoteKey).toBeNull();
  });
});

const createService = async (provider: VisionProvider) => {
  const moduleRef = await Test.createTestingModule({
    providers: [
      VisionService,
      {
        provide: VISION_PROVIDER_TOKEN,
        useValue: provider,
      },
    ],
  }).compile();

  return moduleRef.get(VisionService);
};
