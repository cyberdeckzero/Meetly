import { z, type ZodType } from "zod";
import { PublicApiError } from "../security/errors";

export const routeParamsSchema = z.object({
  meetingId: z.uuid(),
});

export async function validateJsonBody<T>(request: Request, schema: ZodType<T>) {
  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    throw new PublicApiError(parsed.error.issues[0]?.message ?? "Invalid request body.", 400);
  }

  return parsed.data;
}

export async function validateFormFile(request: Request, fieldName: string) {
  const formData = await request.formData();
  const file = formData.get(fieldName);

  if (!(file instanceof File)) {
    throw new PublicApiError("A transcript file is required.", 400);
  }

  return file;
}

export function validateRouteParams<T>(params: unknown, schema: ZodType<T>) {
  const parsed = schema.safeParse(params);

  if (!parsed.success) {
    throw new PublicApiError(parsed.error.issues[0]?.message ?? "Invalid route parameter.", 400);
  }

  return parsed.data;
}
