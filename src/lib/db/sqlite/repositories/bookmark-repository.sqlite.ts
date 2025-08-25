import { and, eq } from "drizzle-orm";
import { sqliteDb as db } from "../db.sqlite";
import { bookmarks, agents } from "../schema.sqlite";

export interface BookmarkRepository {
  createBookmark(
    userId: string,
    itemId: string,
    itemType: "agent" | "workflow",
  ): Promise<void>;

  removeBookmark(
    userId: string,
    itemId: string,
    itemType: "agent" | "workflow",
  ): Promise<void>;

  toggleBookmark(
    userId: string,
    itemId: string,
    itemType: "agent" | "workflow",
    isCurrentlyBookmarked: boolean,
  ): Promise<boolean>;

  checkItemAccess(
    itemId: string,
    itemType: "agent" | "workflow",
    userId: string,
  ): Promise<boolean>;
}

export const sqliteBookmarkRepository: BookmarkRepository = {
  async createBookmark(userId, itemId, itemType) {
    await db
      .insert(bookmarks)
      .values({
        userId,
        itemId,
        itemType,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .onConflictDoNothing();
  },

  async removeBookmark(userId, itemId, itemType) {
    await db
      .delete(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, userId),
          eq(bookmarks.itemId, itemId),
          eq(bookmarks.itemType, itemType),
        ),
      );
  },

  async toggleBookmark(userId, itemId, itemType, isCurrentlyBookmarked) {
    if (isCurrentlyBookmarked) {
      await this.removeBookmark(userId, itemId, itemType);
      return false;
    } else {
      await this.createBookmark(userId, itemId, itemType);
      return true;
    }
  },

  async checkItemAccess(itemId, itemType, userId) {
    if (itemType === "agent") {
      const agent = await db
        .select()
        .from(agents)
        .where(eq(agents.id, itemId))
        .limit(1);

      if (!agent[0]) return false;

      // Can bookmark if it's public/readonly or if it's their own agent
      return (
        agent[0].visibility === "public" ||
        agent[0].visibility === "readonly" ||
        agent[0].userId === userId
      );
    }

    // TODO: Add workflow access check when workflows support bookmarking
    return false;
  },
};
