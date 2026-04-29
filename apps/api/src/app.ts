import { jsonResponse, notFound, optionsResponse } from "./http";
import { getSessionFromHeaders, auth } from "@meeting-intelligence/auth";
import {
  handleMeetingQuestionRequest,
  handleMeetingRequest,
  handleMeetingsRequest,
  handleMeetingSummaryRequest,
} from "./routes/meetings";
import { handleSearchRequest } from "./routes/search";

async function requireSession(request: Request) {
  const session = await getSessionFromHeaders(request.headers);

  if (!session) {
    return null;
  }

  return session;
}

export async function handleApiRequest(request: Request) {
  if (request.method === "OPTIONS") {
    return optionsResponse();
  }

  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);

  if (segments[0] === "api" && segments[1] === "auth") {
    return auth.handler(request);
  }

  if (segments.length === 1 && segments[0] === "health") {
    return jsonResponse({ status: "ok" });
  }

  const session = await requireSession(request);

  if (!session) {
    return jsonResponse({ error: "Unauthorized." }, { status: 401 });
  }

  if (segments.length === 1 && segments[0] === "meetings") {
    return handleMeetingsRequest(request, session.user.id);
  }

  if (segments.length === 2 && segments[0] === "meetings") {
    return handleMeetingRequest(
      request,
      decodeURIComponent(segments[1] ?? ""),
      session.user.id,
    );
  }

  if (segments.length === 1 && segments[0] === "search") {
    return handleSearchRequest(request, session.user.id);
  }

  if (
    segments.length === 3 &&
    segments[0] === "meetings" &&
    segments[2] === "questions"
  ) {
    return handleMeetingQuestionRequest(
      request,
      decodeURIComponent(segments[1] ?? ""),
      session.user.id,
    );
  }

  if (
    segments.length === 3 &&
    segments[0] === "meetings" &&
    segments[2] === "summary"
  ) {
    return handleMeetingSummaryRequest(
      request,
      decodeURIComponent(segments[1] ?? ""),
      session.user.id,
    );
  }

  return notFound();
}
