import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import type { Order } from "@/contracts"
import { readableCaughtError } from "@/lib/errors"
import { excerptId } from "@/lib/format"
import { cancelOrder } from "@/lib/orders-api"

export function OrderCancelConfirm({
  order,
  onCancel,
  onCancelled,
}: {
  order: Order
  onCancel: () => void
  onCancelled: (order: Order) => Promise<void>
}) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">
        Cancel order <span className="font-mono text-foreground">{excerptId(order.id)}</span> for{" "}
        <span className="font-medium text-foreground">{order.customer}</span>? Stock for each item
        will be restored.
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Keep order
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setPending(true)
            setError(null)
            void cancelOrder(order.id)
              .then(async (cancelled) => {
                await onCancelled(cancelled)
              })
              .catch((caught: unknown) => {
                setError(readableCaughtError(caught, "Could not cancel this order."))
              })
              .finally(() => setPending(false))
          }}
        >
          Cancel order
        </Button>
      </DialogFooter>
    </div>
  )
}
