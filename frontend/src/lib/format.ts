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

const excerptTail = 6

export function excerptId(value: string) {
  const separatorIndex = Math.max(value.indexOf("_"), value.indexOf("-"))
  if (separatorIndex < 0) {
    return value.length <= excerptTail + 1 ? value : `…${value.slice(-excerptTail)}`
  }

  const prefix = value.slice(0, separatorIndex + 1)
  const rest = value.slice(separatorIndex + 1)
  if (rest.length <= excerptTail) {
    return value
  }

  return `${prefix}…${rest.slice(-excerptTail)}`
}

export function excerptIdsInText(value: string) {
  return value.replace(
    /\b(?:prd|ord|oit|mov)_[0-7][0-9a-hjkmnp-tv-z]{25}\b|\bSKU-[A-Z0-9-]{3,}\b/g,
    excerptId,
  )
}

export function matchesQuery(query: string | undefined, values: Array<string | number>) {
  const needle = query?.trim().toLowerCase()
  if (!needle) {
    return true
  }

  return values.some((value) => String(value).toLowerCase().includes(needle))
}
