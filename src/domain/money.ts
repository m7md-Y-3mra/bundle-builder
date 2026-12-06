import type { Product } from "../../shared/catalog-schema";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Formats integer cents as US dollars. The only place cents become dollars. */
export function formatPrice(cents: number): string {
  return usd.format(cents / 100);
}

/**
 * Price text shown to the shopper: 0 → "FREE", monthly → "$9.99/mo", else formatPrice().
 * Builds on formatPrice() so cents still become dollars in one place (D-16).
 */
export function formatDisplayPrice(
  cents: number,
  billing: Product["billing"],
): string {
  if (cents === 0) return "FREE";
  const text = formatPrice(cents);
  return billing === "monthly" ? `${text}/mo` : text;
}

/** Integer division of non-negative cents by a divisor ≥ 1, ties rounded up. */
export function divideRoundHalfUp(cents: number, divisor: number): number {
  return Math.floor((2 * cents + divisor) / (2 * divisor));
}
