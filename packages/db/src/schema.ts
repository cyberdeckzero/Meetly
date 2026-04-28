import {
  pgEnum,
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

export const meetings = pgTable(
  "meetings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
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
