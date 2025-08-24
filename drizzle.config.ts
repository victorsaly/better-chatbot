import { defineConfig } from "drizzle-kit";
import "load-env";

const dialect = "sqlite";
const url = process.env.SQLITE_URL!;
const schema = "./src/lib/db/sqlite/schema.sqlite.ts";
const out = "./src/lib/db/migrations/sqlite";

export default defineConfig({
  schema,
  out,
  dialect,
  migrations: {},
  dbCredentials: {
    url,
  },
});
