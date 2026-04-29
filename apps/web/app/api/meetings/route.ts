import { jsonResponse } from "@/lib/api";

const API_URL = process.env.API_URL || "http://localhost:3001";

export async function GET(request: Request) {
  try {
    const response = await fetch(`${API_URL}/meetings`, {
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
    });
    const data = await response.json();
    return jsonResponse(data, { status: response.status });
  } catch (error) {
    return jsonResponse(
      { error: "Failed to fetch meetings" },
      { status: 500 }
    );
  }
}
