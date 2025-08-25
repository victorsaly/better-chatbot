import { IS_VERCEL_ENV } from "lib/const";
import { getDatabaseType } from "lib/db/config";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (!IS_VERCEL_ENV) {
      // run DB migration based on database type
      const databaseType = getDatabaseType();

      if (databaseType === "postgresql") {
        const runMigrate = await import("./lib/db/pg/migrate.pg").then(
          (m) => m.runMigrate,
        );
        await runMigrate().catch((e) => {
          console.error(e);
          process.exit(1);
        });
      } else if (databaseType === "sqlite") {
        const runMigrate = await import("./lib/db/sqlite/migrate.sqlite").then(
          (m) => m.runMigrate,
        );
        await runMigrate().catch((e) => {
          console.error("SQLite migration failed:", e);
          process.exit(1);
        });
      }

      const initMCPManager = await import("./lib/ai/mcp/mcp-manager").then(
        (m) => m.initMCPManager,
      );

      try {
        console.log("[instrumentation] Starting MCP initialization...");
        await initMCPManager();
        console.log(
          "[instrumentation] MCP initialization completed successfully",
        );
      } catch (error) {
        console.warn(
          "[instrumentation] MCP initialization failed:",
          error instanceof Error ? error.message : String(error),
        );
        // Continue without MCP functionality - this is acceptable for basic app functionality
      }
    }
  }
}
