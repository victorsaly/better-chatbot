import { type Config } from "drizzle-kit";

export default {
  schema: "./src/lib/db/sqlite/schema.sqlite.ts",
  out: "./src/lib/db/migrations/sqlite",
  dialect: "sqlite",
  dbCredentials: {
    url: "./db/db.sqlite",
  },
} satisfies Config;
