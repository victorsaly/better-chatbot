import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// Users table
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: text("email_verified"),
  image: text("image"),
  preferences: text("preferences"), // JSON stored as text
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});

// Better Auth tables - Make ID nullable to let Better Auth handle generation
export const sessions = sqliteTable("session", {
  id: text("id"),
  expiresAt: text("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull(),
});

export const accounts = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: text("access_token_expires_at"),
  refreshTokenExpiresAt: text("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const verifications = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at"),
});

// Chat Thread table
export const chatThreads = sqliteTable("chat_thread", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  userId: text("user_id").notNull(),
  createdAt: text("created_at").notNull(),
});

// Chat Message table
export const chatMessages = sqliteTable("chat_message", {
  id: text("id").primaryKey(),
  threadId: text("thread_id").notNull(),
  role: text("role").notNull(),
  parts: text("parts").notNull(), // JSON array stored as text
  attachments: text("attachments"), // JSON array stored as text
  annotations: text("annotations"), // JSON array stored as text
  model: text("model"),
  createdAt: text("created_at").notNull(),
});

// Archive Item table
export const archiveItems = sqliteTable("archive_item", {
  id: text("id").primaryKey(),
  archiveId: text("archive_id").notNull(),
  itemId: text("item_id").notNull(),
  userId: text("user_id").notNull(),
  addedAt: text("added_at").notNull(),
});

// Agents table
export const agents = sqliteTable("agents", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  instructions: text("instructions"), // JSON stored as text
  icon: text("icon"),
  userId: text("user_id").notNull(),
  visibility: text("visibility", { enum: ["public", "private", "readonly"] })
    .notNull()
    .default("private"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// Archives table
export const archives = sqliteTable("archives", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: text("user_id").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// Workflows table for compatibility with workflow repository
export const workflows = sqliteTable("workflows", {
  id: text("id").primaryKey(),
  version: text("version").notNull().default("0.1.0"),
  name: text("name"),
  description: text("description"),
  user_id: text("user_id"),
  visibility: text("visibility"),
  isPublished: integer("is_published"),
  icon: text("icon"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

// Workflow Node Data table
export const workflowNodes = sqliteTable("workflow_node", {
  id: text("id").primaryKey(),
  version: text("version").notNull(),
  workflowId: text("workflow_id").notNull(),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  uiConfig: text("ui_config"), // JSON stored as text
  nodeConfig: text("node_config"), // JSON stored as text
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// Workflow Edge table
export const workflowEdges = sqliteTable("workflow_edge", {
  id: text("id").primaryKey(),
  version: text("version").notNull(),
  workflowId: text("workflow_id").notNull(),
  source: text("source").notNull(),
  target: text("target").notNull(),
  uiConfig: text("ui_config"), // JSON stored as text
  createdAt: text("created_at").notNull(),
});

// MCP Servers table for compatibility with MCP repository
export const mcpServers = sqliteTable("mcp_servers", {
  id: text("id").primaryKey(),
  name: text("name"),
  config: text("config"),
  enabled: integer("enabled"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

// MCP OAuth Sessions table for compatibility with MCP OAuth repository
export const mcpOAuthSessions = sqliteTable("mcp_oauth_sessions", {
  id: text("id").primaryKey(),
  mcpServerId: text("mcp_server_id").notNull(),
  serverUrl: text("server_url").notNull(),
  clientInfo: text("client_info"), // JSON stored as text
  tokens: text("tokens"), // JSON stored as text
  codeVerifier: text("code_verifier"),
  state: text("state"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// MCP Server Customizations table for compatibility with MCP server customization repository
export const mcpServerCustomizations = sqliteTable(
  "mcp_server_customizations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id"),
    mcpServerId: text("mcp_server_id"),
    prompt: text("prompt"),
    createdAt: text("created_at"),
    updatedAt: text("updated_at"),
  },
);

// MCP Tool Customizations table for compatibility with MCP tool customization repository
export const mcpToolCustomizations = sqliteTable("mcp_tool_customizations", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  mcpServerId: text("mcp_server_id"),
  toolName: text("tool_name"),
  prompt: text("prompt"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

// Bookmarks table for compatibility with bookmark repository
export const bookmarks = sqliteTable("bookmarks", {
  id: integer("id").primaryKey(),
  userId: text("user_id"),
  itemId: text("item_id"),
  itemType: text("item_type"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

// Add more tables as needed following the above pattern.
