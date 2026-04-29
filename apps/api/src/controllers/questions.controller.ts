import { meetingQuestionInputSchema } from "@meeting-intelligence/validation";
import { jsonResponse } from "../http";
import { validateJsonBody } from "../middleware/validate-request";
import { answerQuestionAboutMeeting } from "../server/services/meeting-question-service";

export async function answerMeetingQuestionController(
  request: Request,
  meetingId: string,
  userId: string,
) {
  const body = await validateJsonBody(request, meetingQuestionInputSchema);
  const answer = await answerQuestionAboutMeeting({
    meetingId,
    userId,
    question: body.question,
  });

  return jsonResponse({ answer });
}
