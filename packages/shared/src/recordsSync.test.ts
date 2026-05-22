import { describe, expect, it } from "vitest";
import { createManualRecord, type BowelRecord } from "./records";
import { mergeBowelRecords } from "./recordsSync";

const recordWith = (overrides: Partial<BowelRecord>): BowelRecord => ({
  ...createManualRecord({
    bristolType: 4,
    color: "棕色",
    recordedAt: "2026-05-21T08:00:00.000Z",
    notes: "",
    habits: [],
  }),
  ...overrides,
});

describe("mergeBowelRecords", () => {
  it("merges unique local and remote records", () => {
    const local = recordWith({ id: "local_1" });
    const remote = recordWith({ id: "remote_1" });

    expect(mergeBowelRecords([local], [remote]).map((record) => record.id)).toEqual(["local_1", "remote_1"]);
  });

  it("keeps the record with the newer updatedAt for matching ids", () => {
    const local = recordWith({ id: "same", notes: "local", updatedAt: "2026-05-21T08:00:00.000Z" });
    const remote = recordWith({ id: "same", notes: "remote", updatedAt: "2026-05-21T09:00:00.000Z" });

    const [merged] = mergeBowelRecords([local], [remote]);
    expect(merged?.notes).toBe("remote");
  });

  it("keeps the remote record when updatedAt timestamps are equal", () => {
    const updatedAt = "2026-05-21T08:00:00.000Z";
    const local = recordWith({ id: "same", notes: "local", updatedAt });
    const remote = recordWith({ id: "same", notes: "remote", updatedAt });

    const [merged] = mergeBowelRecords([local], [remote]);
    expect(merged?.notes).toBe("remote");
  });

  it("sorts merged records by recordedAt descending", () => {
    const older = recordWith({ id: "older", recordedAt: "2026-05-20T08:00:00.000Z" });
    const newer = recordWith({ id: "newer", recordedAt: "2026-05-21T08:00:00.000Z" });

    expect(mergeBowelRecords([older], [newer]).map((record) => record.id)).toEqual(["newer", "older"]);
  });
});
