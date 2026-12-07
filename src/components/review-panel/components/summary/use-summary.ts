import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "../../../../domain/money";
import { saveBundle } from "../../../../domain/persistence";
import { getTotals } from "../../../../domain/selectors";
import { useBundleState, useCatalog } from "../../../../state";
import {
  BADGE_ALT,
  BADGE_SRC,
  CHECKOUT_LABEL,
  CHECKOUT_MESSAGE,
  CHECKOUT_MESSAGE_MS,
  financingText,
  SAVE_FAILED_LABEL,
  SAVE_FEEDBACK_MS,
  SAVE_LABEL,
  SAVED_LABEL,
  savingsText,
} from "./summary.constants";
import type { SummaryView } from "./summary.types";

type Flash<T> = { value: T; id: number } | null;

/**
 * A value shown for `durationMs` (research R-04). Each `show` makes a new
 * object, so the effect re-runs: the old timer is cleared and a new one
 * starts. The cleanup also clears the timer on unmount. State is set only in
 * `show` and in the timeout callback.
 */
function useFlash<T>(durationMs: number): [Flash<T>, (value: T) => void] {
  const [flash, setFlash] = useState<Flash<T>>(null);

  const show = useCallback((value: T) => {
    setFlash((prev) => ({ value, id: (prev?.id ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    if (flash === null) return;
    const timer = setTimeout(() => {
      setFlash(null);
    }, durationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [flash, durationMs]);

  return [flash, show];
}

/**
 * Totals use `formatPrice` only (never `formatDisplayPrice`), so a $0.00
 * total never reads "FREE" (R-10). Save happens only on click (D-09).
 */
export function useSummary(): SummaryView {
  const state = useBundleState();
  const totals = getTotals(useCatalog(), state);
  const hasSavings = totals.savingsCents > 0;
  const [saveFlash, showSave] = useFlash<"saved" | "failed">(SAVE_FEEDBACK_MS);

  const [checkoutFlash, showCheckout] = useFlash<true>(CHECKOUT_MESSAGE_MS);

  const onSave = () => {
    showSave(saveBundle(state) ? "saved" : "failed");
  };

  /** Shows the D-29 message only: no dispatch, no save, no navigation. */
  const onCheckout = () => {
    showCheckout(true);
  };

  const saveLabel =
    saveFlash?.value === "saved"
      ? SAVED_LABEL
      : saveFlash?.value === "failed"
        ? SAVE_FAILED_LABEL
        : SAVE_LABEL;

  return {
    badgeSrc: BADGE_SRC,
    badgeAlt: BADGE_ALT,
    financingText: financingText(formatPrice(totals.financingMonthlyCents)),
    totalText: formatPrice(totals.totalCents),
    checkoutLabel: CHECKOUT_LABEL,
    saveLabel,
    onSave,
    onCheckout,
    ...(saveFlash && { saveStatus: { text: saveLabel, key: saveFlash.id } }),
    ...(checkoutFlash && {
      checkoutMessage: { text: CHECKOUT_MESSAGE, key: checkoutFlash.id },
    }),
    ...(hasSavings && {
      preDiscountText: formatPrice(totals.preDiscountCents),
      savingsText: savingsText(formatPrice(totals.savingsCents)),
    }),
  };
}
