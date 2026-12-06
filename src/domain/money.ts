const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Formats integer cents as US dollars. The only place cents become dollars. */
export function formatPrice(cents: number): string {
  return usd.format(cents / 100);
}

/** Integer division of non-negative cents by a divisor ≥ 1, ties rounded up. */
export function divideRoundHalfUp(cents: number, divisor: number): number {
  return Math.floor((2 * cents + divisor) / (2 * divisor));
}
