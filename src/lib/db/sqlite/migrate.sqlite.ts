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
    console.error("❌ SQLite migration failed:", error);
    throw error;
  }
}
