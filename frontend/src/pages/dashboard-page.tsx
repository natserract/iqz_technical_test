import { LayoutDashboardIcon } from "lucide-react"
import { useRequest, useView } from "react-fate"
import { MetricCard, PageHeader } from "@/design-system"
import { DashboardView } from "@/fate/views"
import { formatMoney } from "@/lib/format"

export function DashboardPage() {
  const { dashboard } = useRequest(
    {
      dashboard: { view: DashboardView },
    },
    { mode: "network-only" },
  )
  const data = useView(DashboardView, dashboard)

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
    </div>
  )
}
