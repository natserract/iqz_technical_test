import type { AppClient } from "@/fate/client"
import { DashboardView } from "@/fate/views"

export async function refreshDashboard(fate: AppClient) {
  await fate.request(
    {
      dashboard: { view: DashboardView },
    },
    { mode: "network-only" },
  )
}
