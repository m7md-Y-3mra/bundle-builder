import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { fetchCatalog } from "../api";
import { App } from "./index";

vi.mock("../api", () => ({ fetchCatalog: vi.fn() }));

const catalog = catalogSchema.parse(catalogJson);

afterEach(() => {
  cleanup();
  vi.mocked(fetchCatalog).mockReset();
});

describe("App", () => {
  it("D-13: shows the loading status while the catalog is pending", () => {
    vi.mocked(fetchCatalog).mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your security system…",
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: shows the error alert when loading the catalog fails", async () => {
    vi.mocked(fetchCatalog).mockRejectedValue(new Error("network"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load the products. Please reload the page.",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: shows the error alert when the catalog data is invalid", async () => {
    vi.mocked(fetchCatalog).mockReturnValue(catalogSchema.parseAsync({}));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load the products. Please reload the page.",
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: renders the builder and review panel inside main once the catalog loads", async () => {
    vi.mocked(fetchCatalog).mockResolvedValue(catalog);

    render(<App />);

    const main = await screen.findByRole("main");
    const title = within(main).getByRole("heading", {
      level: 1,
      name: "Build your security system",
    });
    expect(title).toHaveClass("visually-hidden");
    expect(
      within(main).getByRole("button", { name: "Choose your cameras" }),
    ).toBeInTheDocument();
    expect(
      within(main).getByRole("heading", {
        level: 2,
        name: "Your security system",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Loading your security system…"),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
