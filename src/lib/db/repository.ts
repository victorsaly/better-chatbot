import { pgChatRepository } from "./pg/repositories/chat-repository.pg";
import { pgUserRepository } from "./pg/repositories/user-repository.pg";
import { pgMcpRepository } from "./pg/repositories/mcp-repository.pg";
import { pgMcpMcpToolCustomizationRepository } from "./pg/repositories/mcp-tool-customization-repository.pg";
import { pgMcpServerCustomizationRepository } from "./pg/repositories/mcp-server-customization-repository.pg";
import { pgWorkflowRepository } from "./pg/repositories/workflow-repository.pg";
import { pgAgentRepository } from "./pg/repositories/agent-repository.pg";
import { pgArchiveRepository } from "./pg/repositories/archive-repository.pg";
import { pgMcpOAuthRepository } from "./pg/repositories/mcp-oauth-repository.pg";
import { pgBookmarkRepository } from "./pg/repositories/bookmark-repository.pg";

// SQLite repositories
import { sqliteChatRepository } from "./sqlite/repositories/chat-repository.sqlite";
import { sqliteUserRepository } from "./sqlite/repositories/user-repository.sqlite";
import { sqliteMcpRepository } from "./sqlite/repositories/mcp-repository.sqlite";
import { sqliteMcpToolCustomizationRepository } from "./sqlite/repositories/mcp-tool-customization-repository.sqlite";
import { sqliteMcpServerCustomizationRepository } from "./sqlite/repositories/mcp-server-customization-repository.sqlite";
import { sqliteWorkflowRepository } from "./sqlite/repositories/workflow-repository.sqlite";
import { sqliteAgentRepository } from "./sqlite/repositories/agent-repository.sqlite";
import { sqliteArchiveRepository } from "./sqlite/repositories/archive-repository.sqlite";
import { sqliteMcpOAuthRepository } from "./sqlite/repositories/mcp-oauth-repository.sqlite";
import { sqliteBookmarkRepository } from "./sqlite/repositories/bookmark-repository.sqlite";

import { getDatabaseType } from "./config";

// Get database type to determine which repositories to use
const databaseType = getDatabaseType();

// Export repositories based on database type
export const chatRepository =
  databaseType === "postgresql" ? pgChatRepository : sqliteChatRepository;
export const userRepository =
  databaseType === "postgresql" ? pgUserRepository : sqliteUserRepository;
export const mcpRepository =
  databaseType === "postgresql" ? pgMcpRepository : sqliteMcpRepository;
export const mcpMcpToolCustomizationRepository =
  databaseType === "postgresql"
    ? pgMcpMcpToolCustomizationRepository
    : sqliteMcpToolCustomizationRepository;
export const mcpServerCustomizationRepository =
  databaseType === "postgresql"
    ? pgMcpServerCustomizationRepository
    : sqliteMcpServerCustomizationRepository;
export const mcpOAuthRepository =
  databaseType === "postgresql"
    ? pgMcpOAuthRepository
    : sqliteMcpOAuthRepository;
export const workflowRepository =
  databaseType === "postgresql"
    ? pgWorkflowRepository
    : sqliteWorkflowRepository;
export const agentRepository =
  databaseType === "postgresql" ? pgAgentRepository : sqliteAgentRepository;
export const archiveRepository =
  databaseType === "postgresql" ? pgArchiveRepository : sqliteArchiveRepository;
export const bookmarkRepository =
  databaseType === "postgresql"
    ? pgBookmarkRepository
    : sqliteBookmarkRepository;
