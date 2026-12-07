import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../data/catalog.json";
import { catalogSchema, type Catalog } from "../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../state";
import { Builder } from "../builder";
import cardStyles from "../builder/components/product-card/product-card.module.css";
import { REVIEW_HEADING_ID, ReviewPanel } from "./index";

const catalog = catalogSchema.parse(catalogJson);

/** Builder and review panel together, as on the page; returns the review column. */
function renderPage(pageCatalog: Catalog = catalog) {
  render(
    <CatalogProvider catalog={pageCatalog}>
      <BundleProvider>
        <Builder />
        <ReviewPanel />
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("complementary", { name: "Your security system" });
}

function getStepHeader(stepIndex: number) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  return screen.getByRole("button", { name: step.title });
}

/** The card in a step whose h3 is the given product title. */
function getCard(stepIndex: number, title: string) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  const card = within(screen.getByRole("region", { name: step.title }))
    .getAllByRole("article")
    .find(
      (article) =>
        within(article).queryByRole("heading", { level: 3, name: title }) !==
        null,
    );
  if (!card) throw new Error(`No card "${title}" in step ${stepIndex}`);
  return card;
}

/** The card stepper's value (the only live region in the card). */
function cardQuantity(card: HTMLElement) {
  return card.querySelector('[aria-live="polite"]')?.textContent;
}

/** The review line whose name is exactly `name`, or undefined. */
function findLine(aside: HTMLElement, name: string) {
  return within(aside)
    .queryAllByRole("listitem")
    .find((item) => item.querySelector("p")?.textContent === name);
}

function getLine(aside: HTMLElement, name: string) {
  const line = findLine(aside, name);
  if (!line) throw new Error(`No review line "${name}"`);
  return line;
}

function lineQuantity(line: HTMLElement) {
  return line.querySelector("[aria-live]")?.textContent;
}

function renderPanel() {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <ReviewPanel />
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("complementary", { name: "Your security system" });
}

function getGroup(aside: HTMLElement, title: string) {
  return within(aside).getByRole("region", { name: title });
}

type ExpectedRow = {
  name: string;
  quantity?: number;
  struck?: string;
  price: string;
};

/** Checks a group's rows in order: name, stepper quantity, struck and current price. */
function expectRows(group: HTMLElement, rows: ExpectedRow[]) {
  const items = within(group).getAllByRole("listitem");
  expect(items).toHaveLength(rows.length);

  rows.forEach((row, index) => {
    const item = items[index];
    if (!item) throw new Error(`No row ${index}`);

    expect(item.querySelector("p")).toHaveTextContent(row.name);
    if (row.quantity === undefined) {
      expect(within(item).queryByRole("button")).toBeNull();
    } else {
      expect(item.querySelector("[aria-live]")).toHaveTextContent(
        String(row.quantity),
      );
    }
    if (row.struck === undefined) {
      expect(item.querySelector("s")).toBeNull();
    } else {
      expect(item.querySelector("s")).toHaveTextContent(row.struck);
    }
    expect(within(item).getByText(row.price)).toBeInTheDocument();
  });
}

afterEach(() => {
  cleanup();
});

