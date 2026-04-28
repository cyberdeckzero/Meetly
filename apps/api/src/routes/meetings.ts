import { listMeetings } from "@meeting-intelligence/db";
import { errorResponse, jsonResponse, methodNotAllowed } from "../http";
import { assertRateLimit, getRateLimitKey } from "../server/rate-limit";
import {
  processMeetingUpload,
  regenerateMeetingIntelligence,
} from "../server/services/meeting-intelligence";
import { answerQuestionAboutMeeting } from "../server/services/meeting-question-service";

export async function handleMeetingsRequest(request: Request) {
  if (request.method === "GET") {
    const meetings = await listMeetings();
    return jsonResponse({ meetings });
  }

  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    assertRateLimit({
      key: getRateLimitKey(request, "upload"),
      limit: 10,
      windowMs: 60_000,
    });

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonResponse({ error: "A transcript file is required." }, { status: 400 });
    }

    const meeting = await processMeetingUpload({
      file,
    });

    return jsonResponse({ meeting }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Unable to process meeting transcript.");
  }
}

export async function handleMeetingQuestionRequest(request: Request, meetingId: string) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    assertRateLimit({
      key: getRateLimitKey(request, "meeting-question"),
      limit: 30,
      windowMs: 60_000,
    });

    const body = (await request.json()) as { question?: string };
    const answer = await answerQuestionAboutMeeting({
      meetingId,
      question: body.question ?? "",
    });

    return jsonResponse({ answer });
  } catch (error) {
    return errorResponse(error, "Unable to answer meeting question.");
  }
}

export async function handleMeetingSummaryRequest(request: Request, meetingId: string) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    assertRateLimit({
      key: getRateLimitKey(request, "summary"),
      limit: 10,
      windowMs: 60_000,
    });

    const meeting = await regenerateMeetingIntelligence(meetingId);

    return jsonResponse({ meeting });
  } catch (error) {
    return errorResponse(error, "Unable to regenerate meeting intelligence.");
  }
}
