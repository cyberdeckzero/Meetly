import { findMeetingById, listMeetings } from "@meeting-intelligence/db";
import { jsonResponse } from "../http";
import { validateFormFile } from "../middleware/validate-request";
import { enqueueMeetingProcessing } from "../server/queue/meeting-processing-queue";
import {
  createMeetingFromUpload,
  regenerateMeetingIntelligence,
} from "../server/services/meeting-intelligence";

export async function listMeetingsController() {
  const meetings = await listMeetings();

  return jsonResponse({ meetings });
}

export async function getMeetingController(meetingId: string) {
  const meeting = await findMeetingById(meetingId);

  if (!meeting) {
    return jsonResponse({ error: "Meeting not found." }, { status: 404 });
  }

  return jsonResponse({ meeting });
}

export async function createMeetingController(request: Request) {
  const file = await validateFormFile(request, "file");
  const meeting = await createMeetingFromUpload({ file });
  await enqueueMeetingProcessing(meeting.id);

  return jsonResponse({ meeting }, { status: 202 });
}

export async function regenerateMeetingSummaryController(meetingId: string) {
  const meeting = await regenerateMeetingIntelligence(meetingId);

  return jsonResponse({ meeting });
}
