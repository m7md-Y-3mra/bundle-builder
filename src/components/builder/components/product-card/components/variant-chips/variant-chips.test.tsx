import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VariantChips } from "./index";
import styles from "./variant-chips.module.css";
import type { VariantChipsProps } from "./index";

const TITLE = "Wyze Cam v4";

function chips(pressedId?: string): VariantChipsProps["chips"] {
  return [
    {
      id: "white",
      label: "White",
      swatch: { src: "/assets/swatch-white.png", width: 28, height: 28 },
      pressed: pressedId === "white",
    },
    {
      id: "black",
      label: "Black",
      swatch: { src: "/assets/swatch-black.png", width: 22, height: 22 },
      pressed: pressedId === "black",
    },
  ];
}

function renderChips(overrides: Partial<VariantChipsProps> = {}) {
  const props: VariantChipsProps = {
    productTitle: TITLE,
    chips: chips("white"),
    onSelect: vi.fn(),
    ...overrides,
  };
  render(<VariantChips {...props} />);
  return props;
}

afterEach(() => {
  cleanup();
});

describe("VariantChips", () => {
  it('group is named "{title} color"', () => {
    renderChips();

    expect(
      screen.getByRole("group", { name: "Wyze Cam v4 color" }),
    ).toBeInTheDocument();
  });

  it("one button per chip, named by its label, with aria-pressed", () => {
    renderChips();

    const group = screen.getByRole("group", { name: "Wyze Cam v4 color" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(2);

    const white = within(group).getByRole("button", { name: "White" });
    const black = within(group).getByRole("button", { name: "Black" });
    expect(white).toHaveAttribute("type", "button");
    expect(white).toHaveAttribute("aria-pressed", "true");
    expect(white).toHaveClass(styles.chip, styles.pressed);
    expect(black).toHaveAttribute("aria-pressed", "false");
    expect(black).toHaveClass(styles.chip);
    expect(black).not.toHaveClass(styles.pressed);
  });

  it('thumbnail has alt="" and the given width / height', () => {
    renderChips();

    const whiteImg = screen
      .getByRole("button", { name: "White" })
      .querySelector("img");
    const blackImg = screen
      .getByRole("button", { name: "Black" })
      .querySelector("img");

    expect(whiteImg).toHaveAttribute("alt", "");
    expect(whiteImg).toHaveAttribute("src", "/assets/swatch-white.png");
    expect(whiteImg).toHaveStyle({ width: "28px", height: "28px" });
    expect(whiteImg).toHaveClass(styles.thumb);
    expect(blackImg).toHaveAttribute("alt", "");
    expect(blackImg).toHaveStyle({ width: "22px", height: "22px" });
  });

  it("clicking a chip calls onSelect(id)", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderChips({ onSelect });

    await user.click(screen.getByRole("button", { name: "Black" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("black");
  });

  it("no chip is pressed when none is active", () => {
    renderChips({ chips: chips() });

    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAttribute("aria-pressed", "false");
      expect(button).not.toHaveClass(styles.pressed);
    }
  });
});
