CREATE TABLE `account` (
	`id` text PRIMARY KEY DEFAULT (hex(randomblob(16))),
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` text,
	`refresh_token_expires_at` text,
	`scope` text,
	`password` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `agents` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`instructions` text,
	`icon` text,
	`user_id` text NOT NULL,
	`visibility` text DEFAULT 'private' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `archive_item` (
	`id` text PRIMARY KEY NOT NULL,
	`archive_id` text NOT NULL,
	`item_id` text NOT NULL,
	`user_id` text NOT NULL,
	`added_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `archives` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`user_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`id` integer PRIMARY KEY NOT NULL,
	`user_id` text,
	`item_id` text,
	`item_type` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `chat_message` (
	`id` text PRIMARY KEY NOT NULL,
	`thread_id` text NOT NULL,
	`role` text NOT NULL,
	`parts` text NOT NULL,
	`attachments` text,
	`annotations` text,
	`model` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `chat_thread` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `mcp_oauth_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`mcp_server_id` text NOT NULL,
	`server_url` text NOT NULL,
	`client_info` text,
	`tokens` text,
	`code_verifier` text,
	`state` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `mcp_server_customizations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`mcp_server_id` text,
	`prompt` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `mcp_servers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`config` text,
	`enabled` integer,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `mcp_tool_customizations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`mcp_server_id` text,
	`tool_name` text,
	`prompt` text,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY DEFAULT (hex(randomblob(16))),
	`expires_at` text NOT NULL,
	`token` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY DEFAULT (hex(randomblob(16))),
	`name` text,
	`email` text,
	`email_verified` text,
	`image` text,
	`preferences` text,
	`created_at` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY DEFAULT (hex(randomblob(16))),
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `workflow_edge` (
	`id` text PRIMARY KEY NOT NULL,
	`version` text NOT NULL,
	`workflow_id` text NOT NULL,
	`source` text NOT NULL,
	`target` text NOT NULL,
	`ui_config` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workflow_node` (
	`id` text PRIMARY KEY NOT NULL,
	`version` text NOT NULL,
	`workflow_id` text NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`ui_config` text,
	`node_config` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workflows` (
	`id` text PRIMARY KEY NOT NULL,
	`version` text DEFAULT '0.1.0' NOT NULL,
	`name` text,
	`description` text,
	`user_id` text,
	`visibility` text,
	`is_published` integer,
	`icon` text,
	`created_at` text,
	`updated_at` text
);
