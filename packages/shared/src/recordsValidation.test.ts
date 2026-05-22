import { describe, expect, it } from "vitest";
import { createManualRecord } from "./records";
import { validateBowelRecord } from "./recordsValidation";

const validRecord = () =>
  createManualRecord({
    bristolType: 4,
    color: "棕色",
    recordedAt: "2026-05-21T08:00:00.000Z",
    notes: "",
    habits: ["饮水充足"],
  });

describe("validateBowelRecord", () => {
  it("accepts a valid bowel record", () => {
    expect(validateBowelRecord(validRecord())).toEqual({ valid: true });
  });

  it("rejects invalid Bristol types", () => {
    expect(validateBowelRecord({ ...validRecord(), bristolType: 9 })).toEqual({
      valid: false,
      errors: ["bristolType must be an integer from 1 to 7"],
    });
  });

  it("rejects invalid enum fields", () => {
    const result = validateBowelRecord({
      ...validRecord(),
      inputType: "scan",
      tendency: "未知",
      photoRetention: "forever",
    });

    expect(result).toEqual({
      valid: false,
      errors: [
        "inputType must be either photo or manual",
        "tendency must be a known stool tendency",
        "photoRetention must be a known photo retention policy",
      ],
    });
  });

  it("rejects invalid confidence values", () => {
    expect(validateBowelRecord({ ...validRecord(), confidence: 1.5 })).toEqual({
      valid: false,
      errors: ["confidence must be a number from 0 to 1"],
    });
  });

  it("rejects invalid dates", () => {
    const result = validateBowelRecord({
      ...validRecord(),
      recordedAt: "not-a-date",
      createdAt: "",
    });

    expect(result).toEqual({
      valid: false,
      errors: ["recordedAt must be a valid date string", "createdAt must be a valid date string"],
    });
  });

  it("rejects invalid habit tags", () => {
    expect(validateBowelRecord({ ...validRecord(), habits: ["未知"] })).toEqual({
      valid: false,
      errors: ["habits must contain only known habit tags"],
    });
  });

  it("rejects invalid sync metadata", () => {
    const result = validateBowelRecord({
      ...validRecord(),
      syncStatus: "done",
      lastSyncedAt: "not-a-date",
    });

    expect(result).toEqual({
      valid: false,
      errors: ["syncStatus must be a known sync status", "lastSyncedAt must be a valid date string or null"],
    });
  });
});
