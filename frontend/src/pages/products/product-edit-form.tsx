import { useState } from "react"
import { useFateClient, useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateProductRequestSchema } from "@/contracts"
import { readableCaughtError, readableErrorMessage } from "@/lib/errors"
import { ExcerptId } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import {
  fieldErrorsFromIssues,
  formatPriceInput,
  parsePriceInput,
  type ProductFieldErrors,
} from "@/pages/products/product-form"

export const ProductEditView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  price: true,
  description: true,
  is_active: true,
  stock: true,
})

export function ProductEditForm({
  product,
  list,
  onCancel,
  onSaved,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onCancel: () => void
  onSaved: () => Promise<void>
}) {
  const fate = useFateClient()
  const current = useView(ProductEditView, product)
  const [name, setName] = useState(current.name)
  const [price, setPrice] = useState(formatPriceInput(String(current.price)))
  const [description, setDescription] = useState(current.description ?? "")
  const [isActive, setIsActive] = useState(current.is_active)
  const [fieldErrors, setFieldErrors] = useState<ProductFieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="grid gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const nextErrors: ProductFieldErrors = {}
        if (name.trim() === "") {
          nextErrors.name = "Name is required"
        }
        const parsedPrice = parsePriceInput(price)
        if ("error" in parsedPrice) {
          nextErrors.price = parsedPrice.error
        }

        const parsed = updateProductRequestSchema.safeParse({
          name,
          price: "price" in parsedPrice ? parsedPrice.price : Number.NaN,
          description: description.trim() === "" ? null : description,
          is_active: isActive,
        })
        if (!parsed.success) {
          const schemaErrors = fieldErrorsFromIssues(parsed.error.issues)
          setFieldErrors({ ...schemaErrors, ...nextErrors })
          setError(null)
          return
        }
        if (nextErrors.name || nextErrors.price || nextErrors.description) {
          setFieldErrors(nextErrors)
          setError(null)
          return
        }

        setPending(true)
        setFieldErrors({})
        setError(null)
        void fate.mutations.product
          .update({
            input: { id: current.id, ...parsed.data },
            invalidate: [list],
            view: ProductEditView,
          })
          .then(async ({ error: mutationError }) => {
            if (mutationError) {
              setError(readableErrorMessage(mutationError.message, "Could not save this product."))
              return
            }
            await onSaved()
          })
          .catch((caught: unknown) => {
            setError(readableCaughtError(caught, "Could not save this product."))
          })
          .finally(() => setPending(false))
      }}
    >
      <p className="text-xs text-muted-foreground">
        SKU <ExcerptId value={current.sku} /> and stock {current.stock} stay read-only.
      </p>
      <div className="grid gap-2">
        <Label htmlFor={`edit-name-${current.id}`}>
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`edit-name-${current.id}`}
          value={name}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? `edit-name-error-${current.id}` : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        {fieldErrors.name ? (
          <p id={`edit-name-error-${current.id}`} className="text-sm text-destructive">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`edit-price-${current.id}`}>
          Price <span className="text-destructive">*</span>
        </Label>
        <Input
          id={`edit-price-${current.id}`}
          inputMode="numeric"
          value={price}
          aria-invalid={Boolean(fieldErrors.price)}
          aria-describedby={fieldErrors.price ? `edit-price-error-${current.id}` : undefined}
          onChange={(event) => setPrice(formatPriceInput(event.target.value))}
        />
        {fieldErrors.price ? (
          <p id={`edit-price-error-${current.id}`} className="text-sm text-destructive">
            {fieldErrors.price}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Whole Rupiah, greater than 0.</p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`edit-description-${current.id}`}>Description</Label>
        <Textarea
          id={`edit-description-${current.id}`}
          value={description}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={
            fieldErrors.description ? `edit-description-error-${current.id}` : undefined
          }
          onChange={(event) => setDescription(event.target.value)}
        />
        {fieldErrors.description ? (
          <p id={`edit-description-error-${current.id}`} className="text-sm text-destructive">
            {fieldErrors.description}
          </p>
        ) : null}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
        Active
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Save changes
        </Button>
      </DialogFooter>
    </form>
  )
}
