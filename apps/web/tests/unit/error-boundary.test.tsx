import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import AppErrorBoundary from "@/components/app-error-boundary";
import GlobalError from "@/app/error";
import { afterEach, beforeEach } from "vitest";

let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
});

test("global error boundary hides raw error details", () => {
  render(
    <GlobalError
      error={new Error("DATABASE_URL=postgresql://secret")}
      reset={vi.fn()}
    />,
  );

  expect(screen.getByText(/request failed/i)).toBeInTheDocument();
  expect(screen.queryByText(/DATABASE_URL/i)).not.toBeInTheDocument();
  expect(consoleErrorSpy).toHaveBeenCalledWith("Unhandled application error.", {
    name: "Error",
    digest: undefined,
  });
});

test("app error boundary exposes recovery actions and a support reference", () => {
  const reset = vi.fn();
  const error = Object.assign(new Error("OPENAI_API_KEY=secret"), {
    digest: "digest-123",
  });

  render(<AppErrorBoundary error={error} reset={reset} />);

  expect(screen.getByText(/reference digest-123/i)).toBeInTheDocument();
  expect(screen.queryByText(/OPENAI_API_KEY/i)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /try again/i }));
  expect(reset).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("link", { name: /go to dashboard/i })).toHaveAttribute(
    "href",
    "/dashboard",
  );
  expect(consoleErrorSpy).toHaveBeenCalledWith("Unhandled application error.", {
    name: "Error",
    digest: "digest-123",
  });
});
