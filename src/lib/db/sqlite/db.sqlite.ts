import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

const client = createClient({
  url: "file:./db/db.sqlite",
});

export const sqliteDb = drizzle(client);
