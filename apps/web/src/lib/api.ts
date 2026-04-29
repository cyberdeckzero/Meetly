type JsonResponseInit = ResponseInit & {
  cors?: boolean;
};

const DEFAULT_CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,x-forwarded-for,x-real-ip",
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
