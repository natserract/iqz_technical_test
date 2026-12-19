import { LayoutDashboardIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useRequest, useView } from "react-fate"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MetricCard, PageHeader } from "@/design-system"
import type { DailySalesReport } from "@/contracts"
import { DashboardView } from "@/fate/views"
import { readableCaughtError } from "@/lib/errors"
import { formatMoney } from "@/lib/format"
import { fetchDailySales, todayInJakarta } from "@/lib/reports-api"

export function DashboardPage() {
  const { dashboard } = useRequest(
    {
      dashboard: { view: DashboardView },
    },
    { mode: "network-only" },
  )
  const data = useView(DashboardView, dashboard)
  const [date, setDate] = useState(todayInJakarta)
  const [report, setReport] = useState<DailySalesReport | null>(null)
  const [reportError, setReportError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setReportError(null)
    void fetchDailySales(date)
      .then((next) => {
        if (!cancelled) {
          setReport(next)
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setReport(null)
          setReportError(readableCaughtError(caught, "Could not load daily sales."))
        }
      })
    return () => {
      cancelled = true
    }
  }, [date])

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={LayoutDashboardIcon} title="Dashboard" />
      <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total products"
          value={String(data.total_products)}
          hint="Catalog size"
        />
        <MetricCard
          label="Active products"
          value={String(data.active_products)}
          hint="Available to order"
        />
        <MetricCard
          label="Total stock value"
          value={formatMoney(data.total_stock_value)}
          hint="Price × stock on hand"
        />
        <MetricCard
          label="Low-stock count"
          value={String(data.low_stock_count)}
          hint="Stock at or below 10"
        />
      </div>
      <div className="flex flex-col gap-4 px-4 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-foreground">Daily sales</h2>
            <p className="text-xs text-muted-foreground">
              Created orders
            </p>
          </div>
          <div className="grid w-full gap-2 sm:w-48">
            <Label htmlFor="daily-sales-date">Date</Label>
            <Input
              id="daily-sales-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
        </div>
        {reportError ? <p className="text-sm text-destructive">{reportError}</p> : null}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Orders"
            value={report ? String(report.order_count) : "—"}
            hint="Currently created"
          />
          <MetricCard
            label="Items sold"
            value={report ? String(report.items_sold) : "—"}
            hint="Quantity on created orders"
          />
          <MetricCard
            label="Total sales"
            value={report ? formatMoney(report.total_sales) : "—"}
            hint="Created order totals"
          />
          <MetricCard
            label="Cancelled"
            value={report ? String(report.cancelled_count) : "—"}
            hint="Cancelled orders created that day"
          />
        </div>
      </div>
    </div>
  )
}
