import { formatPrice } from "../../../../domain/money";
import { getTotals } from "../../../../domain/selectors";
import { useBundleState, useCatalog } from "../../../../state";
import {
  BADGE_ALT,
  BADGE_SRC,
  CHECKOUT_LABEL,
  financingText,
  SAVE_LABEL,
  savingsText,
} from "./summary.constants";
import type { SummaryView } from "./summary.types";

/**
 * Totals use `formatPrice` only (never `formatDisplayPrice`), so a $0.00
 * total never reads "FREE" (R-10).
 */
export function useSummary(): SummaryView {
  const totals = getTotals(useCatalog(), useBundleState());
  const hasSavings = totals.savingsCents > 0;

  return {
    badgeSrc: BADGE_SRC,
    badgeAlt: BADGE_ALT,
    financingText: financingText(formatPrice(totals.financingMonthlyCents)),
    totalText: formatPrice(totals.totalCents),
    checkoutLabel: CHECKOUT_LABEL,
    saveLabel: SAVE_LABEL,
    ...(hasSavings && {
      preDiscountText: formatPrice(totals.preDiscountCents),
      savingsText: savingsText(formatPrice(totals.savingsCents)),
    }),
  };
}
