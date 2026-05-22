import { describe, expect, it } from "vitest";
import { parseCorsOrigins } from "./cors";

describe("parseCorsOrigins", () => {
  it("allows all origins when unset", () => {
    expect(parseCorsOrigins(undefined)).toBe(true);
  });

  it("allows all origins when wildcard is configured", () => {
    expect(parseCorsOrigins("*")).toBe(true);
  });

  it("parses comma-separated origins", () => {
    expect(parseCorsOrigins("https://admin.example.com, https://app.example.com")).toEqual([
      "https://admin.example.com",
      "https://app.example.com",
    ]);
  });
});
