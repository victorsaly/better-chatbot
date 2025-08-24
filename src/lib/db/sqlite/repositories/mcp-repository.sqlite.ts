import { sqliteDb as db } from "../db.sqlite";
import { mcpServers } from "../schema.sqlite";
import { eq } from "drizzle-orm";
import { generateUUID } from "lib/utils";
import type { MCPRepository } from "app-types/mcp";

export const sqliteMcpRepository: MCPRepository = {
  async save(server) {
    const [result] = await db
      .insert(mcpServers)
      .values({
        id: server.id ?? generateUUID(),
        name: server.name,
        config: JSON.stringify(server.config),
        enabled: 1, // SQLite uses integer for boolean
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: [mcpServers.id],
        set: {
          config: JSON.stringify(server.config),
          updatedAt: new Date().toISOString(),
        },
      })
      .returning();

    return {
      id: result.id,
      name: result.name || "", // Ensure name is never null
      config: JSON.parse(result.config || "{}"), // Parse config JSON
      enabled: Boolean(result.enabled),
      createdAt: new Date(result.createdAt || ""),
      updatedAt: new Date(result.updatedAt || ""),
    };
  },

  async selectById(id) {
    const [result] = await db
      .select()
      .from(mcpServers)
      .where(eq(mcpServers.id, id));
    if (!result) return null;
    return {
      id: result.id,
      name: result.name || "",
      config: JSON.parse(result.config || "{}"),
      enabled: !!result.enabled,
      createdAt: new Date(result.createdAt || ""),
      updatedAt: new Date(result.updatedAt || ""),
    };
  },

  async selectAll() {
    const results = await db.select().from(mcpServers);
    return results.map((result) => ({
      id: result.id,
      name: result.name || "",
      config: JSON.parse(result.config || "{}"),
      enabled: !!result.enabled,
      createdAt: new Date(result.createdAt || ""),
      updatedAt: new Date(result.updatedAt || ""),
    }));
  },

  async deleteById(id) {
    await db.delete(mcpServers).where(eq(mcpServers.id, id));
  },

  async selectByServerName(name) {
    const [result] = await db
      .select()
      .from(mcpServers)
      .where(eq(mcpServers.name, name));
    if (!result) return null;
    return {
      id: result.id,
      name: result.name || "",
      config: JSON.parse(result.config || "{}"),
      enabled: !!result.enabled,
      createdAt: new Date(result.createdAt || ""),
      updatedAt: new Date(result.updatedAt || ""),
    };
  },

  async existsByServerName(name) {
    const [result] = await db
      .select({ id: mcpServers.id })
      .from(mcpServers)
      .where(eq(mcpServers.name, name));

    return !!result;
  },
};
