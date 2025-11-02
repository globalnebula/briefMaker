import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  briefs, 
  InsertBrief, 
  Brief,
  briefVersions,
  InsertBriefVersion,
  insights,
  InsertInsight,
  tags,
  InsertTag,
  briefTags,
  InsertBriefTag
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Brief operations
export async function createBrief(brief: InsertBrief) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(briefs).values(brief);
  return result;
}

export async function getBriefById(briefId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(briefs).where(eq(briefs.id, briefId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserBriefs(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(briefs).where(eq(briefs.userId, userId)).orderBy(desc(briefs.updatedAt));
}

export async function updateBrief(briefId: number, updates: Partial<Brief>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(briefs).set(updates).where(eq(briefs.id, briefId));
}

export async function deleteBrief(briefId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(briefs).where(eq(briefs.id, briefId));
}

// Brief version operations
export async function createBriefVersion(version: InsertBriefVersion) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(briefVersions).values(version);
}

export async function getBriefVersions(briefId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(briefVersions).where(eq(briefVersions.briefId, briefId)).orderBy(desc(briefVersions.versionNumber));
}

// Insight operations
export async function createInsight(insight: InsertInsight) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(insights).values(insight);
}

export async function getUserInsights(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(insights).where(eq(insights.userId, userId)).orderBy(desc(insights.timesUsed));
}

export async function incrementInsightUsage(insightId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const insight = await db.select().from(insights).where(eq(insights.id, insightId)).limit(1);
  if (insight.length === 0) return;

  const currentUsage = insight[0].timesUsed || 0;
  return db.update(insights).set({ timesUsed: currentUsage + 1 }).where(eq(insights.id, insightId));
}

// Tag operations
export async function createTag(tag: InsertTag) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(tags).values(tag);
}

export async function getAllTags() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(tags);
}

export async function addBriefTag(briefTag: InsertBriefTag) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(briefTags).values(briefTag);
}

export async function getBriefTags(briefId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select({
    id: tags.id,
    name: tags.name,
    color: tags.color,
  }).from(briefTags).innerJoin(tags, eq(briefTags.tagId, tags.id)).where(eq(briefTags.briefId, briefId));
}
