import { defineConfig } from "drizzle-kit";
import "load-env";

const databaseType = process.env.DATABASE_TYPE || "postgresql";

const config =
  databaseType === "sqlite"
    ? defineConfig({
        schema: "./src/lib/db/sqlite/schema.sqlite.ts",
        out: "./src/lib/db/migrations/sqlite",
        dialect: "sqlite",
        dbCredentials: {
          url: "file:./better-chatbot.db",
        },
      })
    : defineConfig({
        schema: "./src/lib/db/pg/schema.pg.ts",
        out: "./src/lib/db/migrations/pg",
        dialect: "postgresql",
        migrations: {},
        dbCredentials: {
          url: process.env.POSTGRES_URL!,
        },
      });

export default config;
