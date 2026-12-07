import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { ReviewGroup } from "./index";

const catalog = catalogSchema.parse(catalogJson);

afterEach(() => {
  cleanup();
});

describe("ReviewGroup", () => {
  it("D-28: the group is a section named by its title with an h3 and its rows in a list", () => {
    render(
      <CatalogProvider catalog={catalog}>
        <BundleProvider>
          <ReviewGroup title="Cameras">
            <li>First row</li>
            <li>Second row</li>
          </ReviewGroup>
        </BundleProvider>
      </CatalogProvider>,
    );

    const section = screen.getByRole("region", { name: "Cameras" });
    expect(
      within(section).getByRole("heading", { level: 3, name: "Cameras" }),
    ).toBeInTheDocument();

    const list = within(section).getByRole("list");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("First row");
    expect(items[1]).toHaveTextContent("Second row");
  });
});
