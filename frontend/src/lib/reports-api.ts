import {
  apiErrorSchema,
  dailySalesReportSchema,
  type ApiErrorBody,
  type DailySalesReport,
} from "@/contracts"
import { API_BASE_URL } from "@/lib/api"
import { ApiRequestError } from "@/lib/errors"

async function readApiError(response: Response): Promise<never> {
  const payload: unknown = await response.json().catch(() => null)
  const parsed = apiErrorSchema.safeParse(payload)
  if (parsed.success) {
    throw new ApiRequestError(response.status, parsed.data.error)
  }
  const fallback: ApiErrorBody = {
    code: "INTERNAL",
    message: "Something went wrong. Try again.",
  }
  throw new ApiRequestError(response.status, fallback)
}

export async function fetchDailySales(date: string): Promise<DailySalesReport> {
  const params = new URLSearchParams({ date })
  const response = await fetch(`${API_BASE_URL}/api/reports/daily-sales?${params.toString()}`)
  if (!response.ok) {
    await readApiError(response)
  }
  const payload: unknown = await response.json()
  return dailySalesReportSchema.parse(payload)
}

export function todayInJakarta() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}
