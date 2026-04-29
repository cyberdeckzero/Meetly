import { findMeetingById, listMeetings } from "@meeting-intelligence/db";
import { jsonResponse } from "../http";
import { validateFormFile } from "../middleware/validate-request";
import { enqueueMeetingProcessing } from "../server/queue/meeting-processing-queue";
import {
  createMeetingFromUpload,
  regenerateMeetingIntelligence,
} from "../server/services/meeting-intelligence";

export async function listMeetingsController(userId: string) {
  const meetings = await listMeetings(userId);

  return jsonResponse({ meetings });
}

export async function getMeetingController(meetingId: string, userId: string) {
  const meeting = await findMeetingById(meetingId, userId);

  if (!meeting) {
    return jsonResponse({ error: "Meeting not found." }, { status: 404 });
  }

  return jsonResponse({ meeting });
}

export async function createMeetingController(request: Request, userId: string) {
  const file = await validateFormFile(request, "file");
  const meeting = await createMeetingFromUpload({ file, userId });
  await enqueueMeetingProcessing(meeting.id);

  return jsonResponse({ meeting }, { status: 202 });
}

export async function regenerateMeetingSummaryController(
  meetingId: string,
  userId: string,
) {
  const existingMeeting = await findMeetingById(meetingId, userId);

  if (!existingMeeting) {
    return jsonResponse({ error: "Meeting not found." }, { status: 404 });
  }

  const meeting = await regenerateMeetingIntelligence(meetingId);

  return jsonResponse({ meeting });
}
