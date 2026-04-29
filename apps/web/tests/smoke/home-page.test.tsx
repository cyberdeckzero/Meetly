import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

vi.mock("@/src/lib/api-client", () => ({
  listMeetingsFromApi: vi.fn().mockResolvedValue([]),
}));

test("renders the main meeting workflow on the home page", async () => {
  render(await HomePage());

  expect(
    screen.getByRole("link", { name: /meetingintel/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /get started free/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: /semantic search & rag/i }),
  ).toBeInTheDocument();
});
