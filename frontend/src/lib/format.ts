export function formatMoney(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value))
}

export function matchesQuery(query: string | undefined, values: Array<string | number>) {
  const needle = query?.trim().toLowerCase()
  if (!needle) {
    return true
  }

  return values.some((value) => String(value).toLowerCase().includes(needle))
}
