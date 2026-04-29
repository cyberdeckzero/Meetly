type DashboardMeeting = {
  status: string;
  actionItems?: Array<{ status?: string }>;
  summary?: {
    keyDecisions?: unknown[];
  } | null;
};

export function getDashboardMetrics(meetings: DashboardMeeting[]) {
  return meetings.reduce(
    (metrics, meeting) => {
      metrics.totalMeetings += 1;

      if (meeting.status === "ready") {
        metrics.readyMeetings += 1;
      }

      if (meeting.status === "processing" || meeting.status === "summary_ready") {
        metrics.processingMeetings += 1;
      }

      metrics.openActionItems +=
        meeting.actionItems?.filter((item) => item.status !== "done").length ?? 0;
      metrics.keyDecisions += meeting.summary?.keyDecisions?.length ?? 0;

      return metrics;
    },
    {
      totalMeetings: 0,
      readyMeetings: 0,
      processingMeetings: 0,
      openActionItems: 0,
      keyDecisions: 0,
    },
  );
}
