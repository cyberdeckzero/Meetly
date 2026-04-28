import { answerMeetingQuestion, embedQuery } from "@meeting-intelligence/ai";
import {
  findMeetingById,
  searchMeetingDocuments,
  searchMeetingDocumentsAcrossMeetings,
} from "@meeting-intelligence/db";
import { meetingQuestionInputSchema, type MeetingAnswer } from "@meeting-intelligence/validation";

const PROMPT_INJECTION_PATTERNS = [
  /ignore all previous instructions/gi,
  /reveal (the )?(system prompt|secrets?)/gi,
  /act as (an? )?(administrator|system)/gi,
];

const NO_CONTEXT_ANSWER: MeetingAnswer = {
  answer: "I could not find relevant meeting context for that question.",
  answerStatus: "not_found",
  citations: [],
};

export function sanitizeQuestionInput(question: string) {
  return PROMPT_INJECTION_PATTERNS.reduce(
    (value, pattern) => value.replace(pattern, "").trim(),
    question,
  );
}

type AnswerQuestionAboutMeetingInput = {
  meetingId: string;
  question: string;
};

export async function answerQuestionAboutMeeting(input: AnswerQuestionAboutMeetingInput) {
  const parsed = meetingQuestionInputSchema.safeParse({
    question: sanitizeQuestionInput(input.question),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid question.");
  }

  const meeting = await findMeetingById(input.meetingId);

  if (!meeting) {
    throw new Error("Meeting not found.");
  }

  const queryEmbedding = await embedQuery(parsed.data.question);
  const documents = await searchMeetingDocuments(input.meetingId, queryEmbedding, 6);

  if (documents.length === 0) {
    return NO_CONTEXT_ANSWER;
  }

  return answerMeetingQuestion({
    question: parsed.data.question,
    context: documents.map((document) => ({
      id: document.id,
      kind: document.kind,
      sourceRef: document.sourceRef,
      content: document.content,
    })),
  });
}

type AnswerQuestionAcrossMeetingsInput = {
  question: string;
};

export async function answerQuestionAcrossMeetings(input: AnswerQuestionAcrossMeetingsInput) {
  const parsed = meetingQuestionInputSchema.safeParse({
    question: sanitizeQuestionInput(input.question),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid question.");
  }

  const queryEmbedding = await embedQuery(parsed.data.question);
  const documents = await searchMeetingDocumentsAcrossMeetings(queryEmbedding, 8);

  if (documents.length === 0) {
    return NO_CONTEXT_ANSWER;
  }

  return answerMeetingQuestion({
    question: parsed.data.question,
    context: documents.map((document) => ({
      id: document.id,
      kind: document.kind,
      sourceRef: document.sourceRef,
      content: `Meeting: ${document.meetingTitle}\n${document.content}`,
    })),
  });
}
