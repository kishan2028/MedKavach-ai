// ============================================================
// src/lib/formatCurrency.ts
// Indian Rupee (INR) display formatter for supply valuations
// ============================================================

const USD_TO_INR = 84;

export function formatInr(amountUsd: number): string {
  const inr = Math.round(amountUsd * USD_TO_INR);
  return `₹${inr.toLocaleString('en-IN')}`;
}
