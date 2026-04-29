import {
  createMeeting,
  findMeetingByIdForProcessing,
  saveMeetingIntelligence,
  saveMeetingSummary,
  updateMeetingStatus,
  type MeetingDocumentKind,
} from "@meeting-intelligence/db";
import { embedDocuments, summarizeMeeting } from "@meeting-intelligence/ai";
import type { MeetingSummary } from "@meeting-intelligence/validation";
import { extractTranscriptFromUpload } from "../parsers";
import { chunkTranscript } from "../retrieval/chunk-transcript";
import { getSafeLogError } from "../../security/errors";

type ProcessMeetingUploadInput = {
  file: File;
  userId: string;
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
      content: [
        `Decision: ${decision.decision}.`,
        `Owner: ${decision.owner}.`,
        `Confidence: ${decision.confidence}.`,
        `Evidence: ${decision.sourceQuote}`,
      ].join(" "),
    })),
    ...(input.summary.classifiedItems ?? []).map((item, index) => ({
      kind: "decision" as const,
      sourceRef: `${item.type}:${index + 1}`,
      content: [
        `Type: ${item.type}.`,
        `Text: ${item.text}`,
        item.owner ? `Owner: ${item.owner}.` : "",
        item.suggestedBy ? `Suggested by: ${item.suggestedBy}.` : "",
        item.committedBy ? `Committed by: ${item.committedBy}.` : "",
        `Confidence: ${item.confidence}.`,
        `Evidence: ${item.sourceQuote}`,
      ]
        .filter(Boolean)
        .join(" "),
    })),
    ...input.summary.actionItems.map((actionItem, index) => ({
      kind: "action_item" as const,
      sourceRef: `action-item:${index + 1}`,
      content: [
        `${actionItem.owner} owns ${actionItem.task}.`,
        actionItem.suggestedBy ? `Suggested by: ${actionItem.suggestedBy}.` : "",
        actionItem.committedBy ? `Committed by: ${actionItem.committedBy}.` : "",
        `Deadline: ${actionItem.deadline}.`,
        `Deadline type: ${actionItem.deadlineType}.`,
        `Status: ${actionItem.status}.`,
        `Confidence: ${actionItem.confidence}.`,
        `Evidence: ${actionItem.sourceQuote}`,
      ]
        .filter(Boolean)
        .join(" "),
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
  const meeting = await createMeetingFromUpload(input);

  await processMeetingIntelligence(meeting.id);

  const storedMeeting = await findMeetingByIdForProcessing(meeting.id);

  if (!storedMeeting) {
    throw new Error("Meeting was created but could not be reloaded.");
  }

  return storedMeeting;
}

export async function createMeetingFromUpload(input: ProcessMeetingUploadInput) {
  const transcript = await extractTranscriptFromUpload(input.file);

  if (!transcript) {
    throw new Error("No readable transcript text was extracted from the file.");
  }

  const meeting = await createMeeting({
    userId: input.userId,
    title: createMeetingTitleFromFileName(input.file.name),
    sourceFileName: input.file.name,
    sourceFileType: input.file.type,
    transcript,
  });

  return meeting;
}

export async function processMeetingIntelligence(meetingId: string) {
  const meeting = await findMeetingByIdForProcessing(meetingId);

  if (!meeting) {
    throw new Error("Meeting not found.");
  }

  try {
    const summary =
      meeting.summary && meeting.status === "summary_ready"
        ? meeting.summary
        : await summarizeMeeting({ transcript: meeting.transcript });

    if (meeting.status !== "summary_ready") {
      await saveMeetingSummary({
        meetingId,
        summary,
      });
    }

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

  } catch (error) {
    try {
      await updateMeetingStatus({
        meetingId,
        status: "failed",
      });
    } catch (statusError) {
      console.error(
        "Failed to mark meeting processing as failed.",
        getSafeLogError(statusError),
      );
    }

    throw error;
  }
}

export async function regenerateMeetingIntelligence(meetingId: string) {
  await processMeetingIntelligence(meetingId);

  const refreshedMeeting = await findMeetingByIdForProcessing(meetingId);

  if (!refreshedMeeting) {
    throw new Error("Meeting was summarized but could not be reloaded.");
  }

  return refreshedMeeting;
}
