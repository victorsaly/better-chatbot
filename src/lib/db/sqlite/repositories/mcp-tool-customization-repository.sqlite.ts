import { sqliteDb as db } from "../db.sqlite";
import { mcpServers, mcpToolCustomizations } from "../schema.sqlite";
import { and, eq } from "drizzle-orm";
import type { McpToolCustomizationRepository } from "@/types/mcp";
import { generateUUID } from "lib/utils";

export const sqliteMcpToolCustomizationRepository: McpToolCustomizationRepository =
  {
    async select(key) {
      const [result] = await db
        .select()
        .from(mcpToolCustomizations)
        .where(
          and(
            eq(mcpToolCustomizations.userId, key.userId),
            eq(mcpToolCustomizations.mcpServerId, key.mcpServerId),
            eq(mcpToolCustomizations.toolName, key.toolName),
          ),
        );

      if (!result) return null;

      return {
        id: result.id,
        userId: result.userId!,
        mcpServerId: result.mcpServerId!,
        toolName: result.toolName!,
        prompt: result.prompt,
      };
    },

    async selectByUserIdAndMcpServerId(key) {
      const rows = await db
        .select()
        .from(mcpToolCustomizations)
        .where(
          and(
            eq(mcpToolCustomizations.userId, key.userId),
            eq(mcpToolCustomizations.mcpServerId, key.mcpServerId),
          ),
        );

      return rows.map((row) => ({
        id: row.id,
        userId: row.userId!,
        mcpServerId: row.mcpServerId!,
        toolName: row.toolName!,
        prompt: row.prompt,
      }));
    },

    async selectByUserId(userId) {
      const rows = await db
        .select({
          id: mcpToolCustomizations.id,
          userId: mcpToolCustomizations.userId,
          toolName: mcpToolCustomizations.toolName,
          mcpServerId: mcpToolCustomizations.mcpServerId,
          prompt: mcpToolCustomizations.prompt,
          serverName: mcpServers.name,
        })
        .from(mcpToolCustomizations)
        .innerJoin(
          mcpServers,
          eq(mcpToolCustomizations.mcpServerId, mcpServers.id),
        )
        .where(and(eq(mcpToolCustomizations.userId, userId)));

      return rows.map((row) => ({
        id: row.id,
        userId: row.userId!,
        toolName: row.toolName!,
        mcpServerId: row.mcpServerId!,
        prompt: row.prompt,
        serverName: row.serverName!,
      }));
    },

    async upsertToolCustomization(data) {
      const now = new Date().toISOString();
      const [result] = await db
        .insert(mcpToolCustomizations)
        .values({
          id: generateUUID(),
          userId: data.userId,
          toolName: data.toolName,
          mcpServerId: data.mcpServerId,
          prompt: data.prompt,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [
            mcpToolCustomizations.userId,
            mcpToolCustomizations.toolName,
            mcpToolCustomizations.mcpServerId,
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
        toolName: result.toolName!,
        mcpServerId: result.mcpServerId!,
        prompt: result.prompt,
      };
    },

    async deleteToolCustomization(key) {
      await db
        .delete(mcpToolCustomizations)
        .where(
          and(
            eq(mcpToolCustomizations.mcpServerId, key.mcpServerId),
            eq(mcpToolCustomizations.toolName, key.toolName),
            eq(mcpToolCustomizations.userId, key.userId),
          ),
        );
    },
  };
