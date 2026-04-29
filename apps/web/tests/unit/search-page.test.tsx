import { render, screen } from "@testing-library/react";
import SearchPage from "../../app/(app)/search/page";

vi.mock("@/components/global-search-panel", () => ({
  GlobalSearchPanel: () => (
    <section>
      <h2>Deep Research</h2>
      <label>
        Research question
        <textarea />
      </label>
      <button>Run deep research</button>
    </section>
  ),
}));

test("search page exposes deep research across meetings", () => {
  globalThis.fetch = vi.fn(
    () => new Promise<Response>(() => undefined),
  ) as unknown as typeof fetch;

  render(<SearchPage />);

  expect(
    screen.getByRole("heading", { level: 1, name: /deep research/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: /research question/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /run deep research/i }),
  ).toBeInTheDocument();
});
