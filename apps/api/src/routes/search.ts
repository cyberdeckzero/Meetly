import { searchMeetingsController } from "../controllers/search.controller";
import { errorResponse, methodNotAllowed } from "../http";
import { assertRateLimit, getRateLimitKey } from "../server/rate-limit";

export async function handleSearchRequest(request: Request, userId: string) {
  if (request.method !== "POST") {
    return methodNotAllowed();
  }

  try {
    await assertRateLimit({
      key: getRateLimitKey(request, "global-search"),
      limit: 30,
      windowMs: 60_000,
    });

    return await searchMeetingsController(request, userId);
  } catch (error) {
    return errorResponse(error, "Unable to search meetings right now.");
  }
}
