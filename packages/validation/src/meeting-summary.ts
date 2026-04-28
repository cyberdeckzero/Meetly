import { z } from "zod";

export const meetingActionItemSchema = z.object({
  owner: z.string().min(1),
  suggestedBy: z.string().min(1).optional(),
  committedBy: z.string().min(1).optional(),
  task: z.string().min(1),
  deadline: z.string().min(1),
  status: z.enum(["open", "inferred", "done", "unspecified"]),
  sourceQuote: z.string().min(1),
});

export const meetingClassifiedItemSchema = z.object({
  type: z.enum(["decision", "recommendation", "instruction", "action_item"]),
  text: z.string().min(1),
  owner: z.string().min(1).optional(),
  suggestedBy: z.string().min(1).optional(),
  committedBy: z.string().min(1).optional(),
  sourceQuote: z.string().min(1),
});

export const meetingSummarySchema = z.object({
  executiveSummary: z.string().min(1),
  keyDecisions: z.array(z.string().min(1)).max(20),
  classifiedItems: z.array(meetingClassifiedItemSchema).max(80).default([]),
  actionItems: z.array(meetingActionItemSchema).max(40),
});

export type MeetingActionItem = z.infer<typeof meetingActionItemSchema>;
export type MeetingClassifiedItem = z.infer<typeof meetingClassifiedItemSchema>;
export type MeetingSummary = z.infer<typeof meetingSummarySchema>;
