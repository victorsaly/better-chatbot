import { ChatMessage, ChatRepository, ChatThread } from "app-types/chat";
import { sqliteDb as db } from "../db.sqlite";
import {
  chatMessages,
  chatThreads,
  users,
  archiveItems,
} from "../schema.sqlite";
import { and, desc, eq, gte, sql } from "drizzle-orm";

export const sqliteChatRepository: ChatRepository = {
  insertThread: async (
    thread: Omit<ChatThread, "createdAt">,
  ): Promise<ChatThread> => {
    const [result] = await db
      .insert(chatThreads)
      .values({
        title: thread.title,
        userId: thread.userId,
        id: thread.id,
        createdAt: new Date().toISOString(),
      })
      .returning();
    return {
      ...result,
      createdAt: new Date(result.createdAt),
    };
  },

  deleteChatMessage: async (id: string): Promise<void> => {
    await db.delete(chatMessages).where(eq(chatMessages.id, id));
  },

  selectThread: async (id: string): Promise<ChatThread | null> => {
    const [result] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, id));
    if (!result) return null;
    return {
      ...result,
      createdAt: new Date(result.createdAt),
    };
  },

  selectThreadDetails: async (id: string) => {
    if (!id) {
      return null;
    }
    const [thread] = await db
      .select()
      .from(chatThreads)
      .leftJoin(users, eq(chatThreads.userId, users.id))
      .where(eq(chatThreads.id, id));

    if (!thread) {
      return null;
    }

    const messages = await sqliteChatRepository.selectMessagesByThreadId(id);
    return {
      id: thread.chat_thread.id,
      title: thread.chat_thread.title,
      userId: thread.chat_thread.userId,
      createdAt: new Date(thread.chat_thread.createdAt),
      userPreferences: thread.users?.preferences
        ? JSON.parse(thread.users.preferences)
        : undefined,
      messages,
    };
  },

  selectMessagesByThreadId: async (
    threadId: string,
  ): Promise<ChatMessage[]> => {
    const result = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId))
      .orderBy(chatMessages.createdAt);
    return result.map((msg) => ({
      ...msg,
      parts: JSON.parse(msg.parts),
      attachments: msg.attachments ? JSON.parse(msg.attachments) : undefined,
      annotations: msg.annotations ? JSON.parse(msg.annotations) : undefined,
      createdAt: new Date(msg.createdAt),
    })) as ChatMessage[];
  },

  selectThreadsByUserId: async (
    userId: string,
  ): Promise<
    (ChatThread & {
      lastMessageAt: number;
    })[]
  > => {
    const threadWithLatestMessage = await db
      .select({
        threadId: chatThreads.id,
        title: chatThreads.title,
        createdAt: chatThreads.createdAt,
        userId: chatThreads.userId,
        lastMessageAt: sql<string>`MAX(${chatMessages.createdAt})`.as(
          "last_message_at",
        ),
      })
      .from(chatThreads)
      .leftJoin(chatMessages, eq(chatThreads.id, chatMessages.threadId))
      .where(eq(chatThreads.userId, userId))
      .groupBy(chatThreads.id)
      .orderBy(desc(sql`last_message_at`));

    return threadWithLatestMessage.map((row) => {
      return {
        id: row.threadId,
        title: row.title,
        userId: row.userId,
        createdAt: new Date(row.createdAt),
        lastMessageAt: row.lastMessageAt
          ? new Date(row.lastMessageAt).getTime()
          : 0,
      };
    });
  },

  updateThread: async (
    id: string,
    thread: Partial<Omit<ChatThread, "id" | "createdAt">>,
  ): Promise<ChatThread> => {
    const [result] = await db
      .update(chatThreads)
      .set({
        title: thread.title,
      })
      .where(eq(chatThreads.id, id))
      .returning();
    return {
      ...result,
      createdAt: new Date(result.createdAt),
    };
  },

  upsertThread: async (
    thread: Omit<ChatThread, "createdAt">,
  ): Promise<ChatThread> => {
    const [result] = await db
      .insert(chatThreads)
      .values({
        ...thread,
        createdAt: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: [chatThreads.id],
        set: {
          title: thread.title,
        },
      })
      .returning();
    return {
      ...result,
      createdAt: new Date(result.createdAt),
    };
  },

  deleteThread: async (id: string): Promise<void> => {
    // 1. Delete all messages in the thread
    await db.delete(chatMessages).where(eq(chatMessages.threadId, id));

    // 2. Remove thread from all archives
    await db.delete(archiveItems).where(eq(archiveItems.itemId, id));

    // 3. Delete the thread itself
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  },

  insertMessage: async (
    message: Omit<ChatMessage, "createdAt">,
  ): Promise<ChatMessage> => {
    const entity = {
      ...message,
      id: message.id,
      parts: JSON.stringify(message.parts),
      attachments: message.attachments
        ? JSON.stringify(message.attachments)
        : null,
      annotations: message.annotations
        ? JSON.stringify(message.annotations)
        : null,
      createdAt: new Date().toISOString(),
    };
    const [result] = await db.insert(chatMessages).values(entity).returning();
    return {
      ...result,
      parts: JSON.parse(result.parts),
      attachments: result.attachments
        ? JSON.parse(result.attachments)
        : undefined,
      annotations: result.annotations
        ? JSON.parse(result.annotations)
        : undefined,
      createdAt: new Date(result.createdAt),
    } as ChatMessage;
  },

  upsertMessage: async (
    message: Omit<ChatMessage, "createdAt">,
  ): Promise<ChatMessage> => {
    const entity = {
      ...message,
      parts: JSON.stringify(message.parts),
      attachments: message.attachments
        ? JSON.stringify(message.attachments)
        : null,
      annotations: message.annotations
        ? JSON.stringify(message.annotations)
        : null,
      createdAt: new Date().toISOString(),
    };
    const result = await db
      .insert(chatMessages)
      .values(entity)
      .onConflictDoUpdate({
        target: [chatMessages.id],
        set: {
          parts: entity.parts,
          annotations: entity.annotations,
          attachments: entity.attachments,
          model: message.model,
        },
      })
      .returning();
    return {
      ...result[0],
      parts: JSON.parse(result[0].parts),
      attachments: result[0].attachments
        ? JSON.parse(result[0].attachments)
        : undefined,
      annotations: result[0].annotations
        ? JSON.parse(result[0].annotations)
        : undefined,
      createdAt: new Date(result[0].createdAt),
    } as ChatMessage;
  },

  deleteMessagesByChatIdAfterTimestamp: async (
    messageId: string,
  ): Promise<void> => {
    const [message] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    if (!message) {
      return;
    }
    // Delete messages that are in the same thread AND created before or at the same time as the target message
    await db
      .delete(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, message.threadId),
          gte(chatMessages.createdAt, message.createdAt),
        ),
      );
  },

  deleteAllThreads: async (userId: string): Promise<void> => {
    const threadIds = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.userId, userId));
    await Promise.all(
      threadIds.map((threadId) =>
        sqliteChatRepository.deleteThread(threadId.id),
      ),
    );
  },

  deleteUnarchivedThreads: async (userId: string): Promise<void> => {
    const unarchivedThreadIds = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .leftJoin(archiveItems, eq(chatThreads.id, archiveItems.itemId))
      .where(
        and(eq(chatThreads.userId, userId), sql`${archiveItems.id} IS NULL`),
      );

    await Promise.all(
      unarchivedThreadIds.map((threadId) =>
        sqliteChatRepository.deleteThread(threadId.id),
      ),
    );
  },

  insertMessages: async (
    messages: PartialBy<ChatMessage, "createdAt">[],
  ): Promise<ChatMessage[]> => {
    const entities = messages.map((msg) => ({
      ...msg,
      parts: JSON.stringify(msg.parts),
      attachments: msg.attachments ? JSON.stringify(msg.attachments) : null,
      annotations: msg.annotations ? JSON.stringify(msg.annotations) : null,
      createdAt: msg.createdAt
        ? msg.createdAt.toISOString()
        : new Date().toISOString(),
    }));
    const result = await db.insert(chatMessages).values(entities).returning();
    return result.map((msg) => ({
      ...msg,
      parts: JSON.parse(msg.parts),
      attachments: msg.attachments ? JSON.parse(msg.attachments) : undefined,
      annotations: msg.annotations ? JSON.parse(msg.annotations) : undefined,
      createdAt: new Date(msg.createdAt),
    })) as ChatMessage[];
  },
};
