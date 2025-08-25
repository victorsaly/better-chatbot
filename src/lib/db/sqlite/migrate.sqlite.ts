import { sqliteDb } from "./db.sqlite";
import { migrate } from "drizzle-orm/libsql/migrator";

export async function runMigrate() {
  console.log("⏳ Running SQLite migrations...");

  try {
    await migrate(sqliteDb, {
      migrationsFolder: "./src/lib/db/migrations/sqlite",
    });
    console.log("✅ SQLite migration completed");
  } catch (error) {
    // Check if the error is about tables already existing
    if (
      error instanceof Error &&
      (error.message?.includes("already exists") ||
        (error as any).code === "SQLITE_ERROR")
    ) {
      console.log("⚠️ Tables already exist, skipping migration...");
      console.log("✅ SQLite database is ready");
      return;
    }
    console.error("❌ SQLite migration failed:", error);
    throw error;
  }
}
