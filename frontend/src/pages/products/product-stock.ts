export function stockLabel(stock: number) {
  if (stock === 0) return "out"
  if (stock <= 10) return "low"
  return "in stock"
}

export function stockTone(stock: number) {
  if (stock === 0) return "danger" as const
  if (stock <= 10) return "warning" as const
  return "success" as const
}
