import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./index";

describe("App", () => {
  it("renders the placeholder main landmark and heading", () => {
    render(<App />);
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Bundle Builder" }),
    ).toBeInTheDocument();
  });
});
