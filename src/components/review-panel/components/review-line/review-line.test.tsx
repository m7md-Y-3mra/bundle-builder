import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { createInitialState } from "../../../../domain/bundle-reducer";
import { getReviewGroups } from "../../../../domain/selectors";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { ReviewLine } from "./index";
import styles from "./review-line.module.css";

const catalog = catalogSchema.parse(catalogJson);

/** The seed review line of a product (the seed has one line per product). */
function seedLine(productId: string) {
  const line = getReviewGroups(catalog, createInitialState(catalog))
    .flatMap((group) => group.lines)
    .find((candidate) => candidate.productId === productId);
  if (!line) throw new Error(`No seed line for "${productId}"`);
  return line;
}

function productImageAlt(productId: string): string {
  const product = catalog.products.find(
    (candidate) => candidate.id === productId,
  );
  if (!product) throw new Error(`Unknown product "${productId}"`);
  return product.image.alt;
}

function renderLine(productId: string) {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <ul>
          <ReviewLine line={seedLine(productId)} />
        </ul>
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("listitem");
}

function thumbBox(item: HTMLElement, productId: string): HTMLElement {
  const image = within(item).getByRole("img", {
    name: productImageAlt(productId),
  });
  const box = image.parentElement;
  if (!box) throw new Error("Thumbnail has no box");
  return box;
}

afterEach(() => {
  cleanup();
});

describe("ReviewLine", () => {
  it("shows the line name, thumbnail, quantity and price", () => {
    const item = renderLine("wyze-cam-v4");

    expect(within(item).getByText("Wyze Cam v4")).toBeInTheDocument();
    expect(
      within(item).getByRole("img", {
        name: "Wyze Cam v4 indoor/outdoor security camera in white",
      }),
    ).toBeInTheDocument();
    expect(within(item).getByText("1")).toBeInTheDocument();
    expect(within(item).getByText("$27.98")).toBeInTheDocument();
    expect(item.querySelector("s")).toHaveTextContent("$35.98");
  });

  it("the stepper shows the line quantity", () => {
    const item = renderLine("wyze-cam-pan-v3");

    expect(within(item).getByText("2")).toBeInTheDocument();
  });

  it("D-28: each line's thumbnail uses its thumbLayout preset", () => {
    const cases = [
      { productId: "wyze-cam-v4", preset: styles.fill },
      { productId: "wyze-cam-pan-v3", preset: styles.cover },
      { productId: "wyze-sense-motion-sensor", preset: styles["inset-12"] },
      { productId: "wyze-sense-hub", preset: styles["inset-8"] },
    ];

    for (const { productId, preset } of cases) {
      const item = renderLine(productId);
      expect(preset).toBeTruthy();
      expect(thumbBox(item, productId)).toHaveClass(styles.thumb, preset);
      cleanup();
    }
  });

  it("FR-007: the price is struck only when the product has a compare-at price", () => {
    let item = renderLine("wyze-cam-pan-v3");
    expect(within(item).getByText("$69.96")).toBeInTheDocument();
    expect(item.querySelector("s")).toHaveTextContent("$79.96");
    cleanup();

    item = renderLine("wyze-sense-motion-sensor");
    expect(within(item).getByText("$59.98")).toBeInTheDocument();
    expect(item.querySelector("s")).toBeNull();
    cleanup();

    item = renderLine("wyze-sense-hub");
    expect(within(item).getByText("FREE")).toBeInTheDocument();
    expect(item.querySelector("s")).toHaveTextContent("$29.92");
  });

  it("FR-011: stepper labels name the product title and, when it has variants, the variant", () => {
    let item = renderLine("wyze-cam-v4");
    expect(
      within(item).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    ).toBeEnabled();
    expect(
      within(item).getByRole("button", {
        name: "Decrease Wyze Cam v4 White quantity",
      }),
    ).toBeEnabled();
    cleanup();

    item = renderLine("wyze-sense-motion-sensor");
    expect(
      within(item).getByRole("button", {
        name: "Increase Wyze Sense Motion Sensor quantity",
      }),
    ).toBeEnabled();
    expect(
      within(item).getByRole("button", {
        name: "Decrease Wyze Sense Motion Sensor quantity",
      }),
    ).toBeEnabled();
    cleanup();

    item = renderLine("wyze-sense-hub");
    expect(
      within(item).getByRole("button", {
        name: "Increase Wyze Sense Hub (Required) quantity",
      }),
    ).toBeDisabled();
    expect(
      within(item).getByRole("button", {
        name: "Decrease Wyze Sense Hub (Required) quantity",
      }),
    ).toBeDisabled();
  });
});
