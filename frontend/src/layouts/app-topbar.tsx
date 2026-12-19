import { Clock3Icon } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppLogo } from "@/design-system"
import { useClock } from "@/hooks/use-clock"
import { useHealth } from "@/hooks/use-health"
import { cn } from "cn"

export function AppTopBar() {
  const clock = useClock()
  const health = useHealth()
  const healthy = health.status === "ok"

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-3">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger />
        <AppLogo />
        <p className="truncate text-sm text-muted-foreground">
          <span className="font-medium text-foreground">IQZ</span>
          <span className="px-1.5 text-muted-foreground">/</span>
          Inventory
        </p>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span
          className="inline-flex items-center gap-1.5"
          title={health.status === "error" ? health.message : "API health"}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              health.status === "loading" && "bg-muted-foreground",
              healthy && "bg-success",
              health.status === "error" && "bg-warning",
            )}
            aria-hidden="true"
          />
          {health.status === "ok"
            ? `API v${health.data.version}`
            : health.status === "loading"
              ? "Checking API"
              : "API unavailable"}
        </span>
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <Clock3Icon className="size-3.5" aria-hidden="true" />
          {clock}
        </span>
      </div>
    </header>
  )
}
