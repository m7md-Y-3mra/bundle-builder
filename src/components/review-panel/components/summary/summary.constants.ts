/** Satisfaction badge (reference markup line 1216). */
export const BADGE_SRC = "/assets/satisfaction-badge.png";
export const BADGE_ALT = "100% Wyze satisfaction guarantee badge";

export const CHECKOUT_LABEL = "Checkout";
export const SAVE_LABEL = "Save my system for later";

/** Financing pill text; `amount` is already formatted ("$16.66"). */
export function financingText(amount: string): string {
  return `as low as ${amount}/mo`;
}

/** Savings sentence; U+2019 apostrophe as in the reference. */
export function savingsText(amount: string): string {
  return `Congrats! You’re saving ${amount} on your security bundle!`;
}
