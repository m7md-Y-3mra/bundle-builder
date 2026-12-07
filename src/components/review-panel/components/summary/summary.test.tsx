import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import {
  catalogSchema,
  type Catalog,
} from "../../../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { Summary } from "./index";

const catalog = catalogSchema.parse(catalogJson);

function renderSummary(source: Catalog = catalog) {
  return render(
    <CatalogProvider catalog={source}>
      <BundleProvider>
        <Summary />
      </BundleProvider>
    </CatalogProvider>,
  );
}

/** Catalog clone with `compareAtPrice` removed from every product; shipping keeps its own. */
function catalogWithoutProductCompareAt(): Catalog {
  const raw = structuredClone(catalogJson) as {
    products: Array<Record<string, unknown>>;
  };
  for (const product of raw.products) {
    delete product.compareAtPrice;
  }
  return catalogSchema.parse(raw);
}

afterEach(() => {
  cleanup();
});

describe("Summary", () => {
  it("SC-004: first load shows financing, struck pre-discount total, total, savings, badge and both buttons", () => {
    const { container } = renderSummary();

    expect(screen.getByText("as low as $16.66/mo")).toBeInTheDocument();
    expect(container.querySelector("s")).toHaveTextContent("$260.79");
    expect(screen.getByText("$209.87")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Congrats! You’re saving $50.92 on your security bundle!",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "100% Wyze satisfaction guarantee badge",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Checkout" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save my system for later" }),
    ).toBeInTheDocument();
  });

  it("FR-020: clicking Checkout and Save my system for later changes nothing", async () => {
    const user = userEvent.setup();
    const { container } = renderSummary();
    const before = container.innerHTML;

    await user.click(screen.getByRole("button", { name: "Checkout" }));
    await user.click(
      screen.getByRole("button", { name: "Save my system for later" }),
    );

    expect(container.innerHTML).toBe(before);
  });

  it("FR-019: savings ≤ 0 hides the savings sentence and the struck total", () => {
    const { container } = renderSummary(catalogWithoutProductCompareAt());

    expect(container.querySelector("s")).toBeNull();
    expect(screen.queryByText(/Congrats/)).toBeNull();
    expect(screen.getByText("$209.87")).toBeInTheDocument();
  });
});
