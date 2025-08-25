import {
  Archive,
  ArchiveItem,
  ArchiveRepository,
  ArchiveWithItemCount,
} from "app-types/archive";
import { sqliteDb as db } from "../db.sqlite";
import { archives, archiveItems } from "../schema.sqlite";
import { and, eq, count } from "drizzle-orm";
import { generateUUID } from "lib/utils";

export const sqliteArchiveRepository: ArchiveRepository = {
  async createArchive(archive) {
    const [result] = await db
      .insert(archives)
      .values({
        id: generateUUID(),
        name: archive.name,
        description: archive.description,
        userId: archive.userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();
    return {
      ...result,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    } as Archive;
  },

  async getArchivesByUserId(userId) {
    const result = await db
      .select({
        id: archives.id,
        name: archives.name,
        description: archives.description,
        userId: archives.userId,
        createdAt: archives.createdAt,
        updatedAt: archives.updatedAt,
        itemCount: count(archiveItems.id),
      })
      .from(archives)
      .leftJoin(archiveItems, eq(archives.id, archiveItems.archiveId))
      .where(eq(archives.userId, userId))
      .groupBy(archives.id)
      .orderBy(archives.updatedAt);

    return result.map((row) => ({
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      itemCount: Number(row.itemCount),
    })) as ArchiveWithItemCount[];
  },

  async getArchiveById(id) {
    const [result] = await db
      .select()
      .from(archives)
      .where(eq(archives.id, id));
    if (!result) return null;
    return {
      ...result,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    } as Archive;
  },

  async updateArchive(id, archive) {
    const [result] = await db
      .update(archives)
      .set({
        name: archive.name,
        description: archive.description,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(archives.id, id))
      .returning();
    return {
      ...result,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    } as Archive;
  },

  async deleteArchive(id) {
    await db.delete(archiveItems).where(eq(archiveItems.archiveId, id));
    await db.delete(archives).where(eq(archives.id, id));
  },

  async addItemToArchive(archiveId, itemId, userId) {
    const [result] = await db
      .insert(archiveItems)
      .values({
        id: generateUUID(),
        archiveId,
        itemId,
        userId,
        addedAt: new Date().toISOString(),
      })
      .onConflictDoNothing()
      .returning();
    return {
      ...result,
      addedAt: new Date(result.addedAt),
    } as ArchiveItem;
  },

  async removeItemFromArchive(archiveId, itemId) {
    await db
      .delete(archiveItems)
      .where(
        and(
          eq(archiveItems.archiveId, archiveId),
          eq(archiveItems.itemId, itemId),
        ),
      );
  },

  async getArchiveItems(archiveId) {
    const result = await db
      .select()
      .from(archiveItems)
      .where(eq(archiveItems.archiveId, archiveId))
      .orderBy(archiveItems.addedAt);
    return result.map((item) => ({
      ...item,
      addedAt: new Date(item.addedAt),
    })) as ArchiveItem[];
  },

  async getItemArchives(itemId, userId) {
    const result = await db
      .select({
        id: archives.id,
        name: archives.name,
        description: archives.description,
        userId: archives.userId,
        createdAt: archives.createdAt,
        updatedAt: archives.updatedAt,
      })
      .from(archives)
      .innerJoin(archiveItems, eq(archives.id, archiveItems.archiveId))
      .where(and(eq(archiveItems.itemId, itemId), eq(archives.userId, userId)))
      .orderBy(archives.name);
    return result.map((archive) => ({
      ...archive,
      createdAt: new Date(archive.createdAt),
      updatedAt: new Date(archive.updatedAt),
    })) as Archive[];
  },
};
