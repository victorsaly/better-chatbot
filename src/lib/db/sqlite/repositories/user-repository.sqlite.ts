import { User, UserPreferences, UserRepository } from "app-types/user";
import { sqliteDb as db } from "../db.sqlite";
import { users } from "../schema.sqlite";
import { eq } from "drizzle-orm";

export const sqliteUserRepository: UserRepository = {
  existsByEmail: async (email: string): Promise<boolean> => {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result.length > 0;
  },

  updateUser: async (
    id: string,
    user: Pick<User, "name" | "image">,
  ): Promise<User> => {
    const [result] = await db
      .update(users)
      .set({
        name: user.name,
        image: user.image,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, id))
      .returning();
    return {
      id: result.id,
      name: result.name!,
      email: result.email!,
      image: result.image,
      preferences: result.preferences
        ? JSON.parse(result.preferences)
        : undefined,
    };
  },

  updatePreferences: async (
    userId: string,
    preferences: UserPreferences,
  ): Promise<User> => {
    const [result] = await db
      .update(users)
      .set({
        preferences: JSON.stringify(preferences),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, userId))
      .returning();
    return {
      id: result.id,
      name: result.name!,
      email: result.email!,
      image: result.image,
      preferences: result.preferences
        ? JSON.parse(result.preferences)
        : undefined,
    };
  },

  getPreferences: async (userId: string) => {
    const [result] = await db
      .select({ preferences: users.preferences })
      .from(users)
      .where(eq(users.id, userId));
    return result?.preferences ? JSON.parse(result.preferences) : null;
  },

  findById: async (userId: string) => {
    const [result] = await db.select().from(users).where(eq(users.id, userId));
    if (!result) return null;
    return {
      ...result,
      preferences: result.preferences
        ? JSON.parse(result.preferences)
        : undefined,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    } as User;
  },
};
