import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GlobalSearchPanel } from "@/components/global-search-panel";

test("GlobalSearchPanel shows meeting title and link for citations", async () => {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      answer: {
        status: "grounded",
        answer: "Sarah owns the UI follow-up.",
        confidence: "high",
        citations: [
          {
            id: "doc-1",
            meetingId: "meeting-1",
            meetingTitle: "Design Review",
            sourceRef: "action-item:1",
            quote: "Sarah will finalize the UI designs.",
          },
        ],
      },
    }),
  }) as unknown as typeof fetch;

  render(<GlobalSearchPanel />);
  fireEvent.change(screen.getByRole("textbox", { name: /research question/i }), {
    target: { value: "Who owns UI?" },
  });
  fireEvent.click(screen.getByRole("button", { name: /run deep research/i }));

  await waitFor(() => {
    expect(screen.getByRole("link", { name: /Design Review/i })).toHaveAttribute(
      "href",
      "/meetings/meeting-1",
    );
  });
});
