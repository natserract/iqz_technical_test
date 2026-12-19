import { cn } from "cn"

export function AppLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-md border border-border bg-foreground text-[10px] font-medium tracking-wide text-background",
        className,
      )}
      aria-hidden="true"
    >
      IQ
    </span>
  )
}
