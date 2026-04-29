import { expect, test } from "vitest";
import { getDashboardMetrics } from "@/lib/dashboard-metrics";

test("getDashboardMetrics derives product stats from real meetings", () => {
  const metrics = getDashboardMetrics([
    {
      status: "ready",
      actionItems: [{ status: "open" }, { status: "done" }],
      summary: { keyDecisions: [{ decision: "Ship in May" }] },
    },
    {
      status: "processing",
      actionItems: [{ status: "blocked" }],
      summary: { keyDecisions: [] },
    },
  ]);

  expect(metrics).toEqual({
    totalMeetings: 2,
    readyMeetings: 1,
    processingMeetings: 1,
    openActionItems: 2,
    keyDecisions: 1,
  });
});
