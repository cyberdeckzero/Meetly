import { and, cosineDistance, desc, eq } from "drizzle-orm";
import type { MeetingActionItem, MeetingSummary } from "@meeting-intelligence/validation";
import { getDb } from "../client";
import {
  meetingDocuments,
  meetings,
  type NewMeetingDocumentRecord,
  type NewMeetingRecord,
} from "../schema";

export type MeetingDocumentKind =
  | "transcript_chunk"
  | "summary"
  | "decision"
  | "action_item";

type CreateMeetingInput = Pick<
  NewMeetingRecord,
  "userId" | "title" | "sourceFileName" | "sourceFileType" | "transcript"
>;

type SaveMeetingIntelligenceInput = {
  meetingId: string;
  summary: MeetingSummary;
  documents: Array<{
    kind: MeetingDocumentKind;
    sourceRef?: string;
    chunkIndex?: number;
    content: string;
    embedding: number[];
  }>;
};

type UpdateMeetingStatusInput = {
  meetingId: string;
  status: "processing" | "summary_ready" | "ready" | "failed";
};

type SaveMeetingSummaryInput = {
  meetingId: string;
  summary: MeetingSummary;
};

export async function createMeeting(input: CreateMeetingInput) {
  const [meeting] = await getDb()
    .insert(meetings)
    .values(input)
    .returning();

  if (!meeting) {
    throw new Error("Meeting could not be created.");
  }

  return meeting;
}

export async function saveMeetingIntelligence(input: SaveMeetingIntelligenceInput) {
  const db = getDb();

  return db.transaction(async (tx) => {
    await tx
      .update(meetings)
      .set({
        summary: input.summary,
        actionItems: input.summary.actionItems as MeetingActionItem[],
        status: "ready",
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, input.meetingId));

    await tx.delete(meetingDocuments).where(eq(meetingDocuments.meetingId, input.meetingId));

    if (input.documents.length > 0) {
      const values: NewMeetingDocumentRecord[] = input.documents.map((document) => ({
        meetingId: input.meetingId,
        kind: document.kind,
        sourceRef: document.sourceRef ?? null,
        chunkIndex: document.chunkIndex ?? 0,
        content: document.content,
        embedding: document.embedding,
      }));

      await tx.insert(meetingDocuments).values(values);
    }
  });
}

export async function saveMeetingSummary(input: SaveMeetingSummaryInput) {
  await getDb()
    .update(meetings)
    .set({
      summary: input.summary,
      actionItems: input.summary.actionItems as MeetingActionItem[],
      status: "summary_ready",
      updatedAt: new Date(),
    })
    .where(eq(meetings.id, input.meetingId));
}

export async function updateMeetingStatus(input: UpdateMeetingStatusInput) {
  await getDb()
    .update(meetings)
    .set({
      status: input.status,
      updatedAt: new Date(),
    })
    .where(eq(meetings.id, input.meetingId));
}

export async function listMeetings(userId: string) {
  return getDb()
    .select()
    .from(meetings)
    .where(eq(meetings.userId, userId))
    .orderBy(desc(meetings.createdAt));
}

export async function findMeetingById(meetingId: string, userId: string) {
  const [meeting] = await getDb()
    .select()
    .from(meetings)
    .where(and(eq(meetings.id, meetingId), eq(meetings.userId, userId)))
    .limit(1);

  return meeting ?? null;
}

export async function findMeetingByIdForProcessing(meetingId: string) {
  const [meeting] = await getDb()
    .select()
    .from(meetings)
    .where(eq(meetings.id, meetingId))
    .limit(1);

  return meeting ?? null;
}

export async function searchMeetingDocuments(
  meetingId: string,
  queryEmbedding: number[],
  limit = 6,
) {
  return getDb()
    .select({
      id: meetingDocuments.id,
      kind: meetingDocuments.kind,
      sourceRef: meetingDocuments.sourceRef,
      content: meetingDocuments.content,
      distance: cosineDistance(meetingDocuments.embedding, queryEmbedding),
    })
    .from(meetingDocuments)
    .where(eq(meetingDocuments.meetingId, meetingId))
    .orderBy(cosineDistance(meetingDocuments.embedding, queryEmbedding))
    .limit(limit);
}

export async function searchMeetingDocumentsAcrossMeetings(
  userId: string,
  queryEmbedding: number[],
  limit = 8,
) {
  return getDb()
    .select({
      id: meetingDocuments.id,
      meetingId: meetingDocuments.meetingId,
      meetingTitle: meetings.title,
      kind: meetingDocuments.kind,
      sourceRef: meetingDocuments.sourceRef,
      content: meetingDocuments.content,
      distance: cosineDistance(meetingDocuments.embedding, queryEmbedding),
    })
    .from(meetingDocuments)
    .innerJoin(meetings, eq(meetingDocuments.meetingId, meetings.id))
    .where(eq(meetings.userId, userId))
    .orderBy(cosineDistance(meetingDocuments.embedding, queryEmbedding))
    .limit(limit);
}
