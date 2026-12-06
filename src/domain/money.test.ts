import { describe, expect, it } from "vitest";
import { divideRoundHalfUp, formatDisplayPrice, formatPrice } from "./money";

describe("formatPrice", () => {
  it.each([
    [2798, "$27.98"],
    [0, "$0.00"],
    [20987, "$209.87"],
    [123456, "$1,234.56"],
  ])("formatPrice(%i) → %s", (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected);
  });
});

describe("formatDisplayPrice", () => {
  it.each([
    [0, "once", "FREE"],
    [0, "monthly", "FREE"],
    [999, "monthly", "$9.99/mo"],
    [2798, "once", "$27.98"],
    [2992, "once", "$29.92"],
  ] as const)("formatDisplayPrice(%i, %s) → %s", (cents, billing, expected) => {
    expect(formatDisplayPrice(cents, billing)).toBe(expected);
  });
});

describe("divideRoundHalfUp", () => {
  it.each([
    [19988, 12, 1666],
    [18, 12, 2], // 1.5 → 2, tie rounds up
    [17, 12, 1],
    [0, 12, 0],
    [24, 12, 2], // exact division
  ])("divideRoundHalfUp(%i, %i) → %i", (cents, divisor, expected) => {
    expect(divideRoundHalfUp(cents, divisor)).toBe(expected);
  });
});
