import { McpOAuthSession, McpOAuthRepository } from "app-types/mcp";
import { sqliteDb as db } from "../db.sqlite";
import { mcpOAuthSessions } from "../schema.sqlite";
import { eq, and, isNotNull, desc } from "drizzle-orm";
import { generateUUID } from "lib/utils";

// Helper function to convert database row to McpOAuthSession
function dbRowToMcpOAuthSession(row: any): McpOAuthSession {
  return {
    id: row.id,
    mcpServerId: row.mcpServerId,
    serverUrl: row.serverUrl,
    clientInfo: row.clientInfo ? JSON.parse(row.clientInfo) : undefined,
    tokens: row.tokens ? JSON.parse(row.tokens) : undefined,
    codeVerifier: row.codeVerifier || undefined,
    state: row.state || undefined,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

// OAuth repository implementation for multi-instance support
export const sqliteMcpOAuthRepository: McpOAuthRepository = {
  // 1. Query methods

  // Get session with valid tokens (authenticated)
  getAuthenticatedSession: async (mcpServerId) => {
    const [session] = await db
      .select()
      .from(mcpOAuthSessions)
      .where(
        and(
          eq(mcpOAuthSessions.mcpServerId, mcpServerId),
          isNotNull(mcpOAuthSessions.tokens),
        ),
      )
      .orderBy(desc(mcpOAuthSessions.updatedAt))
      .limit(1);

    return session ? dbRowToMcpOAuthSession(session) : undefined;
  },

  // Get session by OAuth state (for callback handling)
  getSessionByState: async (state) => {
    if (!state) return undefined;

    const [session] = await db
      .select()
      .from(mcpOAuthSessions)
      .where(eq(mcpOAuthSessions.state, state));

    return session ? dbRowToMcpOAuthSession(session) : undefined;
  },

  // 2. Create/Update methods

  // Create new OAuth session
  createSession: async (mcpServerId, data) => {
    const now = new Date().toISOString();

    const [session] = await db
      .insert(mcpOAuthSessions)
      .values({
        id: generateUUID(),
        mcpServerId,
        serverUrl: data.serverUrl || "",
        clientInfo: data.clientInfo ? JSON.stringify(data.clientInfo) : null,
        tokens: data.tokens ? JSON.stringify(data.tokens) : null,
        codeVerifier: data.codeVerifier || null,
        state: data.state || null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return dbRowToMcpOAuthSession(session);
  },

  // Update existing session by state
  updateSessionByState: async (state, data) => {
    const now = new Date().toISOString();

    const updateData: any = {
      updatedAt: now,
    };

    if (data.tokens !== undefined) {
      updateData.tokens = data.tokens ? JSON.stringify(data.tokens) : null;
    }
    if (data.clientInfo !== undefined) {
      updateData.clientInfo = data.clientInfo
        ? JSON.stringify(data.clientInfo)
        : null;
    }
    if (data.codeVerifier !== undefined) {
      updateData.codeVerifier = data.codeVerifier || null;
    }
    if (data.serverUrl !== undefined) {
      updateData.serverUrl = data.serverUrl;
    }

    const [session] = await db
      .update(mcpOAuthSessions)
      .set(updateData)
      .where(eq(mcpOAuthSessions.state, state))
      .returning();

    if (!session) {
      throw new Error(`Session with state ${state} not found`);
    }

    return dbRowToMcpOAuthSession(session);
  },

  // Save tokens and cleanup incomplete sessions
  saveTokensAndCleanup: async (state, _mcpServerId, data) => {
    const now = new Date().toISOString();

    const updateData: any = {
      updatedAt: now,
    };

    if (data.tokens !== undefined) {
      updateData.tokens = data.tokens ? JSON.stringify(data.tokens) : null;
    }
    if (data.clientInfo !== undefined) {
      updateData.clientInfo = data.clientInfo
        ? JSON.stringify(data.clientInfo)
        : null;
    }
    if (data.codeVerifier !== undefined) {
      updateData.codeVerifier = data.codeVerifier || null;
    }
    if (data.serverUrl !== undefined) {
      updateData.serverUrl = data.serverUrl;
    }

    const [session] = await db
      .update(mcpOAuthSessions)
      .set(updateData)
      .where(eq(mcpOAuthSessions.state, state))
      .returning();

    if (!session) {
      throw new Error(`Session with state ${state} not found`);
    }

    return dbRowToMcpOAuthSession(session);
  },

  // Delete a session by its OAuth state
  deleteByState: async (state) => {
    await db.delete(mcpOAuthSessions).where(eq(mcpOAuthSessions.state, state));
  },
};
