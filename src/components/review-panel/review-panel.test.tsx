import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../data/catalog.json";
import { catalogSchema } from "../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../state";
import { REVIEW_HEADING_ID, ReviewPanel } from "./index";

const catalog = catalogSchema.parse(catalogJson);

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
