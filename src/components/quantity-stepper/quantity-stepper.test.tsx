import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MouseEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuantityStepper } from "./index";
import styles from "./quantity-stepper.module.css";
import type { QuantityStepperProps } from "./index";

const INCREASE = "Increase Wyze Cam v4 Black quantity";
const DECREASE = "Decrease Wyze Cam v4 Black quantity";

function renderStepper(overrides: Partial<QuantityStepperProps> = {}) {
  const props: QuantityStepperProps = {
    variant: "card",
    quantity: 1,
    canIncrease: true,
    canDecrease: true,
    increaseLabel: INCREASE,
    decreaseLabel: DECREASE,
    onIncrease: vi.fn(),
    onDecrease: vi.fn(),
    ...overrides,
  };
  render(<QuantityStepper {...props} />);
  return {
    plus: screen.getByRole("button", { name: INCREASE }),
    minus: screen.getByRole("button", { name: DECREASE }),
  };
}

afterEach(() => {
  cleanup();
});

describe("QuantityStepper", () => {
  it("buttons are found by their aria-label", () => {
    const { plus, minus } = renderStepper();

    expect(plus).toHaveAttribute("type", "button");
    expect(minus).toHaveAttribute("type", "button");
  });

  it("disabled attribute follows canIncrease / canDecrease", () => {
    const { plus, minus } = renderStepper({
      canIncrease: false,
      canDecrease: false,
    });

    expect(plus).toBeDisabled();
    expect(minus).toBeDisabled();

    cleanup();
    const enabled = renderStepper({ canIncrease: true, canDecrease: true });
    expect(enabled.plus).toBeEnabled();
    expect(enabled.minus).toBeEnabled();
  });

  it("clicks call onIncrease / onDecrease", async () => {
    const user = userEvent.setup();
    const onIncrease = vi.fn();
    const onDecrease = vi.fn();
    const { plus, minus } = renderStepper({
      quantity: 2,
      onIncrease,
      onDecrease,
    });

    await user.click(plus);
    expect(onIncrease).toHaveBeenCalledTimes(1);
    expect(onDecrease).not.toHaveBeenCalled();

    await user.click(minus);
    expect(onDecrease).toHaveBeenCalledTimes(1);
  });

  it('value has aria-live="polite"', () => {
    renderStepper({ quantity: 3 });

    const value = screen.getByText("3");
    expect(value).toHaveAttribute("aria-live", "polite");
    expect(value).toHaveClass(styles.value);
  });

  it("D-25: card − is muted at 1 and disabled at 0", () => {
    const zero = renderStepper({ quantity: 0, canDecrease: false });
    expect(zero.minus).toBeDisabled();
    expect(zero.minus).toHaveClass(styles.muted);

    cleanup();
    const one = renderStepper({ quantity: 1, canDecrease: true });
    expect(one.minus).toBeEnabled();
    expect(one.minus).toHaveClass(styles.muted);

    cleanup();
    const two = renderStepper({ quantity: 2, canDecrease: true });
    expect(two.minus).toBeEnabled();
    expect(two.minus).not.toHaveClass(styles.muted);
  });

  it('disabled "+" has the muted look', () => {
    const { plus } = renderStepper({ canIncrease: false });
    expect(plus).toBeDisabled();
    expect(plus).toHaveClass(styles.plus, styles.muted);

    cleanup();
    const enabled = renderStepper({ canIncrease: true });
    expect(enabled.plus).not.toHaveClass(styles.muted);
  });

  it("review look: icons are icon-minus.svg and icon-plus.svg", () => {
    const { plus, minus } = renderStepper({ variant: "review" });

    expect(minus.parentElement).toHaveClass(styles.root, styles.review);
    expect(minus.querySelector("img")).toHaveAttribute(
      "src",
      "/assets/icon-minus.svg",
    );
    expect(plus.querySelector("img")).toHaveAttribute(
      "src",
      "/assets/icon-plus.svg",
    );
  });

  it("review look: a disabled button shows its -disabled icon", () => {
    const { plus, minus } = renderStepper({
      variant: "review",
      canDecrease: false,
      canIncrease: false,
    });

    expect(minus).toBeDisabled();
    expect(plus).toBeDisabled();
    expect(minus.querySelector("img")).toHaveAttribute(
      "src",
      "/assets/icon-minus-disabled.svg",
    );
    expect(plus.querySelector("img")).toHaveAttribute(
      "src",
      "/assets/icon-plus-disabled.svg",
    );
  });

  it("review look: no muted state at quantity 1", () => {
    const { plus, minus } = renderStepper({
      variant: "review",
      quantity: 1,
      canIncrease: false,
    });

    expect(minus).not.toHaveClass(styles.muted);
    expect(plus).not.toHaveClass(styles.muted);
  });

  it("review look: − carries data-review-decrease", () => {
    const review = renderStepper({ variant: "review" });
    expect(review.minus).toHaveAttribute("data-review-decrease");
    expect(review.plus).not.toHaveAttribute("data-review-decrease");

    cleanup();
    const card = renderStepper({ variant: "card" });
    expect(card.minus).not.toHaveAttribute("data-review-decrease");
    expect(card.plus).not.toHaveAttribute("data-review-decrease");
  });

  it("onDecrease receives the click event", async () => {
    const user = userEvent.setup();
    // React resets currentTarget after the handler returns, so read it during the call.
    let currentTarget: EventTarget | null = null;
    const onDecrease = vi.fn((event: MouseEvent<HTMLButtonElement>) => {
      currentTarget = event.currentTarget;
    });
    const { minus } = renderStepper({ variant: "review", onDecrease });

    await user.click(minus);

    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(currentTarget).toBe(minus);
  });
});
