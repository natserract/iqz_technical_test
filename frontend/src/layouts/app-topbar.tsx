import { Clock3Icon } from "lucide-react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppLogo } from "@/design-system"
import { useClock } from "@/hooks/use-clock"

export function AppTopBar() {
  const clock = useClock()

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
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <Clock3Icon className="size-3.5" aria-hidden="true" />
          {clock}
        </span>
      </div>
    </header>
  )
}
