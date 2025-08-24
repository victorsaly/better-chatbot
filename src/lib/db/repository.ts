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

export const chatRepository = sqliteChatRepository;
export const userRepository = sqliteUserRepository;
export const mcpRepository = sqliteMcpRepository;
export const mcpMcpToolCustomizationRepository =
  sqliteMcpToolCustomizationRepository;
export const mcpServerCustomizationRepository =
  sqliteMcpServerCustomizationRepository;
export const mcpOAuthRepository = sqliteMcpOAuthRepository;

export const workflowRepository = sqliteWorkflowRepository;
export const agentRepository = sqliteAgentRepository;
export const archiveRepository = sqliteArchiveRepository;
export const bookmarkRepository = sqliteBookmarkRepository;
