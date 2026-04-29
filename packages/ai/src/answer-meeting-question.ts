import { getMeetingAiLayer } from "./ai-layer";

type MeetingQuestionContext = {
  id: string;
  kind: string;
  content: string;
};

type AnswerMeetingQuestionInput = {
  question: string;
  context: MeetingQuestionContext[];
};

export async function answerMeetingQuestion(input: AnswerMeetingQuestionInput) {
  return getMeetingAiLayer().answerQuestion(input);
}
