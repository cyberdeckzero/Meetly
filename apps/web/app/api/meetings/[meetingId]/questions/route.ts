import { jsonResponse } from "@/lib/api";

const API_URL = process.env.API_URL || "http://localhost:3001";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const { meetingId } = await params;
    const body = await request.json();

    const response = await fetch(`${API_URL}/meetings/${meetingId}/questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: request.headers.get("cookie") ?? "",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return jsonResponse(data, { status: response.status });
  } catch (error) {
    console.error("Error answering meeting question:", error);
    return jsonResponse(
      { error: "Failed to answer question" },
      { status: 500 }
    );
  }
}
