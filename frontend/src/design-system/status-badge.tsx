import { Badge } from "@/components/ui/badge"
import { cn } from "cn"

const toneClass = {
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
} as const

export function StatusBadge({
  children,
  tone = "muted",
}: {
  children: string
  tone?: keyof typeof toneClass
}) {
  return (
    <Badge variant="outline" className={cn("rounded-md font-medium capitalize", toneClass[tone])}>
      {children}
    </Badge>
  )
}
