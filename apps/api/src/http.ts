type JsonResponseInit = ResponseInit & {
  cors?: boolean;
};

const DEFAULT_CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,x-forwarded-for,x-real-ip",
};

export function jsonResponse(body: unknown, init: JsonResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json");

  if (init.cors ?? true) {
    for (const [key, value] of Object.entries(DEFAULT_CORS_HEADERS)) {
      headers.set(key, value);
    }
  }

  return new Response(JSON.stringify(body), {
    ...init,
    headers,
  });
}

export function optionsResponse() {
  return new Response(null, {
    status: 204,
    headers: DEFAULT_CORS_HEADERS,
  });
}

export function methodNotAllowed() {
  return jsonResponse({ error: "Method not allowed." }, { status: 405 });
}

export function notFound() {
  return jsonResponse({ error: "Route not found." }, { status: 404 });
}

export function errorResponse(error: unknown, fallback: string, status = 400) {
  return jsonResponse(
    {
      error: error instanceof Error ? error.message : fallback,
    },
    { status },
  );
}
