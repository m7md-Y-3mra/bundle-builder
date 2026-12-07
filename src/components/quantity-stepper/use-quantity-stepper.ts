import {
  REVIEW_ICON_MINUS,
  REVIEW_ICON_MINUS_DISABLED,
  REVIEW_ICON_PLUS,
  REVIEW_ICON_PLUS_DISABLED,
} from "./quantity-stepper.constants";
import type {
  QuantityStepperProps,
  QuantityStepperView,
} from "./quantity-stepper.types";

/**
 * Card look (D-25): "−" muted at quantity ≤ 1; a disabled "+" uses the same muted look.
 * Review look (R-04): never muted; a disabled button shows its "-disabled" icon.
 */
export function useQuantityStepper({
  variant,
  quantity,
  canIncrease,
  canDecrease,
}: Pick<
  QuantityStepperProps,
  "variant" | "quantity" | "canIncrease" | "canDecrease"
>): QuantityStepperView {
  const isCard = variant === "card";

  return {
    minusMuted: isCard && quantity <= 1,
    plusMuted: isCard && !canIncrease,
    reviewMinusIcon: canDecrease
      ? REVIEW_ICON_MINUS
      : REVIEW_ICON_MINUS_DISABLED,
    reviewPlusIcon: canIncrease ? REVIEW_ICON_PLUS : REVIEW_ICON_PLUS_DISABLED,
  };
}
