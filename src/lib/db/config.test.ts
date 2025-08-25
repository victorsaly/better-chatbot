import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getDatabaseType } from "./config";

let originalEnv: Record<string, string | undefined>;

describe("Database Config", () => {
  beforeEach(() => {
    // Save original environment variables
    originalEnv = { ...process.env };
    // Clear DATABASE_TYPE environment variable
    delete process.env.DATABASE_TYPE;
  });

  afterEach(() => {
    // Restore original environment variables
    process.env = { ...originalEnv } as any;
    vi.unstubAllEnvs();
  });

  describe("getDatabaseType", () => {
    it("should return 'postgresql' as default when no DATABASE_TYPE is set", () => {
      const result = getDatabaseType();
      expect(result).toBe("postgresql");
    });

    it("should return 'postgresql' when DATABASE_TYPE is set to 'postgresql'", () => {
      process.env.DATABASE_TYPE = "postgresql";
      const result = getDatabaseType();
      expect(result).toBe("postgresql");
    });

    it("should return 'sqlite' when DATABASE_TYPE is set to 'sqlite'", () => {
      process.env.DATABASE_TYPE = "sqlite";
      const result = getDatabaseType();
      expect(result).toBe("sqlite");
    });

    it("should return 'postgresql' when DATABASE_TYPE is set to invalid value", () => {
      process.env.DATABASE_TYPE = "invalid";
      const result = getDatabaseType();
      expect(result).toBe("postgresql");
    });

    it("should handle case-insensitive DATABASE_TYPE values", () => {
      process.env.DATABASE_TYPE = "SQLITE";
      const result = getDatabaseType();
      expect(result).toBe("sqlite");

      process.env.DATABASE_TYPE = "PostgreSQL";
      const result2 = getDatabaseType();
      expect(result2).toBe("postgresql");
    });

    it("should handle empty DATABASE_TYPE", () => {
      process.env.DATABASE_TYPE = "";
      const result = getDatabaseType();
      expect(result).toBe("postgresql");
    });
  });
});
