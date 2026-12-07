export type SummaryView = {
  badgeSrc: string;
  badgeAlt: string;
  /** "as low as $16.66/mo". */
  financingText: string;
  /** Struck pre-discount total; only when savings > 0 (FR-019). */
  preDiscountText?: string;
  totalText: string;
  /** "Congrats! You’re saving …"; only when savings > 0 (FR-019). */
  savingsText?: string;
  checkoutLabel: string;
  saveLabel: string;
};
