import { excerptId } from "@/lib/format"

export function ExcerptId({
  value,
  empty = "—",
}: {
  value: string | null | undefined
  empty?: string
}) {
  if (!value) {
    return <span className="font-mono text-xs text-muted-foreground">{empty}</span>
  }

  return (
    <span className="font-mono text-xs" title={value}>
      {excerptId(value)}
    </span>
  )
}
