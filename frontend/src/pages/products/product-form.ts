import { formatMoney } from "@/lib/format"

export type ProductFieldErrors = {
  name?: string
  price?: string
  description?: string
}

type FieldIssue = {
  path: PropertyKey[]
  message: string
}

const PRICE_MAX = 1_000_000_000_000

export function formatPriceInput(raw: string): string {
  if (raw.trim() === "") {
    return ""
  }

  const digits = raw.replace(/\D/g, "")
  if (digits === "") {
    return raw
  }

  const price = Number(digits)
  if (!Number.isSafeInteger(price)) {
    return digits
  }

  return formatMoney(price)
}

function digitsFromPriceInput(raw: string): { digits: string } | { error: string } {
  const trimmed = raw.trim()
  if (trimmed === "") {
    return { error: "Price is required" }
  }

  const compact = trimmed.replace(/^Rp/i, "").replace(/[\s\u00a0]/g, "")
  if (compact === "") {
    return { error: "Price is required" }
  }
  if (/^\d+$/.test(compact)) {
    return { digits: compact }
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(compact)) {
    return { digits: compact.replaceAll(".", "") }
  }
  return { error: "Price must be a whole number" }
}

export function parsePriceInput(raw: string): { price: number } | { error: string } {
  const parsed = digitsFromPriceInput(raw)
  if ("error" in parsed) {
    return parsed
  }

  const price = Number(parsed.digits)
  if (!Number.isSafeInteger(price) || price > PRICE_MAX) {
    return { error: "Price is out of range" }
  }
  if (price <= 0) {
    return { error: "Price must be greater than 0" }
  }
  return { price }
}

export function fieldErrorsFromIssues(issues: FieldIssue[]): ProductFieldErrors {
  const errors: ProductFieldErrors = {}
  for (const issue of issues) {
    const field = issue.path[0]
    if (field === "name" || field === "price" || field === "description") {
      errors[field] ??= issue.message
    }
  }
  return errors
}
