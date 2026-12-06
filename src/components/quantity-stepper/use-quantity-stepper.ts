import type {
  QuantityStepperProps,
  QuantityStepperView,
} from "./quantity-stepper.types";

/** Card look (D-25): "−" muted at quantity ≤ 1; a disabled "+" uses the same muted look. */
export function useQuantityStepper({
  quantity,
  canIncrease,
}: Pick<
  QuantityStepperProps,
  "quantity" | "canIncrease"
>): QuantityStepperView {
  return { minusMuted: quantity <= 1, plusMuted: !canIncrease };
}
