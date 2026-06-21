// Core business formulas for the inventory + profit calculator.

export function calcProfit(sellPrice: number, buyPrice: number, quantitySold: number) {
  return (sellPrice - buyPrice) * quantitySold;
}

export function calcExpectedStock(currentStock: number, restock: number, sales: number) {
  return currentStock + restock - sales;
}

export function calcAccuracy(physical: number, expected: number) {
  if (expected === 0) return physical === 0 ? 100 : 0;
  return (physical / expected) * 100;
}

export function calcDifference(physical: number, expected: number) {
  return physical - expected;
}

export function calcLoss(difference: number, buyPrice: number) {
  // Only a shortage (negative difference) represents a loss
  if (difference >= 0) return 0;
  return Math.abs(difference) * buyPrice;
}

export function formatMoney(value: number, currency = "KES") {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}
