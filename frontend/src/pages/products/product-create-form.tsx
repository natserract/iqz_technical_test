import { useState } from "react"
import { useFateClient, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createProductRequestSchema } from "@/contracts"
import { ProductRowView } from "@/pages/products/product-row"

export function ProductCreateForm({
  products,
  onCreated,
}: {
  products: ReadonlyArray<ViewRef<"Product">>
  onCreated: () => Promise<void>
}) {
  const fate = useFateClient()
  const [sku, setSku] = useState("")
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="grid gap-3 border-b border-border px-4 py-3 md:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = createProductRequestSchema.safeParse({
          sku: sku.trim().toUpperCase(),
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
            setSku("")
            setName("")
            setPrice("")
            setDescription("")
            await onCreated()
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "Create failed")
          })
          .finally(() => setPending(false))
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="create-sku">SKU</Label>
        <Input
          id="create-sku"
          value={sku}
          onChange={(event) => setSku(event.target.value)}
          placeholder="SKU-NEW"
        />
      </div>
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
      {error ? <p className="text-sm text-destructive md:col-span-2">{error}</p> : null}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>
          Create product
        </Button>
      </div>
    </form>
  )
}
