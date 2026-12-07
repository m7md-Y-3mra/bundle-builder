import type { MouseEvent } from "react";

export type QuantityStepperProps = {
  variant: "card" | "review";
  quantity: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increaseLabel: string;
  decreaseLabel: string;
  onIncrease: () => void;
  /** Receives the click event so a review line can read `event.currentTarget` (R-06); the card ignores it. */
  onDecrease: (event: MouseEvent<HTMLButtonElement>) => void;
};

export type QuantityStepperView = {
  minusMuted: boolean;
  plusMuted: boolean;
  /** Review look icon srcs: the "-disabled" icon when that button is disabled. */
  reviewMinusIcon: string;
  reviewPlusIcon: string;
};
