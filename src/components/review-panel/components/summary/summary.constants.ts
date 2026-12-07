/** Satisfaction badge (reference markup line 1216). */
export const BADGE_SRC = "/assets/satisfaction-badge.png";
export const BADGE_ALT = "100% Wyze satisfaction guarantee badge";

export const CHECKOUT_LABEL = "Checkout";
export const SAVE_LABEL = "Save my system for later";
/** Save link text and status after a successful save (D-09). */
export const SAVED_LABEL = "Saved ✓";
/** Save link text and status when the save fails; U+2019 apostrophe (D-30). */
export const SAVE_FAILED_LABEL = "Couldn’t save";
/** How long the save result shows before the label returns (D-09, D-30). */
export const SAVE_FEEDBACK_MS = 2000;
/** Message under Checkout after a click; U+2019 apostrophe (D-29). */
export const CHECKOUT_MESSAGE = "Checkout isn’t available in this demo.";
/** How long the Checkout message shows (D-29). */
export const CHECKOUT_MESSAGE_MS = 4000;

/** Financing pill text; `amount` is already formatted ("$16.66"). */
export function financingText(amount: string): string {
  return `as low as ${amount}/mo`;
}

/** Savings sentence; U+2019 apostrophe as in the reference. */
export function savingsText(amount: string): string {
  return `Congrats! You’re saving ${amount} on your security bundle!`;
}
