export type DatabaseType = "postgresql" | "sqlite";

export function getDatabaseType(): DatabaseType {
  return process.env.DATABASE_TYPE?.toLowerCase() === "sqlite"
    ? "sqlite"
    : "postgresql";
}

export const DATABASE_TYPE = getDatabaseType();
