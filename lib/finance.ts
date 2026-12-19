/**
 * Round to 2 decimal places safely to avoid IEEE-754 floating-point drift
 * in currency calculations.
 */
export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export interface BookingFinancialInput {
  sellingPrice: number
  discount?: number
  serviceFee?: number
  otherCharge?: number
  supplierCostTotal?: number
  directExpense?: number
}

export interface BookingFinancialSummary {
  totalInvoice: number
  supplierCostTotal: number
  directExpense: number
  grossProfit: number
  marginPercent: number
}

/**
 * Compute booking financial totals from component amounts.
 * Booking amount, customer collections, supplier payments, and profit are
 * tracked separately per PRD financial rules.
 */
export function calculateBookingFinancials(
  input: BookingFinancialInput
): BookingFinancialSummary {
  const sellingPrice = Number(input.sellingPrice) || 0
  const discount = Number(input.discount) || 0
  const serviceFee = Number(input.serviceFee) || 0
  const otherCharge = Number(input.otherCharge) || 0
  const supplierCostTotal = Number(input.supplierCostTotal) || 0
  const directExpense = Number(input.directExpense) || 0

  const totalInvoice = roundCurrency(sellingPrice - discount + serviceFee + otherCharge)
  const grossProfit = roundCurrency(totalInvoice - supplierCostTotal - directExpense)
  const marginPercent =
    totalInvoice > 0 ? roundCurrency((grossProfit / totalInvoice) * 100) : 0

  return {
    totalInvoice,
    supplierCostTotal: roundCurrency(supplierCostTotal),
    directExpense: roundCurrency(directExpense),
    grossProfit,
    marginPercent,
  }
}

export function generateRef(prefix: string, seq: number): string {
  const year = new Date().getFullYear()
  return `INT-${prefix}-${year}-${String(seq).padStart(4, '0')}`
}
