export function CountLine({
  label,
  count,
}: {
  label: string
  count: number
}) {
  return (
    <p className="flex items-center gap-2 text-sm text-foreground">
      <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
      <span>
        {label}: <span className="font-medium text-success">{count}</span>
      </span>
    </p>
  )
}
