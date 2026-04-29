"use client";

import { useState } from "react";
import { Button, Input, Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui";

interface MeetingCitation {
  id: string;
  sourceRef?: string;
  quote: string;
}

interface MeetingAnswer {
  status: "grounded" | "partial" | "not_found";
  answer: string;
  citations: MeetingCitation[];
  confidence: "high" | "medium" | "low";
}

export function MeetingChat({ meetingId }: { meetingId: string }) {
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<MeetingAnswer | null>(null);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || asking) return;

    setAsking(true);
    setAnswer(null);

    try {
      const response = await fetch(`/api/meetings/${meetingId}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error("Failed to get answer");
      }

      const data = await response.json();
      setAnswer(data.answer);
    } catch (err) {
      console.error("Error asking question:", err);
      setAnswer({
        status: "not_found",
        answer: "Sorry, I encountered an error while trying to answer your question.",
        citations: [],
        confidence: "low",
      });
    } finally {
      setAsking(false);
    }
  };

  return (
    <Card className="border-blue-500/10 bg-zinc-900/50 backdrop-blur-sm overflow-hidden">
      <CardHeader className="border-b border-white/5 bg-white/5">
        <CardTitle className="text-white flex items-center gap-2">
          <span className="text-blue-500">💬</span> Chat with Meeting
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Ask questions about this meeting&apos;s content, decisions, or action items.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleAskQuestion} className="flex gap-2 mb-6">
          <Input
            placeholder="What was decided about the project timeline?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={asking}
            className="flex-grow bg-white/5 border-white/10 text-white placeholder:text-zinc-600 rounded-xl"
          />
          <Button type="submit" disabled={asking || !question.trim()} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6">
            {asking ? "Thinking..." : "Ask"}
          </Button>
        </form>

        {answer && (
          <div className="mt-4 p-5 rounded-2xl bg-white/5 border border-white/10 animate-in fade-in slide-in-from-bottom-2">
            <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">
              {answer.answer}
            </p>
            
            {answer.citations.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/5">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-4">
                  Citations
                </h4>
                <div className="space-y-3">
                  {answer.citations.map((citation, idx) => (
                    <div key={idx} className="text-xs p-3 bg-zinc-950/50 rounded-xl border border-white/5 border-l-2 border-l-blue-500">
                      <p className="italic text-zinc-400 mb-2 leading-relaxed">&quot;{citation.quote}&quot;</p>
                      {citation.sourceRef && (
                        <div className="flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-blue-500" />
                          <span className="font-bold text-zinc-300">{citation.sourceRef}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
