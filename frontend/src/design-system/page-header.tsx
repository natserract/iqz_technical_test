import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export function PageHeader({
  icon: Icon,
  title,
  trailing,
}: {
  icon: LucideIcon
  title: string
  trailing?: ReactNode
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b border-border px-4 py-3">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="truncate text-sm font-medium text-foreground">{title}</h1>
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  )
}
