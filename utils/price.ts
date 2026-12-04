/**
 * price.ts
 * --------
 * Small money helpers used by the checkout test to calculate the EXPECTED
 * item total, tax and total, independently of the app.
 *
 * Why work in cents? 0.1 + 0.2 !== 0.3 in JavaScript. Converting to whole
 * cents before adding avoids floating-point errors in money assertions.
 */

/** Round a number to 2 decimal places (standard half-up money rounding). */
export function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Add up a list of prices safely using whole cents. */
export function sumPrices(prices: number[]): number {
  const totalCents = prices.reduce((sum, price) => sum + Math.round(price * 100), 0);
  return totalCents / 100;
}

/** Format a number the way the app shows it, e.g. 45.98 -> "$45.98". */
export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
