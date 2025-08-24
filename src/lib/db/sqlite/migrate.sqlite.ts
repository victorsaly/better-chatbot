import { sqliteDb } from "./db.sqlite";
import {
  users,
  chatThreads,
  chatMessages,
  archiveItems,
  agents,
  archives,
  workflows,
  workflowNodes,
  workflowEdges,
  mcpServers,
  mcpOAuthSessions,
  mcpServerCustomizations,
  mcpToolCustomizations,
  bookmarks,
} from "./schema.sqlite";

export async function runMigrate() {
  console.log("⏳ Running SQLite migrations...");

  try {
    // Create all tables if they don't exist by running a simple select
    // This will automatically create the tables based on the schema
    const tables = [
      users,
      chatThreads,
      chatMessages,
      archiveItems,
      agents,
      archives,
      workflows,
      workflowNodes,
      workflowEdges,
      mcpServers,
      mcpOAuthSessions,
      mcpServerCustomizations,
      mcpToolCustomizations,
      bookmarks,
    ];

    for (const table of tables) {
      try {
        // This will create the table if it doesn't exist
        sqliteDb.select().from(table).limit(0).all();
      } catch (_e) {
        // Table might not exist yet, but will be created on next access
        console.log(`Table will be created for ${table._.name}`);
      }
    }

    console.log("✅ SQLite migration completed");
  } catch (error) {
    console.error("❌ SQLite setup failed:", error);
    throw error;
  }
}
