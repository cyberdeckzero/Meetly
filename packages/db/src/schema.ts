import {
  pgEnum,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  vector,
} from "drizzle-orm/pg-core";
import type {
  MeetingActionItem,
  MeetingSummary,
} from "@meeting-intelligence/validation";

export const VECTOR_DIMENSIONS = 384;

export const meetingStatusEnum = pgEnum("meeting_status", [
  "processing",
  "summary_ready",
  "ready",
  "failed",
]);

export const meetingDocumentKindEnum = pgEnum("meeting_document_kind", [
  "transcript_chunk",
  "summary",
  "decision",
  "action_item",
]);

export const authUsers = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authSessions = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index("session_user_id_idx").on(table.userId),
  }),
);

export const authAccounts = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    idToken: text("id_token"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index("account_user_id_idx").on(table.userId),
  }),
);

export const authVerifications = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authSchema = {
  user: authUsers,
  session: authSessions,
  account: authAccounts,
  verification: authVerifications,
};

export const meetings = pgTable(
  "meetings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").references(() => authUsers.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    sourceFileName: varchar("source_file_name", { length: 255 }).notNull(),
    sourceFileType: varchar("source_file_type", { length: 64 }).notNull(),
    transcript: text("transcript").notNull(),
    summary: jsonb("summary").$type<MeetingSummary | null>().default(null),
    actionItems: jsonb("action_items")
      .$type<MeetingActionItem[]>()
      .notNull()
      .default([]),
    status: meetingStatusEnum("status").notNull().default("processing"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index("meetings_user_id_idx").on(table.userId),
    createdAtIdx: index("meetings_created_at_idx").on(table.createdAt),
  }),
);

export const meetingDocuments = pgTable(
  "meeting_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meetings.id, { onDelete: "cascade" }),
    kind: meetingDocumentKindEnum("kind").notNull(),
    sourceRef: varchar("source_ref", { length: 120 }),
    chunkIndex: integer("chunk_index").notNull().default(0),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: VECTOR_DIMENSIONS }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    meetingIdIdx: index("meeting_documents_meeting_id_idx").on(table.meetingId),
    kindIdx: index("meeting_documents_kind_idx").on(table.kind),
    embeddingHnswIdx: index("meeting_documents_embedding_hnsw_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"),
    ),
  }),
);

export type MeetingRecord = typeof meetings.$inferSelect;
export type NewMeetingRecord = typeof meetings.$inferInsert;
export type MeetingDocumentRecord = typeof meetingDocuments.$inferSelect;
export type NewMeetingDocumentRecord = typeof meetingDocuments.$inferInsert;
