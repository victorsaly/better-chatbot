import { McpServerCustomizationRepository } from "app-types/mcp";
import { sqliteDb as db } from "../db.sqlite";
import { mcpServerCustomizations, mcpServers } from "../schema.sqlite";
import { and, eq } from "drizzle-orm";
import { generateUUID } from "lib/utils";

export type McpServerCustomization = {
  id: string;
  userId: string;
  mcpServerName: string;
  customInstructions?: string | null;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export const sqliteMcpServerCustomizationRepository: McpServerCustomizationRepository =
  {
    async selectByUserIdAndMcpServerId({ userId, mcpServerId }) {
      const [row] = await db
        .select({
          id: mcpServerCustomizations.id,
          userId: mcpServerCustomizations.userId,
          mcpServerId: mcpServerCustomizations.mcpServerId,
          prompt: mcpServerCustomizations.prompt,
          serverName: mcpServers.name,
        })
        .from(mcpServerCustomizations)
        .innerJoin(
          mcpServers,
          eq(mcpServerCustomizations.mcpServerId, mcpServers.id),
        )
        .where(
          and(
            eq(mcpServerCustomizations.userId, userId),
            eq(mcpServerCustomizations.mcpServerId, mcpServerId),
          ),
        );

      if (!row) return null;

      return {
        id: row.id,
        userId: row.userId!,
        mcpServerId: row.mcpServerId!,
        prompt: row.prompt,
        serverName: row.serverName!,
      };
    },

    async selectByUserId(userId) {
      const rows = await db
        .select({
          id: mcpServerCustomizations.id,
          userId: mcpServerCustomizations.userId,
          mcpServerId: mcpServerCustomizations.mcpServerId,
          prompt: mcpServerCustomizations.prompt,
          serverName: mcpServers.name,
        })
        .from(mcpServerCustomizations)
        .innerJoin(
          mcpServers,
          eq(mcpServerCustomizations.mcpServerId, mcpServers.id),
        )
        .where(and(eq(mcpServerCustomizations.userId, userId)));

      return rows.map((row) => ({
        id: row.id,
        userId: row.userId!,
        mcpServerId: row.mcpServerId!,
        prompt: row.prompt,
        serverName: row.serverName!,
      }));
    },

    async upsertMcpServerCustomization(data) {
      const now = new Date().toISOString();
      const [result] = await db
        .insert(mcpServerCustomizations)
        .values({
          id: generateUUID(),
          userId: data.userId,
          mcpServerId: data.mcpServerId,
          prompt: data.prompt ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [
            mcpServerCustomizations.userId,
            mcpServerCustomizations.mcpServerId,
          ],
          set: {
            prompt: data.prompt ?? null,
            updatedAt: now,
          },
        })
        .returning();
      return {
        id: result.id,
        userId: result.userId!,
        mcpServerId: result.mcpServerId!,
        prompt: result.prompt,
      };
    },

    async deleteMcpServerCustomizationByMcpServerIdAndUserId(key: {
      mcpServerId: string;
      userId: string;
    }) {
      await db
        .delete(mcpServerCustomizations)
        .where(
          and(
            eq(mcpServerCustomizations.mcpServerId, key.mcpServerId),
            eq(mcpServerCustomizations.userId, key.userId),
          ),
        );
    },
  };
