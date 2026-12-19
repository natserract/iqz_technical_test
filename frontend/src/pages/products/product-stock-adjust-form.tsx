import { useState } from "react"
import { useFateClient, useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  adjustStockRequestSchema,
  stockMovementTypeSchema,
  type StockMovementType,
} from "@/contracts"
import { ExcerptId } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { readableCaughtError, readableErrorMessage } from "@/lib/errors"

export const ProductStockAdjustView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  stock: true,
})

type StockAdjustFieldErrors = {
  type?: string
  qty?: string
  note?: string
}

const QTY_MAX = 1_000_000
const NOTE_MAX = 500

function parseQtyInput(raw: string): { qty: number } | { error: string } {
  const value = raw.trim()
  if (value === "") {
    return { error: "Quantity is required" }
  }
  if (!/^\d+$/.test(value)) {
    return { error: "Quantity must be a whole number" }
  }
  const qty = Number(value)
  if (!Number.isSafeInteger(qty) || qty > QTY_MAX) {
    return { error: "Quantity is out of range" }
  }
  if (qty <= 0) {
    return { error: "Quantity must be greater than 0" }
  }
  return { qty }
}

function parseMovementType(value: string): StockMovementType | null {
  const parsed = stockMovementTypeSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

export function ProductStockAdjustForm({
  product,
  list,
  onCancel,
  onAdjusted,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onCancel: () => void
  onAdjusted: () => Promise<void>
}) {
  const fate = useFateClient()
  const current = useView(ProductStockAdjustView, product)
  const [type, setType] = useState<StockMovementType>("in")
  const [qty, setQty] = useState("")
  const [note, setNote] = useState("")
  const [fieldErrors, setFieldErrors] = useState<StockAdjustFieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="grid gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const nextErrors: StockAdjustFieldErrors = {}
        const parsedQty = parseQtyInput(qty)
        if ("error" in parsedQty) {
          nextErrors.qty = parsedQty.error
        }
        const trimmedNote = note.trim()
        if (trimmedNote.length > NOTE_MAX) {
          nextErrors.note = "Note is too long"
        }

        const parsed = adjustStockRequestSchema.safeParse({
          type,
          qty: "qty" in parsedQty ? parsedQty.qty : Number.NaN,
          note: trimmedNote === "" ? null : trimmedNote,
        })
        if (!parsed.success) {
          for (const issue of parsed.error.issues) {
            const field = issue.path[0]
            if (field === "type" || field === "qty" || field === "note") {
              nextErrors[field] ??= issue.message
            }
          }
          setFieldErrors(nextErrors)
          setError(null)
          return
        }
        if (nextErrors.qty || nextErrors.note) {
          setFieldErrors(nextErrors)
          setError(null)
          return
        }
        if (parsed.data.type === "out" && parsed.data.qty > current.stock) {
          setFieldErrors({})
          setError(`There is not enough stock for this request. Available: ${current.stock}.`)
          return
        }

        setPending(true)
        setFieldErrors({})
        setError(null)
        void fate.mutations.product
          .adjustStock({
            input: { id: current.id, ...parsed.data },
            invalidate: [list],
            view: ProductStockAdjustView,
          })
          .then(async ({ error: mutationError }) => {
            if (mutationError) {
              setError(readableErrorMessage(mutationError.message, "Could not adjust stock."))
              return
            }
            await onAdjusted()
          })
          .catch((caught: unknown) => {
            setError(readableCaughtError(caught, "Could not adjust stock."))
          })
          .finally(() => setPending(false))
      }}
    >
      <p className="text-xs text-muted-foreground">
        {current.name} · SKU <ExcerptId value={current.sku} /> · current stock {current.stock}
      </p>
      <div className="grid gap-2">
        <Label htmlFor={`adjust-type-${current.id}`}>
          Type <span className="text-destructive">*</span>
        </Label>
        <Select
          value={type}
          onValueChange={(value) => {
            const next = parseMovementType(value)
            if (next) {
              setType(next)
            }
          }}
        >
          <SelectTrigger
            id={`adjust-type-${current.id}`}
            aria-label="Movement type"
            aria-invalid={Boolean(fieldErrors.type)}
            className="w-full"
          >
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="in">In</SelectItem>
            <SelectItem value="out">Out</SelectItem>
          </SelectContent>
        </Select>
        {fieldErrors.type ? (
          <p className="text-sm text-destructive">{fieldErrors.type}</p>
        ) : (
          <p className="text-xs text-muted-foreground">In adds stock. Out removes stock.</p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`adjust-qty-${current.id}`}>
          Quantity <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`adjust-qty-${current.id}`}
          inputMode="numeric"
          value={qty}
          aria-invalid={Boolean(fieldErrors.qty)}
          aria-describedby={fieldErrors.qty ? `adjust-qty-error-${current.id}` : undefined}
          onChange={(event) => setQty(event.target.value)}
        />
        {fieldErrors.qty ? (
          <p id={`adjust-qty-error-${current.id}`} className="text-sm text-destructive">
            {fieldErrors.qty}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Whole number greater than 0.</p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`adjust-note-${current.id}`}>Note</Label>
        <Textarea
          id={`adjust-note-${current.id}`}
          value={note}
          aria-invalid={Boolean(fieldErrors.note)}
          aria-describedby={fieldErrors.note ? `adjust-note-error-${current.id}` : undefined}
          onChange={(event) => setNote(event.target.value)}
        />
        {fieldErrors.note ? (
          <p id={`adjust-note-error-${current.id}`} className="text-sm text-destructive">
            {fieldErrors.note}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Optional. Up to 500 characters.</p>
        )}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Adjust stock
        </Button>
      </DialogFooter>
    </form>
  )
}
