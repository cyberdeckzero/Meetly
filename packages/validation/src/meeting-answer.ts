import { z } from "zod";

export const meetingCitationSchema = z.object({
  id: z.string().min(1),
  meetingId: z.string().min(1).optional(),
  meetingTitle: z.string().min(1).optional(),
  sourceRef: z.string().min(1).optional(),
  quote: z.string().min(1),
});

export const meetingAnswerSchema = z.object({
  status: z.enum(["grounded", "partial", "not_found"]),
  answer: z.string().min(1),
  citations: z.array(meetingCitationSchema).max(6),
  confidence: z.enum(["high", "medium", "low"]),
});

export type MeetingAnswer = z.infer<typeof meetingAnswerSchema>;
export type MeetingCitation = z.infer<typeof meetingCitationSchema>;
