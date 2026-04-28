import { z } from "zod";

export const meetingActionItemSchema = z.object({
  owner: z.string().min(1),
  task: z.string().min(1),
  deadline: z.string().min(1),
  status: z.enum(["open", "inferred", "done", "unspecified"]),
  sourceQuote: z.string().min(1),
});

export const meetingSummarySchema = z.object({
  executiveSummary: z.string().min(1),
  keyDecisions: z.array(z.string().min(1)).max(12),
  actionItems: z.array(meetingActionItemSchema).max(20),
});

export type MeetingActionItem = z.infer<typeof meetingActionItemSchema>;
export type MeetingSummary = z.infer<typeof meetingSummarySchema>;
