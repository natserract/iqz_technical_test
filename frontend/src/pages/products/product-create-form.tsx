import { useState } from "react"
import { useFateClient, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createProductRequestSchema } from "@/contracts"
import { ProductRowView } from "@/pages/products/product-row"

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
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = createProductRequestSchema.safeParse({
          name,
          price: Number(price),
          description: description.trim() === "" ? null : description,
        })
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? "VALIDATION_ERROR")
          return
        }

        setPending(true)
        setError(null)
        void fate.mutations.product
          .create({
            input: parsed.data,
            insert: { into: products, position: "after" },
            invalidate: [products],
            view: ProductRowView,
          })
          .then(async ({ error: mutationError }) => {
            if (mutationError) {
              setError(mutationError.message)
              return
            }
            await onCreated()
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "Create failed")
          })
          .finally(() => setPending(false))
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="create-name">Name</Label>
        <Input
          id="create-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="create-price">Price</Label>
        <Input
          id="create-price"
          inputMode="numeric"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="create-description">Description</Label>
        <Textarea
          id="create-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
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