describe("ReviewPanel", () => {
  it('heading level 2 "Your security system" exists and is focusable programmatically', () => {
    renderPanel();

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
    renderPanel();

    const aside = screen.getByRole("complementary", {
      name: "Your security system",
    });
    expect(aside).toHaveAttribute("aria-labelledby", REVIEW_HEADING_ID);
    expect(screen.getByText("Review")).toBeInTheDocument();
  });

  it("FR-001: shows the intro text under the heading", () => {
    const aside = renderPanel();

    expect(
      within(aside).getByText(
        "Review your personalized protection system designed to keep what matters most safe.",
      ),
    ).toBeInTheDocument();
  });

  it("R15: groups are Cameras, Sensors, Accessories, Plan in catalog order, then Shipping", () => {
    const aside = renderPanel();

    const sections = within(aside).getAllByRole("region");
    expect(
      sections.map((section) => section.getAttribute("aria-label")),
    ).toEqual(["Cameras", "Sensors", "Accessories", "Plan", "Shipping"]);
    expect(
      sections
        .slice(0, 4)
        .map(
          (section) =>
            within(section).getByRole("heading", { level: 3 }).textContent,
        ),
    ).toEqual(["Cameras", "Sensors", "Accessories", "Plan"]);
  });

  it("SC-004: each group shows its seed rows with names, quantities and prices", () => {
    const aside = renderPanel();

    expectRows(getGroup(aside, "Cameras"), [
      { name: "Wyze Cam v4", quantity: 1, struck: "$35.98", price: "$27.98" },
      {
        name: "Wyze Cam Pan v3",
        quantity: 2,
        struck: "$79.96",
        price: "$69.96",
      },
    ]);
    expectRows(getGroup(aside, "Sensors"), [
      { name: "Wyze Sense Motion Sensor", quantity: 2, price: "$59.98" },
      {
        name: "Wyze Sense Hub (Required)",
        quantity: 1,
        struck: "$29.92",
        price: "FREE",
      },
    ]);
    expectRows(getGroup(aside, "Accessories"), [
      { name: "Wyze MicroSD Card (256GB)", quantity: 2, price: "$41.96" },
    ]);
    expectRows(getGroup(aside, "Plan"), [
      { name: "Cam Unlimited", struck: "$12.99/mo", price: "$9.99/mo" },
    ]);
  });

  it("D-03: the locked Sense Hub line has both stepper buttons disabled", () => {
    const aside = renderPanel();

    const hub = within(getGroup(aside, "Sensors"))
      .getAllByRole("listitem")
      .find((item) => item.textContent?.includes("Wyze Sense Hub"));
    if (!hub) throw new Error("No Sense Hub line");

    const buttons = within(hub).getAllByRole("button");
    expect(buttons).toHaveLength(2);
    for (const button of buttons) expect(button).toBeDisabled();
  });

  it("D-27: the shipping section shows Fast Shipping, $5.99 struck, FREE and no button", () => {
    const aside = renderPanel();

    const shipping = getGroup(aside, "Shipping");
    expect(within(shipping).getByText("Fast Shipping")).toBeInTheDocument();
    expect(shipping.querySelector("s")).toHaveTextContent("$5.99");
    expect(within(shipping).getByText("FREE")).toBeInTheDocument();
    expect(within(shipping).queryByRole("button")).toBeNull();
  });

  it("SC-004: the summary follows the shipping section with the first-load total", () => {
    const aside = renderPanel();

    const shipping = getGroup(aside, "Shipping");
    const checkout = within(aside).getByRole("button", { name: "Checkout" });
    expect(within(aside).getByText("$209.87")).toBeInTheDocument();
    expect(
      shipping.compareDocumentPosition(checkout) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("ReviewPanel sync with the builder", () => {
  it("R19: card + updates the review line and totals", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await user.click(
      within(getCard(0, "Wyze Cam v4")).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    );

    const line = getLine(aside, "Wyze Cam v4");
    expect(lineQuantity(line)).toBe("2");
    expect(within(line).getByText("$55.96")).toBeInTheDocument();
    expect(line.querySelector("s")).toHaveTextContent("$71.96");
    expect(within(aside).getByText("$237.85")).toBeInTheDocument();
  });

  it("R19: review + updates the card", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await user.click(
      within(aside).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    );

    const card = getCard(0, "Wyze Cam v4");
    expect(cardQuantity(card)).toBe("2");
    expect(within(card).getByRole("button", { name: "White" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("R19: review − to 0 removes the line and the card's selected border", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await user.click(getStepHeader(3));
    const decrease = () =>
      user.click(
        within(aside).getByRole("button", {
          name: "Decrease Wyze MicroSD Card (256GB) quantity",
        }),
      );
    await decrease();
    await decrease();

    expect(findLine(aside, "Wyze MicroSD Card (256GB)")).toBeUndefined();
    const card = getCard(3, "Wyze MicroSD Card (256GB)");
    expect(cardQuantity(card)).toBe("0");
    expect(card).not.toHaveClass(cardStyles.selected);
  });

  it("R18: total recalculates when a quantity changes", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await user.click(
      within(aside).getByRole("button", {
        name: "Increase Wyze Sense Motion Sensor quantity",
      }),
    );

    expect(within(aside).getByText("$239.86")).toBeInTheDocument();
    expect(within(aside).getByText("as low as $19.16/mo")).toBeInTheDocument();
  });

  it("R15: an empty group is hidden", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const decrease = within(aside).getByRole("button", {
      name: "Decrease Wyze MicroSD Card (256GB) quantity",
    });
    await user.click(decrease);
    await user.click(decrease);

    expect(
      within(aside).queryByRole("region", { name: "Accessories" }),
    ).toBeNull();
  });

  it("D-27: plan card − in step 2 hides the Plan section and the total is $199.88", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await user.click(getStepHeader(1));
    await user.click(
      within(getCard(1, "Cam Unlimited")).getByRole("button", {
        name: "Decrease Cam Unlimited quantity",
      }),
    );

    expect(within(aside).queryByRole("region", { name: "Plan" })).toBeNull();
    expect(within(aside).getByText("$199.88")).toBeInTheDocument();
  });

  it("D-03: the hub line's buttons are disabled", () => {
    const aside = renderPage();

    const hub = getLine(aside, "Wyze Sense Hub (Required)");
    expect(
      within(hub).getByRole("button", {
        name: "Increase Wyze Sense Hub (Required) quantity",
      }),
    ).toBeDisabled();
    expect(
      within(hub).getByRole("button", {
        name: "Decrease Wyze Sense Hub (Required) quantity",
      }),
    ).toBeDisabled();
  });

  it("D-21: review + is disabled at the cap", () => {
    const capped: Catalog = structuredClone(catalog);
    capped.settings.maxQuantityPerLine = 2;
    const aside = renderPage(capped);

    const microSd = getLine(aside, "Wyze MicroSD Card (256GB)");
    expect(lineQuantity(microSd)).toBe("2");
    expect(
      within(microSd).getByRole("button", {
        name: "Increase Wyze MicroSD Card (256GB) quantity",
      }),
    ).toBeDisabled();
    expect(
      within(microSd).getByRole("button", {
        name: "Decrease Wyze MicroSD Card (256GB) quantity",
      }),
    ).toBeEnabled();
  });
});

describe("ReviewPanel with two variants of one product", () => {
  const camV4ImageAlt = "Wyze Cam v4 indoor/outdoor security camera in white";

  /** Cam v4 card: press "Black", then "+" → White 1 and Black 1. */
  async function addBlackCamV4(user: ReturnType<typeof userEvent.setup>) {
    const card = getCard(0, "Wyze Cam v4");
    await user.click(within(card).getByRole("button", { name: "Black" }));
    await user.click(
      within(card).getByRole("button", {
        name: "Increase Wyze Cam v4 Black quantity",
      }),
    );
    return card;
  }

  it("R12: two variants of one product show two lines with (Color)", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const card = await addBlackCamV4(user);

    expectRows(getGroup(aside, "Cameras"), [
      {
        name: "Wyze Cam v4 (White)",
        quantity: 1,
        struck: "$35.98",
        price: "$27.98",
      },
      {
        name: "Wyze Cam v4 (Black)",
        quantity: 1,
        struck: "$35.98",
        price: "$27.98",
      },
      {
        name: "Wyze Cam Pan v3",
        quantity: 2,
        struck: "$79.96",
        price: "$69.96",
      },
    ]);
    // D-08: variants have no images, so both thumbnails use the product image.
    for (const name of ["Wyze Cam v4 (White)", "Wyze Cam v4 (Black)"]) {
      expect(getLine(aside, name).querySelector("img")).toHaveAttribute(
        "alt",
        camV4ImageAlt,
      );
    }

    await user.click(within(card).getByRole("button", { name: "White" }));

    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (White)"))).toBe("1");
    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (Black)"))).toBe("1");
  });

  it("R12: one line left goes back to the plain name", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const card = await addBlackCamV4(user);
    await user.click(
      within(aside).getByRole("button", {
        name: "Decrease Wyze Cam v4 White quantity",
      }),
    );

    expect(findLine(aside, "Wyze Cam v4 (White)")).toBeUndefined();
    expect(findLine(aside, "Wyze Cam v4 (Black)")).toBeUndefined();
    const line = getLine(aside, "Wyze Cam v4");
    expect(lineQuantity(line)).toBe("1");
    expect(line.querySelector("img")).toHaveAttribute("alt", camV4ImageAlt);
    expect(card).toHaveClass(cardStyles.selected);
    expect(within(card).getByRole("button", { name: "Black" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("R11: review + on the inactive variant's line keeps the card's active chip", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const card = await addBlackCamV4(user);
    await user.click(within(card).getByRole("button", { name: "White" }));

    await user.click(
      within(aside).getByRole("button", {
        name: "Increase Wyze Cam v4 Black quantity",
      }),
    );

    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (Black)"))).toBe("2");
    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (White)"))).toBe("1");
    expect(cardQuantity(card)).toBe("1");
    expect(within(card).getByRole("button", { name: "White" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(card).getByRole("button", { name: "Black" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});

describe("ReviewPanel keyboard and focus", () => {
  /** A review stepper (or summary) button by accessible name, scoped to the aside. */
  function reviewButton(aside: HTMLElement, name: string) {
    return within(aside).getByRole("button", { name });
  }

  /** Focuses a review "−" button and presses Enter on it. */
  async function pressDecrease(
    user: ReturnType<typeof userEvent.setup>,
    aside: HTMLElement,
    name: string,
  ) {
    const button = reviewButton(aside, name);
    act(() => {
      button.focus();
    });
    await user.keyboard("{Enter}");
  }

  it("FR-011: review stepper names", () => {
    const aside = renderPage();

    for (const name of [
      "Increase Wyze Cam v4 White quantity",
      "Decrease Wyze Sense Motion Sensor quantity",
      "Increase Wyze Sense Hub (Required) quantity",
    ]) {
      expect(reviewButton(aside, name)).toBeInTheDocument();
    }
  });

  it("FR-014: removing a line moves focus to the next line's −", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    await pressDecrease(user, aside, "Decrease Wyze Cam v4 White quantity");

    expect(findLine(aside, "Wyze Cam v4")).toBeUndefined();
    expect(
      reviewButton(aside, "Decrease Wyze Cam Pan v3 White quantity"),
    ).toHaveFocus();
  });

  it("FR-014: … else the previous line's −", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const microSd = "Decrease Wyze MicroSD Card (256GB) quantity";
    await user.click(reviewButton(aside, microSd));
    expect(lineQuantity(getLine(aside, "Wyze MicroSD Card (256GB)"))).toBe("1");

    await pressDecrease(user, aside, microSd);

    expect(findLine(aside, "Wyze MicroSD Card (256GB)")).toBeUndefined();
    // The Hub's "−" sits between them but is disabled, so it is skipped.
    expect(
      reviewButton(aside, "Decrease Wyze Sense Motion Sensor quantity"),
    ).toHaveFocus();
  });

  it("FR-014: … else the panel heading", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const lower = async (name: string, times: number) => {
      for (let step = 0; step < times; step += 1) {
        await user.click(reviewButton(aside, name));
      }
    };
    await lower("Decrease Wyze Cam v4 White quantity", 1);
    await lower("Decrease Wyze Cam Pan v3 White quantity", 2);
    await lower("Decrease Wyze Sense Motion Sensor quantity", 2);
    const microSd = "Decrease Wyze MicroSD Card (256GB) quantity";
    await lower(microSd, 1);

    await pressDecrease(user, aside, microSd);

    expect(findLine(aside, "Wyze MicroSD Card (256GB)")).toBeUndefined();
    expect(
      within(aside).getByRole("heading", {
        level: 2,
        name: "Your security system",
      }),
    ).toHaveFocus();
  });

  it("FR-014: a mouse click without focus does not move focus", () => {
    const aside = renderPage();

    const before = document.activeElement;
    const decrease = reviewButton(aside, "Decrease Wyze Cam v4 White quantity");
    expect(decrease).not.toHaveFocus();

    fireEvent.click(decrease);

    expect(findLine(aside, "Wyze Cam v4")).toBeUndefined();
    expect(document.activeElement).toBe(before);
  });

  it("SC-003: Tab walks the review panel", async () => {
    const user = userEvent.setup();
    const aside = renderPage();

    const heading = within(aside).getByRole("heading", {
      level: 2,
      name: "Your security system",
    });
    act(() => {
      heading.focus();
    });

    // Hub buttons are disabled and the plan and shipping rows have none.
    for (const name of [
      "Decrease Wyze Cam v4 White quantity",
      "Increase Wyze Cam v4 White quantity",
      "Decrease Wyze Cam Pan v3 White quantity",
      "Increase Wyze Cam Pan v3 White quantity",
      "Decrease Wyze Sense Motion Sensor quantity",
      "Increase Wyze Sense Motion Sensor quantity",
      "Decrease Wyze MicroSD Card (256GB) quantity",
      "Increase Wyze MicroSD Card (256GB) quantity",
      "Checkout",
      "Save my system for later",
    ]) {
      await user.tab();
      expect(reviewButton(aside, name)).toHaveFocus();
    }
  });

  it("FR-021: totals have no live region", () => {
    const aside = renderPage();

    // The Save button is a direct child of the summary root.
    const summary = reviewButton(
      aside,
      "Save my system for later",
    ).parentElement;
    if (!summary) throw new Error("No summary");
    expect(within(summary).getByText("$209.87")).toBeInTheDocument();
    expect(summary.querySelector("[aria-live]")).toBeNull();
    expect(summary.closest("[aria-live]")).toBeNull();
  });
});
