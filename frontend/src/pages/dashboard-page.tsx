import { LayoutDashboardIcon } from "lucide-react"
import { useRequest, useView } from "react-fate"
import { MetricCard, PageHeader } from "@/design-system"
import { DashboardView } from "@/fate/views"
import { formatMoney } from "@/lib/format"

export function DashboardPage() {
  const { dashboard } = useRequest({
    dashboard: { view: DashboardView },
  })
  const data = useView(DashboardView, dashboard)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={LayoutDashboardIcon} title="Dashboard" />
      <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Products" value={String(data.productCount)} hint="Catalog size" />
        <MetricCard
          label="Low or out of stock"
          value={String(data.lowStockCount)}
          hint="Needs replenishment"
        />
        <MetricCard
          label="Open orders"
          value={String(data.openOrderCount)}
          hint="Pending or paid"
        />
        <MetricCard
          label="Inventory value"
          value={formatMoney(data.inventoryValue)}
          hint="Price × stock on hand"
        />
      </div>
    </div>
  )
}
