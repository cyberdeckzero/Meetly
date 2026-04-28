import { jsonResponse, notFound, optionsResponse } from "./http";
import {
  handleMeetingQuestionRequest,
  handleMeetingRequest,
  handleMeetingsRequest,
  handleMeetingSummaryRequest,
} from "./routes/meetings";
import { handleSearchRequest } from "./routes/search";

export async function handleApiRequest(request: Request) {
  if (request.method === "OPTIONS") {
    return optionsResponse();
  }

  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);

  if (segments.length === 1 && segments[0] === "health") {
    return jsonResponse({ status: "ok" });
  }

  if (segments.length === 1 && segments[0] === "meetings") {
    return handleMeetingsRequest(request);
  }

  if (segments.length === 2 && segments[0] === "meetings") {
    return handleMeetingRequest(request, decodeURIComponent(segments[1] ?? ""));
  }

  if (segments.length === 1 && segments[0] === "search") {
    return handleSearchRequest(request);
  }

  if (
    segments.length === 3 &&
    segments[0] === "meetings" &&
    segments[2] === "questions"
  ) {
    return handleMeetingQuestionRequest(request, decodeURIComponent(segments[1] ?? ""));
  }

  if (
    segments.length === 3 &&
    segments[0] === "meetings" &&
    segments[2] === "summary"
  ) {
    return handleMeetingSummaryRequest(request, decodeURIComponent(segments[1] ?? ""));
  }

  return notFound();
}
