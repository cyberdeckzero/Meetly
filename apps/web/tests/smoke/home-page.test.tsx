import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

vi.mock("@/src/lib/api-client", () => ({
  listMeetingsFromApi: vi.fn().mockResolvedValue([]),
}));

test("renders the main meeting workflow on the home page", async () => {
  render(await HomePage());

  expect(
    screen.getAllByRole("link", { name: /meetingintel/i })[0],
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /start free/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: /everything you need to master.*your meetings/i }),
  ).toBeInTheDocument();
});
