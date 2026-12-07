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
  /** "Save my system for later", or "Saved ✓" / "Couldn’t save" while a result shows. */
  saveLabel: string;
  /** Hidden status text while a save result shows; `key` remounts it on a repeat save. */
  saveStatus?: { text: string; key: number };
  onSave: () => void;
  /** Visible status text under Checkout while shown; `key` remounts it on a repeat click (D-29). */
  checkoutMessage?: { text: string; key: number };
  onCheckout: () => void;
};
