import {
  createMeetingController,
  getMeetingController,
  listMeetingsController,
  regenerateMeetingSummaryController,
} from "../controllers/meetings.controller";
import { answerMeetingQuestionController } from "../controllers/questions.controller";
import { errorResponse, methodNotAllowed } from "../http";
import {
  routeParamsSchema,
  validateRouteParams,
} from "../middleware/validate-request";
import { assertRateLimit, getRateLimitKey } from "../server/rate-limit";

export async function handleMeetingsRequest(request: Request, userId: string) {
  if (request.method === "GET") {
    return listMeetingsController(userId);
  }

  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    await assertRateLimit({
      key: getRateLimitKey(request, "upload"),
      limit: 10,
      windowMs: 60_000,
    });

    return await createMeetingController(request, userId);
  } catch (error) {
    return errorResponse(error, "Unable to process meeting transcript.");
  }
}

export async function handleMeetingRequest(
  request: Request,
  meetingId: string,
  userId: string,
) {
  if (request.method !== "GET") {
    return methodNotAllowed();
  }

  try {
    const params = validateRouteParams({ meetingId }, routeParamsSchema);

    return await getMeetingController(params.meetingId, userId);
  } catch (error) {
    return errorResponse(error, "Unable to load meeting.");
  }
}

export async function handleMeetingQuestionRequest(
  request: Request,
  meetingId: string,
  userId: string,
) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    await assertRateLimit({
      key: getRateLimitKey(request, "meeting-question"),
      limit: 30,
      windowMs: 60_000,
    });

    const params = validateRouteParams({ meetingId }, routeParamsSchema);

    return await answerMeetingQuestionController(request, params.meetingId, userId);
  } catch (error) {
    return errorResponse(error, "Unable to answer meeting question.");
  }
}

export async function handleMeetingSummaryRequest(
  request: Request,
  meetingId: string,
  userId: string,
) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    await assertRateLimit({
      key: getRateLimitKey(request, "summary"),
      limit: 10,
      windowMs: 60_000,
    });

    const params = validateRouteParams({ meetingId }, routeParamsSchema);

    return await regenerateMeetingSummaryController(params.meetingId, userId);
  } catch (error) {
    return errorResponse(error, "Unable to regenerate meeting intelligence.");
  }
}
