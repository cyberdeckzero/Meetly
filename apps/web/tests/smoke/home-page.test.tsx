import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

vi.mock("@/src/lib/api-client", () => ({
  listMeetingsFromApi: vi.fn().mockResolvedValue([]),
}));

test("renders the main meeting workflow on the home page", async () => {
  render(await HomePage());

  expect(
    screen.getByRole("heading", {
      name: /meeting intelligence platform/i,
    }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", {
      name: /upload transcript/i,
    }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", {
      name: /search across meetings/i,
    }),
  ).toBeInTheDocument();
});
