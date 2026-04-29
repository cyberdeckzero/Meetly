import { meetingQuestionInputSchema } from "@meeting-intelligence/validation";
import { jsonResponse } from "../http";
import { validateJsonBody } from "../middleware/validate-request";
import { answerQuestionAcrossMeetings } from "../server/services/meeting-question-service";

export async function searchMeetingsController(request: Request, userId: string) {
  const body = await validateJsonBody(request, meetingQuestionInputSchema);
  const answer = await answerQuestionAcrossMeetings({
    userId,
    question: body.question,
  });

  return jsonResponse({ answer });
}
