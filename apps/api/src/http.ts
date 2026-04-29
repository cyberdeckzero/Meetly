import { getPublicError } from "./security/errors";

type JsonResponseInit = ResponseInit & {
  cors?: boolean;
};

const DEFAULT_CORS_HEADERS = {
  "access-control-allow-origin": process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,x-forwarded-for,x-real-ip,cookie",
  "access-control-allow-credentials": "true",
};

const DEFAULT_SECURITY_HEADERS = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
};

export function jsonResponse(body: unknown, init: JsonResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json");
  for (const [key, value] of Object.entries(DEFAULT_SECURITY_HEADERS)) {
    headers.set(key, value);
  }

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
    headers: {
      ...DEFAULT_CORS_HEADERS,
      ...DEFAULT_SECURITY_HEADERS,
    },
  });
}

export function methodNotAllowed() {
  return jsonResponse({ error: "Method not allowed." }, { status: 405 });
}

export function notFound() {
  return jsonResponse({ error: "Route not found." }, { status: 404 });
}

export function errorResponse(error: unknown, fallback: string, status = 500) {
  const publicError = getPublicError(error, fallback);

  return jsonResponse(
    {
      error: publicError.message,
    },
    { status: publicError.status === 500 ? status : publicError.status },
  );
}
