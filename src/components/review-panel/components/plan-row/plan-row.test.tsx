import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { createInitialState } from "../../../../domain/bundle-reducer";
import { getReviewGroups } from "../../../../domain/selectors";
import { BundleProvider, CatalogProvider } from "../../../../state";
import { PlanRow } from "./index";
import styles from "./plan-row.module.css";

const catalog = catalogSchema.parse(catalogJson);

/** The seed plan line (the only monthly line). */
function seedPlanLine() {
  const line = getReviewGroups(catalog, createInitialState(catalog))
    .flatMap((group) => group.lines)
    .find((candidate) => candidate.billing === "monthly");
  if (!line) throw new Error("No seed plan line");
  return line;
}

function renderPlanRow() {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <ul>
          <PlanRow line={seedPlanLine()} />
        </ul>
      </BundleProvider>
    </CatalogProvider>,
  );
  return screen.getByRole("listitem");
}

afterEach(() => {
  cleanup();
});

describe("PlanRow", () => {
  it("D-27: the plan row has no stepper and shows Cam Unlimited with its accent", () => {
    const item = renderPlanRow();

    expect(within(item).queryByRole("button")).toBeNull();
    const accent = within(item).getByText("Unlimited");
    expect(accent.tagName).toBe("SPAN");
    expect(accent.closest("p")).toHaveTextContent(/^Cam Unlimited$/);
    expect(accent).toHaveClass(styles.accent);
    expect(accent.previousSibling?.textContent?.endsWith(" ")).toBe(true);

    const icon = item.querySelector("img");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("alt", "");

    expect(item.querySelector("s")).toHaveTextContent("$12.99/mo");
    expect(within(item).getByText("$9.99/mo")).toBeInTheDocument();
  });
});
