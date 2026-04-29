import { z } from "zod";

export const meetingActionItemSchema = z.object({
  owner: z.string().min(1),
  suggestedBy: z.string().min(1).optional(),
  committedBy: z.string().min(1).optional(),
  task: z.string().min(1),
  deadline: z.string().min(1),
  deadlineType: z.enum(["explicit", "inferred", "unspecified"]),
  status: z.enum(["open", "done", "blocked", "unspecified"]),
  sourceQuote: z.string().min(1),
  confidence: z.enum(["high", "medium", "low"]),
});

export const meetingClassifiedItemSchema = z.object({
  type: z.enum(["instruction", "recommendation", "risk", "question", "follow_up"]),
  text: z.string().min(1),
  owner: z.string().min(1).optional(),
  suggestedBy: z.string().min(1).optional(),
  committedBy: z.string().min(1).optional(),
  sourceQuote: z.string().min(1),
  confidence: z.enum(["high", "medium", "low"]),
});

export const meetingDecisionSchema = z.object({
  decision: z.string().min(1),
  owner: z.string().min(1),
  sourceQuote: z.string().min(1),
  confidence: z.enum(["high", "medium", "low"]),
});

export const meetingSummarySchema = z.object({
  executiveSummary: z.string().min(1),
  keyDecisions: z.array(meetingDecisionSchema).max(20),
  classifiedItems: z.array(meetingClassifiedItemSchema).max(80).default([]),
  actionItems: z.array(meetingActionItemSchema).max(40),
});

export type MeetingActionItem = z.infer<typeof meetingActionItemSchema>;
export type MeetingClassifiedItem = z.infer<typeof meetingClassifiedItemSchema>;
export type MeetingDecision = z.infer<typeof meetingDecisionSchema>;
export type MeetingSummary = z.infer<typeof meetingSummarySchema>;
