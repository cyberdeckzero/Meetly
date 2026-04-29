import type { MeetingSummary } from "@meeting-intelligence/validation";

const DEFAULT_API_BASE_URL = "http://localhost:3001";

type ApiListMeetingsResponse = {
  meetings: Array<{
    id: string;
    title: string;
    sourceFileName: string;
    sourceFileType: string;
    transcript: string;
    summary: MeetingSummary | null;
    actionItems: MeetingSummary["actionItems"];
    status: "processing" | "summary_ready" | "ready" | "failed";
    createdAt: string | Date;
    updatedAt: string | Date;
  }>;
};

export type ApiMeeting = ApiListMeetingsResponse["meetings"][number];

type ApiMeetingResponse = {
  meeting: ApiMeeting;
};

export function buildApiUrl(path: string) {
  const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(
    /\/$/,
    "",
  );
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${baseUrl}${normalizedPath}`;
}

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    cache: "no-store",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}

export async function listMeetingsFromApi() {
  const payload = await fetchApi<ApiListMeetingsResponse>("/meetings");
  return payload.meetings;
}

export async function findMeetingFromApi(meetingId: string) {
  try {
    const payload = await fetchApi<ApiMeetingResponse>(
      `/meetings/${encodeURIComponent(meetingId)}`,
    );

    return payload.meeting;
  } catch (error) {
    if (error instanceof Error && error.message.includes("status 404")) {
      return null;
    }

    throw error;
  }
}
