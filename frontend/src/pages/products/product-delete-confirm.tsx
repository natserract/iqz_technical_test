import { useState } from "react"
import { useFateClient, useView, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { readableCaughtError, readableErrorMessage } from "@/lib/errors"
import { ProductRowView } from "@/pages/products/product-row"

export function ProductDeleteConfirm({
  product,
  list,
  onCancel,
  onDeleted,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onCancel: () => void
  onDeleted: () => Promise<void>
}) {
  const fate = useFateClient()
  const current = useView(ProductRowView, product)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">
        Delete <span className="font-medium text-foreground">{current.name}</span>? This cannot be
        undone.
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setPending(true)
            setError(null)
            void fate.mutations.product
              .delete({
                input: { id: current.id },
                delete: true,
                invalidate: [list],
              })
              .then(async ({ error: mutationError }) => {
                if (mutationError) {
                  setError(readableErrorMessage(mutationError.message, "Could not delete this product."))
                  return
                }
                await onDeleted()
              })
              .catch((caught: unknown) => {
                setError(readableCaughtError(caught, "Could not delete this product."))
              })
              .finally(() => setPending(false))
          }}
        >
          Delete product
        </Button>
      </DialogFooter>
    </div>
  )
}
