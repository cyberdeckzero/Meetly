import { errorResponse, jsonResponse, methodNotAllowed } from "../http";
import { assertRateLimit, getRateLimitKey } from "../server/rate-limit";
import { answerQuestionAcrossMeetings } from "../server/services/meeting-question-service";

export async function handleSearchRequest(request: Request) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    assertRateLimit({
      key: getRateLimitKey(request, "global-search"),
      limit: 30,
      windowMs: 60_000,
    });

    const body = (await request.json()) as { question?: string };
    const answer = await answerQuestionAcrossMeetings({
      question: body.question ?? "",
    });

    return jsonResponse({ answer });
  } catch (error) {
    return errorResponse(error, "Unable to search meetings right now.");
  }
}
