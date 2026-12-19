import { useState } from "react"
import { useFateClient, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createProductRequestSchema } from "@/contracts"
import { readableCaughtError, readableErrorMessage } from "@/lib/errors"
import { ProductRowView } from "@/pages/products/product-row"
import {
  fieldErrorsFromIssues,
  formatPriceInput,
  parsePriceInput,
  type ProductFieldErrors,
} from "@/pages/products/product-form"

export function ProductCreateForm({
  products,
  onCreated,
  onCancel,
}: {
  products: ReadonlyArray<ViewRef<"Product">>
  onCreated: () => Promise<void>
  onCancel: () => void
}) {
  const fate = useFateClient()
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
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

        const parsed = createProductRequestSchema.safeParse({
          name,
          price: "price" in parsedPrice ? parsedPrice.price : Number.NaN,
          description: description.trim() === "" ? null : description,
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
          .create({
            input: parsed.data,
            insert: { into: products, position: "before" },
            invalidate: [products],
            view: ProductRowView,
          })
          .then(async ({ error: mutationError }) => {
            if (mutationError) {
              setError(readableErrorMessage(mutationError.message, "Could not create this product."))
              return
            }
            await onCreated()
          })
          .catch((caught: unknown) => {
            setError(readableCaughtError(caught, "Could not create this product."))
          })
          .finally(() => setPending(false))
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="create-name">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="create-name"
          value={name}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "create-name-error" : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        {fieldErrors.name ? (
          <p id="create-name-error" className="text-sm text-destructive">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="create-price">
          Price <span className="text-destructive">*</span>
        </Label>
        <Input
          id="create-price"
          inputMode="numeric"
          value={price}
          aria-invalid={Boolean(fieldErrors.price)}
          aria-describedby={fieldErrors.price ? "create-price-error" : undefined}
          onChange={(event) => setPrice(formatPriceInput(event.target.value))}
        />
        {fieldErrors.price ? (
          <p id="create-price-error" className="text-sm text-destructive">
            {fieldErrors.price}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Whole Rupiah, greater than 0.</p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="create-description">Description</Label>
        <Textarea
          id="create-description"
          value={description}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "create-description-error" : undefined}
          onChange={(event) => setDescription(event.target.value)}
        />
        {fieldErrors.description ? (
          <p id="create-description-error" className="text-sm text-destructive">
            {fieldErrors.description}
          </p>
        ) : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Create product
        </Button>
      </DialogFooter>
    </form>
  )
}
