import { sqliteDb as db } from "../db.sqlite";
import { agents, bookmarks } from "../schema.sqlite";
import { eq, and, or, desc } from "drizzle-orm";
import { generateUUID } from "lib/utils";

export const sqliteAgentRepository = {
  async insertAgent(agent) {
    const [result] = await db
      .insert(agents)
      .values({
        id: generateUUID(),
        name: agent.name,
        description: agent.description ?? null,
        icon: agent.icon ? JSON.stringify(agent.icon) : null,
        userId: agent.userId,
        instructions: JSON.stringify(agent.instructions ?? {}),
        visibility: agent.visibility || "private",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();

    return {
      ...result,
      description: result.description ?? undefined,
      icon: result.icon ? JSON.parse(result.icon) : undefined,
      instructions: result.instructions ? JSON.parse(result.instructions) : {},
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    };
  },

  async selectAgentById(id, userId) {
    const [result] = await db
      .select()
      .from(agents)
      .where(
        and(
          eq(agents.id, id),
          or(
            eq(agents.userId, userId),
            eq(agents.visibility, "public"),
            eq(agents.visibility, "readonly"),
          ),
        ),
      );

    if (!result) return null;

    // Check if bookmarked
    const [bookmark] = await db
      .select()
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.itemId, id),
          eq(bookmarks.userId, userId),
          eq(bookmarks.itemType, "agent"),
        ),
      );

    return {
      ...result,
      description: result.description ?? undefined,
      icon: result.icon ? JSON.parse(result.icon) : undefined,
      instructions: result.instructions ? JSON.parse(result.instructions) : {},
      isBookmarked: !!bookmark,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    };
  },

  async selectAgentsByUserId(userId) {
    const results = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, userId))
      .orderBy(desc(agents.createdAt));

    return results.map((result) => ({
      ...result,
      description: result.description ?? undefined,
      icon: result.icon ? JSON.parse(result.icon) : undefined,
      instructions: result.instructions ? JSON.parse(result.instructions) : {},
      isBookmarked: false, // For owned agents, we can assume not bookmarked for simplicity
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    }));
  },

  async updateAgent(id, userId, agent) {
    const [result] = await db
      .update(agents)
      .set({
        ...agent,
        // Override specific fields that need special handling in SQLite
        description: agent.description ?? null,
        icon: agent.icon ? JSON.stringify(agent.icon) : null,
        instructions: JSON.stringify(agent.instructions ?? {}),
        visibility: agent.visibility || "private",
        updatedAt: new Date().toISOString(),
      })
      .where(and(eq(agents.id, id), eq(agents.userId, userId)))
      .returning();

    return {
      ...result,
      description: result.description ?? undefined,
      icon: result.icon ? JSON.parse(result.icon) : undefined,
      instructions: result.instructions ? JSON.parse(result.instructions) : {},
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    };
  },

  async deleteAgent(id, userId) {
    await db
      .delete(agents)
      .where(and(eq(agents.id, id), eq(agents.userId, userId)));
  },

  async selectAgents(currentUserId, _filters = ["all"], limit = 50) {
    // Simple approach: just get all agents the user can see
    const results = await db
      .select()
      .from(agents)
      .where(
        or(
          eq(agents.userId, currentUserId), // Own agents
          eq(agents.visibility, "public"), // Public agents
          eq(agents.visibility, "readonly"), // Readonly agents
        ),
      )
      .orderBy(desc(agents.createdAt))
      .limit(limit);

    return results.map((result) => ({
      ...result,
      description: result.description ?? undefined,
      icon: result.icon ? JSON.parse(result.icon) : undefined,
      instructions: result.instructions ? JSON.parse(result.instructions) : {},
      isBookmarked: false, // Simplified for now
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    }));
  },

  async checkAccess(agentId, userId, destructive = false) {
    const [agent] = await db
      .select()
      .from(agents)
      .where(eq(agents.id, agentId));

    if (!agent) return false;
    if (userId === agent.userId) return true;
    if (agent.visibility === "public" && !destructive) return true;
    return false;
  },
};
