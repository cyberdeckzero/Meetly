import { jsonResponse } from "@/lib/api";

const API_URL = process.env.API_URL || "http://localhost:3001";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetch(`${API_URL}/search`, {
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
    console.error("Error running deep research:", error);
    return jsonResponse({ error: "Failed to run deep research" }, { status: 500 });
  }
}
