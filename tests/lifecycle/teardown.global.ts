import { drizzle } from "drizzle-orm/node-postgres";
import { drizzle as sqliteDrizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import {
  UserSchema,
  SessionSchema,
  AgentSchema,
  BookmarkSchema,
  ChatThreadSchema,
} from "../../src/lib/db/pg/schema.pg";
import {
  users,
  sessions,
  agents,
  bookmarks,
  chatThreads,
} from "../../src/lib/db/sqlite/schema.sqlite";
import { eq, like, or } from "drizzle-orm";
import { config } from "dotenv";
import { getDatabaseType } from "../../src/lib/db/config";

config();

const databaseType = getDatabaseType();

async function cleanupPostgreSQL() {
  const db = drizzle(process.env.POSTGRES_URL!);

  // Clean up test users created during tests (those with test emails)
  const testEmailPatterns = ["%playwright%", "%test%", "%example.com%"];

  const testUsers = await db
    .select({ id: UserSchema.id })
    .from(UserSchema)
    .where(
      or(
        ...testEmailPatterns.map((pattern) => like(UserSchema.email, pattern)),
      ),
    );

  console.log(`Found ${testUsers.length} test users to clean up`);

  for (const user of testUsers) {
    console.log(`Cleaning up user: ${user.id}`);

    await db
      .delete(ChatThreadSchema)
      .where(eq(ChatThreadSchema.userId, user.id));
    await db.delete(BookmarkSchema).where(eq(BookmarkSchema.userId, user.id));
    await db.delete(AgentSchema).where(eq(AgentSchema.userId, user.id));
    await db.delete(SessionSchema).where(eq(SessionSchema.userId, user.id));
    await db.delete(UserSchema).where(eq(UserSchema.id, user.id));
  }
}

async function cleanupSQLite() {
  const client = createClient({ url: "file:./db/db.sqlite" });
  const db = sqliteDrizzle(client);

  // Clean up test users created during tests (those with test emails)
  const testEmailPatterns = ["%playwright%", "%test%", "%example.com%"];

  const testUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(
      or(...testEmailPatterns.map((pattern) => like(users.email, pattern))),
    );

  console.log(`Found ${testUsers.length} test users to clean up`);

  for (const user of testUsers) {
    console.log(`Cleaning up user: ${user.id}`);

    await db.delete(chatThreads).where(eq(chatThreads.userId, user.id));
    await db.delete(bookmarks).where(eq(bookmarks.userId, user.id));
    await db.delete(agents).where(eq(agents.userId, user.id));
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  }
}

async function cleanup() {
  console.log(`Cleaning up test data for ${databaseType} database...`);

  try {
    if (databaseType === "postgresql") {
      await cleanupPostgreSQL();
    } else {
      await cleanupSQLite();
    }

    console.log("Test data cleaned up successfully");
  } catch (error) {
    console.error("Error cleaning up test data:", error);
  }

  process.exit(0);
}

export default cleanup;
