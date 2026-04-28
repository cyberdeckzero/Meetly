export class PublicApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "PublicApiError";
    this.status = status;
  }
}

export function redactSecrets(value: string) {
  return value
    .replace(/sk-[A-Za-z0-9_-]+/g, "[REDACTED]")
    .replace(/hf_[A-Za-z0-9_-]+/g, "[REDACTED]")
    .replace(/key-[A-Za-z0-9_-]+/g, "[REDACTED]")
    .replace(/(api[_-]?key|token|secret|password)=([^&\s]+)/gi, "$1=[REDACTED]");
}

export function getPublicError(error: unknown, fallback: string) {
  if (error instanceof PublicApiError) {
    return {
      message: error.message,
      status: error.status,
    };
  }

  return {
    message: fallback,
    status: 500,
  };
}

export function getSafeLogError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: redactSecrets(error.message),
      stack: error.stack ? redactSecrets(error.stack) : undefined,
    };
  }

  return redactSecrets(String(error));
}
