export type QuantityStepperProps = {
  /** "review" is added in Phase 003. */
  variant: "card";
  quantity: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increaseLabel: string;
  decreaseLabel: string;
  onIncrease: () => void;
  onDecrease: () => void;
};

export type QuantityStepperView = {
  minusMuted: boolean;
  plusMuted: boolean;
};
