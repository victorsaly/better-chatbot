import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import path from "path";
import fs from "fs";
import * as schema from "./schema.sqlite";

// Ensure the db directory exists
const dbDir = path.join(process.cwd(), "db");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, "db.sqlite");
const client = createClient({
  url: `file:${dbPath}`,
});

export const sqliteDb = drizzle(client, { schema });
