import { createServer, type IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { handleApiRequest } from "./app";
import { getSafeLogError } from "./security/errors";

const port = Number(process.env.API_PORT ?? 3001);

function createRequestFromIncomingMessage(incomingRequest: IncomingMessage) {
  const host = incomingRequest.headers.host ?? `localhost:${port}`;
  const url = new URL(incomingRequest.url ?? "/", `http://${host}`);
  const headers = new Headers();

  for (const [key, value] of Object.entries(incomingRequest.headers)) {
    if (Array.isArray(value)) {
      headers.set(key, value.join(", "));
    } else if (value !== undefined) {
      headers.set(key, value);
    }
  }

  const method = incomingRequest.method ?? "GET";
  const hasBody = !["GET", "HEAD"].includes(method);
  const init: RequestInit & { duplex?: "half" } = {
    method,
    headers,
  };

  if (hasBody) {
    init.body = Readable.toWeb(incomingRequest) as unknown as BodyInit;
    init.duplex = "half";
  }

  return new Request(url, init);
}

const server = createServer(async (incomingRequest, serverResponse) => {
  try {
    const response = await handleApiRequest(createRequestFromIncomingMessage(incomingRequest));
    serverResponse.statusCode = response.status;
    response.headers.forEach((value, key) => {
      serverResponse.setHeader(key, value);
    });

    const body = Buffer.from(await response.arrayBuffer());
    serverResponse.end(body);
  } catch (error) {
    console.error("Unhandled API error.", getSafeLogError(error));
    serverResponse.statusCode = 500;
    serverResponse.setHeader("content-type", "application/json");
    serverResponse.end(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error.",
      }),
    );
  }
});

server.listen(port, () => {
  console.log(`Meeting Intelligence API listening on http://localhost:${port}`);
});
