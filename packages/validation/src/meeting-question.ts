import { z } from "zod";

export const meetingQuestionInputSchema = z.object({
  question: z.string().trim().min(3).max(500),
});

export type MeetingQuestionInput = z.infer<typeof meetingQuestionInputSchema>;
