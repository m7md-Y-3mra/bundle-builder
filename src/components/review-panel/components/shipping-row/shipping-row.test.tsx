import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { ShippingRow } from "./index";

const catalog = catalogSchema.parse(catalogJson);

function renderShippingRow() {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <ShippingRow />
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("region", { name: "Shipping" });
}

afterEach(() => {
  cleanup();
});

describe("ShippingRow", () => {
  it("D-27: the shipping row shows Fast Shipping, $5.99 struck through, FREE and no stepper", () => {
    const section = renderShippingRow();

    expect(within(section).getByText("Fast Shipping")).toBeInTheDocument();
    expect(section.querySelector("s")).toHaveTextContent("$5.99");
    expect(within(section).getByText("FREE")).toBeInTheDocument();

    const icon = section.querySelector("img");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("alt", "");

    expect(within(section).queryByRole("button")).toBeNull();
  });
});
