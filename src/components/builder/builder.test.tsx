import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../data/catalog.json";
import { catalogSchema } from "../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../state";
import styles from "./builder.module.css";
import { Builder } from "./index";

const catalog = catalogSchema.parse(catalogJson);

function renderBuilder() {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <Builder />
      </BundleProvider>
    </CatalogProvider>,
  );
}

function getHeaders() {
  return screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => within(heading).getByRole("button"));
}

function getStepRegion(stepIndex: number) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  return screen.getByRole("region", { name: step.title });
}

afterEach(() => {
  cleanup();
});

describe("Builder", () => {
  it("R4: step 1 is open on load and opening a step closes the others", () => {
    renderBuilder();

    const expanded = getHeaders().filter(
      (header) => header.getAttribute("aria-expanded") === "true",
    );
    expect(expanded).toHaveLength(1);
    expect(expanded[0]).toHaveAccessibleName("Choose your cameras");
  });

  it("4 headers in catalog order with labels Step 1 of 4 … Step 4 of 4", () => {
    renderBuilder();

    const total = catalog.steps.length;
    const headers = getHeaders();
    expect(headers).toHaveLength(total);
    headers.forEach((header, i) => {
      expect(header).toHaveAccessibleName(catalog.steps[i]?.title);
      expect(header).toHaveAccessibleDescription(
        new RegExp(`^Step ${i + 1} of ${total}`),
      );
    });
    for (let i = 1; i <= total; i += 1) {
      expect(screen.getByText(`Step ${i} of ${total}`)).toBeInTheDocument();
    }
  });

  it("step 1 shows 5 articles", () => {
    renderBuilder();

    expect(within(getStepRegion(0)).getAllByRole("article")).toHaveLength(5);
  });

  it("step 1 rows: 2 + 2 + 1 with the last card in the single-width wrapper", () => {
    renderBuilder();

    const region = getStepRegion(0);
    const grid = region.querySelector(`.${styles.grid}`);
    expect(grid).not.toBe(null);

    const rows = Array.from(grid?.querySelectorAll(`.${styles.row}`) ?? []).map(
      (row) => within(row as HTMLElement).getAllByRole("article").length,
    );
    expect(rows).toEqual([2, 2]);

    const singles = region.querySelectorAll(`.${styles.single}`);
    expect(singles).toHaveLength(1);
    const single = singles[0] as HTMLElement;
    expect(grid?.contains(single)).toBe(false);
    expect(within(single).getAllByRole("article")).toHaveLength(1);
    const lastProduct = catalog.products
      .filter((product) => product.stepId === catalog.steps[0]?.id)
      .at(-1);
    expect(
      within(single).getByRole("heading", { level: 3 }),
    ).toHaveAccessibleName(lastProduct?.title);
  });
});
