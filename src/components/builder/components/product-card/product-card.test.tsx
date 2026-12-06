import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import {
  catalogSchema,
  type Catalog,
} from "../../../../../shared/catalog-schema";
import { getStepSelectedCount } from "../../../../domain/selectors";
import {
  BundleProvider,
  CatalogProvider,
  useBundleState,
  useCatalog,
} from "../../../../state";
import { ProductCard } from "./index";
import styles from "./product-card.module.css";

const catalog = catalogSchema.parse(catalogJson);

/** Shows the cameras step count and every line quantity of the bundle. */
function BundleProbe() {
  const probeCatalog = useCatalog();
  const state = useBundleState();
  return (
    <>
      <output data-testid="step-count">
        {getStepSelectedCount(probeCatalog, state, "cameras")}
      </output>
      <output data-testid="quantities">
        {JSON.stringify(state.quantities)}
      </output>
    </>
  );
}

function renderCard(productId: string, cardCatalog: Catalog = catalog) {
  render(
    <CatalogProvider catalog={cardCatalog}>
      <BundleProvider>
        <ProductCard productId={productId} layout="row" />
        <BundleProbe />
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("article");
}

function stepCount() {
  return Number(screen.getByTestId("step-count").textContent);
}

function quantities(): Record<string, number> {
  return JSON.parse(
    screen.getByTestId("quantities").textContent ?? "{}",
  ) as Record<string, number>;
}

/** The card stepper's value (the only live region in the card). */
function cardQuantity(card: HTMLElement) {
  return card.querySelector('[aria-live="polite"]')?.textContent;
}

/** jsdom runs a link's fragment navigation in a later task. */
function navigationSettled() {
  return new Promise((resolve) => {
    setTimeout(resolve, 10);
  });
}

afterEach(() => {
  cleanup();
  // Fragment links change the URL; start every test from the same one.
  window.history.replaceState(null, "", "/");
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

  it("R11: switching chip shows the new variant's quantity and keeps the other", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-cam-v4");
    const group = within(card).getByRole("group", {
      name: "Wyze Cam v4 color",
    });
    const white = within(group).getByRole("button", { name: "White" });
    const black = within(group).getByRole("button", { name: "Black" });

    await user.click(black);
    expect(black).toHaveAttribute("aria-pressed", "true");
    expect(cardQuantity(card)).toBe("0");

    const increaseBlack = within(card).getByRole("button", {
      name: "Increase Wyze Cam v4 Black quantity",
    });
    await user.click(increaseBlack);
    await user.click(increaseBlack);
    expect(cardQuantity(card)).toBe("2");

    await user.click(white);
    expect(white).toHaveAttribute("aria-pressed", "true");
    expect(black).toHaveAttribute("aria-pressed", "false");
    expect(cardQuantity(card)).toBe("1");
    expect(
      within(card).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    ).toBeInTheDocument();

    await user.click(black);
    expect(cardQuantity(card)).toBe("2");
    expect(quantities()).toMatchObject({
      "wyze-cam-v4:white": 1,
      "wyze-cam-v4:black": 2,
    });
    expect(card).toHaveClass(styles.selected);
  });

  it("R11: + with no active chip presses the first chip and adds 1", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-cam-floodlight-v2");
    const countBefore = stepCount();

    await user.click(
      within(card).getByRole("button", {
        name: "Add Wyze Cam Floodlight v2, White",
      }),
    );

    const group = within(card).getByRole("group", {
      name: "Wyze Cam Floodlight v2 color",
    });
    expect(
      within(group).getByRole("button", { name: "White" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(group).getByRole("button", { name: "Black" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(
      within(card).getByRole("button", {
        name: "Increase Wyze Cam Floodlight v2 White quantity",
      }),
    ).toBeEnabled();
    expect(
      within(card).getByRole("button", {
        name: "Decrease Wyze Cam Floodlight v2 White quantity",
      }),
    ).toBeEnabled();
    expect(cardQuantity(card)).toBe("1");
    expect(quantities()["wyze-cam-floodlight-v2:white"]).toBe(1);
    expect(card).toHaveClass(styles.selected);
    expect(stepCount()).toBe(countBefore + 1);
  });

  it("R12: pressing a chip changes no quantity", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-cam-v4");
    const countBefore = stepCount();
    const quantitiesBefore = quantities();
    const group = within(card).getByRole("group", {
      name: "Wyze Cam v4 color",
    });

    for (const name of ["Grey", "Black", "White"]) {
      const chip = within(group).getByRole("button", { name });
      await user.click(chip);
      expect(chip).toHaveAttribute("aria-pressed", "true");
      expect(quantities()).toEqual(quantitiesBefore);
      expect(stepCount()).toBe(countBefore);
    }
    expect(cardQuantity(card)).toBe("1");
  });

  it("R14: the Doorbell stepper changes its single quantity", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-duo-cam-doorbell");
    const increase = within(card).getByRole("button", {
      name: "Increase Wyze Duo Cam Doorbell quantity",
    });
    const decrease = within(card).getByRole("button", {
      name: "Decrease Wyze Duo Cam Doorbell quantity",
    });

    await user.click(increase);
    expect(cardQuantity(card)).toBe("1");
    expect(quantities()["wyze-duo-cam-doorbell:default"]).toBe(1);
    expect(decrease).toBeEnabled();
    expect(card).toHaveClass(styles.selected);

    await user.click(decrease);
    expect(cardQuantity(card)).toBe("0");
    expect(quantities()["wyze-duo-cam-doorbell:default"]).toBeUndefined();
    expect(decrease).toBeDisabled();
  });

  it("R8: the border disappears when the product total drops to 0", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-cam-v4");
    const countBefore = stepCount();
    expect(card).toHaveClass(styles.selected);

    await user.click(
      within(card).getByRole("button", {
        name: "Decrease Wyze Cam v4 White quantity",
      }),
    );

    expect(cardQuantity(card)).toBe("0");
    expect(card).toHaveClass(styles.root);
    expect(card).not.toHaveClass(styles.selected);
    expect(stepCount()).toBe(countBefore - 1);
  });

  it('FR-012a: Learn More reads "Learn More about {title}" and shows "Learn More"', () => {
    const card = renderCard("wyze-cam-v4");

    const link = within(card).getByRole("link", {
      name: "Learn More about Wyze Cam v4",
    });
    const hidden = within(link).getByText("about Wyze Cam v4");
    expect(hidden).toHaveClass("visually-hidden");

    const visible = link.cloneNode(true) as HTMLElement;
    visible.querySelector(".visually-hidden")?.remove();
    // The separating space sits before the hidden span (a leading space inside it is dropped
    // from the computed name); it is trailing whitespace and never shows.
    expect(visible.textContent?.trim()).toBe("Learn More");
  });

  it('FR-012a: a "#" Learn More does not navigate', async () => {
    const card = renderCard("wyze-cam-v4");
    const link = within(card).getByRole("link", {
      name: "Learn More about Wyze Cam v4",
    });
    const hrefBefore = window.location.href;

    const click = createEvent.click(link);
    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(true);
    await navigationSettled();
    expect(window.location.href).toBe(hrefBefore);
  });

  it("FR-012a: a Learn More with another URL works as a normal link", async () => {
    const withUrl = catalogSchema.parse({
      ...catalogJson,
      products: catalogJson.products.map((product) =>
        product.id === "wyze-cam-v4"
          ? { ...product, learnMoreUrl: "#cam-v4-details" }
          : product,
      ),
    });
    const card = renderCard("wyze-cam-v4", withUrl);
    const link = within(card).getByRole("link", {
      name: "Learn More about Wyze Cam v4",
    });

    const click = createEvent.click(link);
    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(false);
    await navigationSettled();
    expect(window.location.hash).toBe("#cam-v4-details");
  });

  it("SC-003: Tab skips disabled stepper buttons", async () => {
    const user = userEvent.setup();
    const card = renderCard("wyze-duo-cam-doorbell");
    const decrease = within(card).getByRole("button", {
      name: "Decrease Wyze Duo Cam Doorbell quantity",
    });
    expect(decrease).toBeDisabled();

    await user.tab();
    expect(
      within(card).getByRole("link", {
        name: "Learn More about Wyze Duo Cam Doorbell",
      }),
    ).toHaveFocus();
    await user.tab();
    expect(
      within(card).getByRole("button", {
        name: "Increase Wyze Duo Cam Doorbell quantity",
      }),
    ).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(decrease).not.toHaveFocus();
  });
});
