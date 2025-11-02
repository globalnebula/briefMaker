import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Advertising briefs table
 */
export const briefs = mysqlTable("briefs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  
  // Brief tier classification
  tier: mysqlEnum("tier", ["tier1", "tier2", "tier3"]).default("tier1").notNull(),
  
  // Project Overview
  projectName: varchar("projectName", { length: 255 }),
  projectBackground: text("projectBackground"),
  objectives: text("objectives"),
  
  // Target Audience
  targetAudience: text("targetAudience"),
  demographics: text("demographics"),
  psychographics: text("psychographics"),
  painPoints: text("painPoints"),
  
  // Strategy
  keyInsight: text("keyInsight"),
  strategicAngle: text("strategicAngle"),
  singleMindedProposition: text("singleMindedProposition"),
  
  // Messaging
  keyMessages: text("keyMessages"),
  toneOfVoice: varchar("toneOfVoice", { length: 255 }),
  
  // Deliverables
  deliverables: text("deliverables"),
  specifications: text("specifications"),
  
  // Timeline & Budget
  timeline: text("timeline"),
  budget: varchar("budget", { length: 255 }),
  
  // Stakeholders
  stakeholders: text("stakeholders"),
  
  // Metadata
  status: mysqlEnum("status", ["draft", "in_review", "approved", "archived"]).default("draft").notNull(),
  version: int("version").default(1).notNull(),
  
  // AI generation metadata
  generatedFromUpload: boolean("generatedFromUpload").default(false).notNull(),
  originalBriefUrl: varchar("originalBriefUrl", { length: 512 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Brief = typeof briefs.$inferSelect;
export type InsertBrief = typeof briefs.$inferInsert;

/**
 * Brief versions for history tracking
 */
export const briefVersions = mysqlTable("briefVersions", {
  id: int("id").autoincrement().primaryKey(),
  briefId: int("briefId").notNull(),
  versionNumber: int("versionNumber").notNull(),
  
  // Snapshot of brief content at this version
  content: text("content").notNull(), // JSON string of brief fields
  
  changedBy: int("changedBy").notNull(),
  changeNote: text("changeNote"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BriefVersion = typeof briefVersions.$inferSelect;
export type InsertBriefVersion = typeof briefVersions.$inferInsert;

/**
 * Insights library for reuse across briefs
 */
export const insights = mysqlTable("insights", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  insightText: text("insightText").notNull(),
  category: varchar("category", { length: 100 }), // e.g., "behavioral", "emotional", "cultural"
  industry: varchar("industry", { length: 100 }),
  
  // Usage tracking
  timesUsed: int("timesUsed").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = typeof insights.$inferInsert;

/**
 * Tags for organizing briefs
 */
export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  color: varchar("color", { length: 7 }), // hex color
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Tag = typeof tags.$inferSelect;
export type InsertTag = typeof tags.$inferInsert;

/**
 * Brief-Tag relationship
 */
export const briefTags = mysqlTable("briefTags", {
  id: int("id").autoincrement().primaryKey(),
  briefId: int("briefId").notNull(),
  tagId: int("tagId").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BriefTag = typeof briefTags.$inferSelect;
export type InsertBriefTag = typeof briefTags.$inferInsert;
