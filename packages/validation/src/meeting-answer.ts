import { z } from "zod";

export const meetingCitationSchema = z.object({
  sourceDocumentId: z.string().min(1),
  sourceRef: z.string().min(1).optional(),
  speaker: z.string().min(1).optional(),
  timestamp: z.string().min(1).optional(),
  supportingQuote: z.string().min(1),
});

export const meetingAnswerSchema = z.object({
  answer: z.string().min(1),
  answerStatus: z.enum(["grounded", "not_found"]),
  citations: z.array(meetingCitationSchema).max(6),
});

export type MeetingAnswer = z.infer<typeof meetingAnswerSchema>;
export type MeetingCitation = z.infer<typeof meetingCitationSchema>;
