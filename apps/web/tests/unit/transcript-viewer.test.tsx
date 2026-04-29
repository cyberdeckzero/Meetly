import { render, screen } from "@testing-library/react";
import { TranscriptViewer } from "@/components/transcript-viewer";

test("TranscriptViewer exposes the raw transcript for audit", () => {
  render(<TranscriptViewer transcript={"Sarah: I will finalize the UI by Friday."} />);

  expect(screen.getByRole("heading", { name: /source transcript/i })).toBeInTheDocument();
  expect(screen.getByText(/Sarah: I will finalize the UI by Friday/i)).toBeInTheDocument();
});
