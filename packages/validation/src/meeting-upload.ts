import { z } from "zod";

export const MAX_MEETING_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const SUPPORTED_MEETING_FILE_TYPES = ["text/plain", "application/pdf"] as const;

export const meetingUploadSchema = z.object({
  name: z
    .string()
    .min(1)
    .refine((value) => /\.(txt|pdf)$/i.test(value), {
      message: "Only .txt and .pdf files are supported.",
    }),
  type: z.enum(SUPPORTED_MEETING_FILE_TYPES, {
    error: "Only TXT and PDF uploads are supported.",
  }),
  size: z
    .number()
    .int()
    .nonnegative()
    .max(MAX_MEETING_FILE_SIZE_BYTES, "File exceeds the 10 MB upload limit."),
});

export type MeetingUploadCandidate = {
  name: string;
  type: string;
  size: number;
};

export function validateMeetingUpload(candidate: MeetingUploadCandidate) {
  return meetingUploadSchema.safeParse(candidate);
}
