import {
  createMeeting,
  findMeetingById,
  saveMeetingIntelligence,
  updateMeetingStatus,
  type MeetingDocumentKind,
} from "@meeting-intelligence/db";
import { embedDocuments, summarizeMeeting } from "@meeting-intelligence/ai";
import type { MeetingSummary } from "@meeting-intelligence/validation";
import { extractTranscriptFromUpload } from "../parsers";
import { chunkTranscript } from "../retrieval/chunk-transcript";

type ProcessMeetingUploadInput = {
  file: File;
};

type BuildMeetingDocumentInput = {
  summary: MeetingSummary;
  transcript: string;
};

type MeetingDocumentDraft = {
  kind: MeetingDocumentKind;
  sourceRef?: string;
  chunkIndex?: number;
  content: string;
};

function createMeetingTitleFromFileName(fileName: string) {
  const baseName = fileName.replace(/\.[^.]+$/, "");
  const normalized = baseName.replace(/[_-]+/g, " ").trim();

  return normalized.length > 0 ? normalized : "Untitled meeting";
}

function buildMeetingDocuments(input: BuildMeetingDocumentInput): MeetingDocumentDraft[] {
  const transcriptChunks = chunkTranscript(input.transcript).map((chunk) => ({
    kind: "transcript_chunk" as const,
    sourceRef: chunk.sourceRef,
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
  }));

  const summaryDocuments: MeetingDocumentDraft[] = [
    {
      kind: "summary",
      sourceRef: "summary:executive",
      content: input.summary.executiveSummary,
    },
    ...input.summary.keyDecisions.map((decision, index) => ({
      kind: "decision" as const,
      sourceRef: `decision:${index + 1}`,
      content: decision,
    })),
    ...input.summary.actionItems.map((actionItem, index) => ({
      kind: "action_item" as const,
      sourceRef: `action-item:${index + 1}`,
      content: `${actionItem.owner} owns ${actionItem.task}. Deadline: ${actionItem.deadline}. Status: ${actionItem.status}. Evidence: ${actionItem.sourceQuote}`,
    })),
  ];

  return [...transcriptChunks, ...summaryDocuments].filter((document) =>
    document.content.trim(),
  );
}

function assertEmbeddingCoverage(documents: MeetingDocumentDraft[], embeddings: number[][]) {
  if (documents.length !== embeddings.length) {
    throw new Error(
      `Embedding provider returned ${embeddings.length} embeddings for ${documents.length} documents.`,
    );
  }
}

export async function processMeetingUpload(input: ProcessMeetingUploadInput) {
  const transcript = await extractTranscriptFromUpload(input.file);

  if (!transcript) {
    throw new Error("No readable transcript text was extracted from the file.");
  }

  const meeting = await createMeeting({
    title: createMeetingTitleFromFileName(input.file.name),
    sourceFileName: input.file.name,
    sourceFileType: input.file.type,
    transcript,
  });

  try {
    const summary = await summarizeMeeting({ transcript });
    const documentDrafts = buildMeetingDocuments({ transcript, summary });
    const embeddings = await embedDocuments(documentDrafts.map((entry) => entry.content));
    assertEmbeddingCoverage(documentDrafts, embeddings);

    await saveMeetingIntelligence({
      meetingId: meeting.id,
      summary,
      documents: documentDrafts.map((entry, index) => ({
        ...entry,
        embedding: embeddings[index] ?? [],
      })),
    });

    const storedMeeting = await findMeetingById(meeting.id);

    if (!storedMeeting) {
      throw new Error("Meeting was created but could not be reloaded.");
    }

    return storedMeeting;
  } catch (error) {
    try {
      await updateMeetingStatus({
        meetingId: meeting.id,
        status: "failed",
      });
    } catch (statusError) {
      console.error("Failed to mark meeting processing as failed.", statusError);
    }

    throw error;
  }
}

export async function regenerateMeetingIntelligence(meetingId: string) {
  const meeting = await findMeetingById(meetingId);

  if (!meeting) {
    throw new Error("Meeting not found.");
  }

  const summary = await summarizeMeeting({ transcript: meeting.transcript });
  const documentDrafts = buildMeetingDocuments({
    transcript: meeting.transcript,
    summary,
  });
  const embeddings = await embedDocuments(documentDrafts.map((entry) => entry.content));
  assertEmbeddingCoverage(documentDrafts, embeddings);

  await saveMeetingIntelligence({
    meetingId,
    summary,
    documents: documentDrafts.map((entry, index) => ({
      ...entry,
      embedding: embeddings[index] ?? [],
    })),
  });

  const refreshedMeeting = await findMeetingById(meetingId);

  if (!refreshedMeeting) {
    throw new Error("Meeting was summarized but could not be reloaded.");
  }

  return refreshedMeeting;
}
