import { describe, expect, it } from "vitest";
import { createManualRecord, type BowelRecord } from "./records";
import { mergeBowelRecords, mergeBowelRecordsWithReport } from "./recordsSync";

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

  it("reports merge decisions for local-only, remote-only, remote replacement, and local retention", () => {
    const localOnly = recordWith({ id: "local_only", updatedAt: "2026-05-21T08:00:00.000Z" });
    const remoteOnly = recordWith({ id: "remote_only", updatedAt: "2026-05-21T08:00:00.000Z" });
    const localOlder = recordWith({ id: "remote_newer", notes: "local", updatedAt: "2026-05-21T08:00:00.000Z" });
    const remoteNewer = recordWith({ id: "remote_newer", notes: "remote", updatedAt: "2026-05-21T09:00:00.000Z" });
    const localNewer = recordWith({ id: "local_newer", notes: "local", updatedAt: "2026-05-21T10:00:00.000Z" });
    const remoteOlder = recordWith({ id: "local_newer", notes: "remote", updatedAt: "2026-05-21T09:00:00.000Z" });

    const report = mergeBowelRecordsWithReport([localOnly, localOlder, localNewer], [remoteOnly, remoteNewer, remoteOlder]);

    expect(report.decisions).toEqual([
      { recordId: "local_only", action: "kept_local", reason: "local_only" },
      { recordId: "remote_only", action: "added_remote", reason: "remote_only" },
      { recordId: "remote_newer", action: "used_remote", reason: "remote_newer" },
      { recordId: "local_newer", action: "kept_local", reason: "local_newer" },
    ]);
    expect(report.mergedRecords.find((record) => record.id === "remote_newer")?.notes).toBe("remote");
    expect(report.mergedRecords.find((record) => record.id === "local_newer")?.notes).toBe("local");
  });

  it("reports equal updatedAt timestamps as remote wins", () => {
    const updatedAt = "2026-05-21T08:00:00.000Z";
    const local = recordWith({ id: "same", notes: "local", updatedAt });
    const remote = recordWith({ id: "same", notes: "remote", updatedAt });

    const report = mergeBowelRecordsWithReport([local], [remote]);

    expect(report.decisions).toEqual([{ recordId: "same", action: "used_remote", reason: "same_updated_at_remote_preferred" }]);
    expect(report.mergedRecords[0]?.notes).toBe("remote");
  });
});
