import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { ProductCard } from "./index";
import styles from "./product-card.module.css";

const catalog = catalogSchema.parse(catalogJson);

function renderCard(productId: string) {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <ProductCard productId={productId} layout="row" />
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("article");
}

afterEach(() => {
  cleanup();
});

describe("ProductCard", () => {
  it("Cam v4 shows badge, image, title, description, Learn More, chips, quantity and price", () => {
    const card = renderCard("wyze-cam-v4");

    expect(within(card).getByText("Save 22%")).toHaveClass(styles.badge);
    expect(
      within(card).getByRole("img", {
        name: "Wyze Cam v4 indoor/outdoor security camera in white",
      }),
    ).toHaveAttribute("src", "/assets/wyze-cam-v4.png");
    expect(
      within(card).getByRole("heading", { level: 3, name: "Wyze Cam v4" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByText("The clearest Wyze Cam ever made."),
    ).toBeInTheDocument();

    const link = within(card).getByRole("link", {
      name: "Learn More about Wyze Cam v4",
    });
    expect(link).toHaveAttribute("href", "#");

    const group = within(card).getByRole("group", {
      name: "Wyze Cam v4 color",
    });
    const chips = within(group).getAllByRole("button");
    expect(chips.map((chip) => chip.textContent)).toEqual([
      "White",
      "Grey",
      "Black",
    ]);
    expect(
      within(group).getByRole("button", { name: "White" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Grey" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(
      within(group).getByRole("button", { name: "Black" }),
    ).toHaveAttribute("aria-pressed", "false");

    expect(
      within(card).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    ).toBeEnabled();
    expect(
      within(card).getByRole("button", {
        name: "Decrease Wyze Cam v4 White quantity",
      }),
    ).toBeEnabled();
    expect(within(card).getByText("1")).toHaveAttribute("aria-live", "polite");

    expect(card.querySelector("s")).toHaveTextContent("$35.98");
    expect(within(card).getByText("$27.98")).toBeInTheDocument();
  });

  it("R8: a card with quantity > 0 shows the selected border", () => {
    expect(renderCard("wyze-cam-v4")).toHaveClass(styles.root, styles.selected);

    cleanup();
    const floodlight = renderCard("wyze-cam-floodlight-v2");
    expect(floodlight).toHaveClass(styles.root);
    expect(floodlight).not.toHaveClass(styles.selected);
  });

  it("R14: a product without variants has no chips", () => {
    const card = renderCard("wyze-duo-cam-doorbell");

    expect(within(card).queryByRole("group")).not.toBeInTheDocument();
    expect(card.querySelector("s")).not.toBeInTheDocument();
    expect(within(card).getByText("$69.98")).toBeInTheDocument();
    expect(
      within(card).getByRole("button", {
        name: "Increase Wyze Duo Cam Doorbell quantity",
      }),
    ).toBeEnabled();
    expect(
      within(card).getByRole("button", {
        name: "Decrease Wyze Duo Cam Doorbell quantity",
      }),
    ).toBeDisabled();
  });

  it("D-23: the image box uses the product's imageLayout preset", () => {
    const cases = [
      { id: "wyze-cam-v4", preset: styles.portrait },
      { id: "wyze-cam-floodlight-v2", preset: styles.portraitTall },
      { id: "wyze-duo-cam-doorbell", preset: styles.square },
    ];

    for (const { id, preset } of cases) {
      const product = catalog.products.find((p) => p.id === id);
      const card = renderCard(id);
      const box = within(card).getByRole("img", {
        name: product?.image.alt,
      }).parentElement;

      expect(box).toHaveClass(styles.media, preset);
      cleanup();
    }
  });

  it("D-19: Floodlight has no chip pressed and − disabled", () => {
    const card = renderCard("wyze-cam-floodlight-v2");

    const group = within(card).getByRole("group", {
      name: "Wyze Cam Floodlight v2 color",
    });
    for (const chip of within(group).getAllByRole("button")) {
      expect(chip).toHaveAttribute("aria-pressed", "false");
    }
    expect(within(card).getByText("0")).toHaveAttribute("aria-live", "polite");
    expect(
      within(card).getByRole("button", {
        name: "Decrease Wyze Cam Floodlight v2 quantity",
      }),
    ).toBeDisabled();
    expect(
      within(card).getByRole("button", {
        name: "Add Wyze Cam Floodlight v2, White",
      }),
    ).toBeEnabled();
  });
});
