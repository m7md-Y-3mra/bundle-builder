import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { REVIEW_HEADING_ID, ReviewPanel } from "./index";

afterEach(() => {
  cleanup();
});

describe("ReviewPanel", () => {
  it('heading level 2 "Your security system" exists and is focusable programmatically', () => {
    render(<ReviewPanel />);

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Your security system",
    });
    expect(heading).toHaveAttribute("id", REVIEW_HEADING_ID);
    expect(heading).toHaveAttribute("tabindex", "-1");

    act(() => {
      heading.focus();
    });
    expect(heading).toHaveFocus();
  });

  it("the review column is labelled by its heading", () => {
    render(<ReviewPanel />);

    const aside = screen.getByRole("complementary", {
      name: "Your security system",
    });
    expect(aside).toHaveAttribute("aria-labelledby", REVIEW_HEADING_ID);
    expect(screen.getByText("Review")).toBeInTheDocument();
  });
});
