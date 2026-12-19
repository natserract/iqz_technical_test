import { PlusIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createOrderRequestSchema, skuSchema, type Order } from "@/contracts"
import { isApiRequestError, readableCaughtError } from "@/lib/errors"
import { excerptId } from "@/lib/format"
import { createOrder } from "@/lib/orders-api"
import {
  emptyOrderFormErrors,
  fieldErrorsFromOrderDetails,
  firstShortStock,
  newOrderLine,
  parseOrderQty,
  shortStockFromError,
  type OrderFormErrors,
  type OrderLineDraft,
  type ShortStockBySku,
} from "@/pages/orders/order-form"
import { OrderSkuPicker, type OrderSkuOption } from "@/pages/orders/order-sku-picker"

export function OrderCreateForm({
  onCreated,
  onCancel,
}: {
  onCreated: (order: Order) => Promise<void>
  onCancel: () => void
}) {
  const [customer, setCustomer] = useState("")
  const [lines, setLines] = useState<OrderLineDraft[]>([newOrderLine()])
  const [selected, setSelected] = useState<Record<string, OrderSkuOption | null>>({})
  const [fieldErrors, setFieldErrors] = useState<OrderFormErrors>(emptyOrderFormErrors(1))
  const [shortStock, setShortStock] = useState<ShortStockBySku>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function updateLine(key: string, patch: Partial<OrderLineDraft>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)))
  }

  return (
    <form
      className="grid gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const nextErrors = emptyOrderFormErrors(lines.length)
        if (customer.trim() === "") {
          nextErrors.customer = "Customer is required."
        }
        if (lines.length === 0) {
          nextErrors.items = "Add at least one item."
        }

        const items: Array<{ sku: string; qty: number }> = []
        const seen = new Set<string>()
        for (const [index, line] of lines.entries()) {
          const sku = line.sku.trim().toUpperCase()
          if (sku === "") {
            nextErrors.lines[index] = { ...nextErrors.lines[index], sku: "SKU is required." }
          } else if (!skuSchema.safeParse(sku).success) {
            nextErrors.lines[index] = { ...nextErrors.lines[index], sku: "SKU format is invalid." }
          } else if (seen.has(sku)) {
            nextErrors.lines[index] = {
              ...nextErrors.lines[index],
              sku: "The same SKU cannot appear twice in one order.",
            }
          } else {
            seen.add(sku)
          }

          const parsedQty = parseOrderQty(line.qty)
          if ("error" in parsedQty) {
            nextErrors.lines[index] = { ...nextErrors.lines[index], qty: parsedQty.error }
          } else if (sku !== "" && skuSchema.safeParse(sku).success) {
            items.push({ sku, qty: parsedQty.qty })
          }
        }

        const parsed = createOrderRequestSchema.safeParse({
          customer: customer.trim(),
          items,
        })
        if (
          nextErrors.customer ||
          nextErrors.items ||
          nextErrors.lines.some((line) => line.sku || line.qty) ||
          !parsed.success
        ) {
          setFieldErrors(nextErrors)
          setShortStock({})
          setError(null)
          return
        }

        setPending(true)
        setFieldErrors(emptyOrderFormErrors(lines.length))
        setShortStock({})
        setError(null)
        void createOrder(parsed.data)
          .then(async (order) => {
            await onCreated(order)
          })
          .catch((caught: unknown) => {
            if (!isApiRequestError(caught)) {
              setError(readableCaughtError(caught, "Could not create this order."))
              return
            }
            if (caught.body.code === "INSUFFICIENT_STOCK") {
              const short = shortStockFromError(caught.body)
              setShortStock(short)
              const first = firstShortStock(caught.body)
              setError(
                first
                  ? `Not enough stock for ${excerptId(first.sku)}. Available: ${first.available}.`
                  : caught.message,
              )
              return
            }
            if (caught.body.code === "VALIDATION_ERROR") {
              setFieldErrors(fieldErrorsFromOrderDetails(caught.body.details, lines.length))
              setError(null)
              return
            }
            setError(readableCaughtError(caught, "Could not create this order."))
          })
          .finally(() => setPending(false))
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="create-order-customer">
          Customer <span className="text-destructive">*</span>
        </Label>
        <Input
          id="create-order-customer"
          value={customer}
          aria-invalid={Boolean(fieldErrors.customer)}
          aria-describedby={fieldErrors.customer ? "create-order-customer-error" : undefined}
          onChange={(event) => setCustomer(event.target.value)}
        />
        {fieldErrors.customer ? (
          <p id="create-order-customer-error" className="text-sm text-destructive">
            {fieldErrors.customer}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label>
            Items <span className="text-destructive">*</span>
          </Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              const line = newOrderLine()
              setLines((current) => [...current, line])
              setFieldErrors((current) => ({ ...current, lines: [...current.lines, {}] }))
            }}
          >
            <PlusIcon />
            Add item
          </Button>
        </div>
        {fieldErrors.items ? <p className="text-sm text-destructive">{fieldErrors.items}</p> : null}
        <div className="grid gap-3">
          {lines.map((line, index) => {
            const lineError = fieldErrors.lines[index]
            const available = shortStock[line.sku]
            const short = available != null
            return (
              <div
                key={line.key}
                className={
                  short
                    ? "grid gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-2"
                    : "grid gap-2 rounded-lg border border-border p-2"
                }
              >
                <div className="grid gap-2 sm:grid-cols-[1fr_7rem_auto] sm:items-start">
                  <div className="grid gap-1">
                    <Label htmlFor={`create-order-sku-${line.key}`}>SKU</Label>
                    <OrderSkuPicker
                      id={`create-order-sku-${line.key}`}
                      selected={selected[line.key] ?? null}
                      invalid={Boolean(lineError?.sku) || short}
                      describedBy={
                        lineError?.sku
                          ? `create-order-sku-${line.key}-error`
                          : short
                            ? `create-order-sku-${line.key}-stock`
                            : undefined
                      }
                      onTypedSku={(sku) => updateLine(line.key, { sku })}
                      onSelect={(product) => {
                        setSelected((current) => ({ ...current, [line.key]: product }))
                        if (product) {
                          updateLine(line.key, { sku: product.sku })
                        }
                      }}
                    />
                    {lineError?.sku ? (
                      <p id={`create-order-sku-${line.key}-error`} className="text-sm text-destructive">
                        {lineError.sku}
                      </p>
                    ) : null}
                    {short ? (
                      <p
                        id={`create-order-sku-${line.key}-stock`}
                        className="text-sm text-destructive"
                      >
                        {excerptId(line.sku)}: only {available} available.
                      </p>
                    ) : null}
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor={`create-order-qty-${line.key}`}>Qty</Label>
                    <Input
                      id={`create-order-qty-${line.key}`}
                      inputMode="numeric"
                      value={line.qty}
                      aria-invalid={Boolean(lineError?.qty) || short}
                      aria-describedby={
                        lineError?.qty ? `create-order-qty-${line.key}-error` : undefined
                      }
                      onChange={(event) => updateLine(line.key, { qty: event.target.value })}
                    />
                    {lineError?.qty ? (
                      <p id={`create-order-qty-${line.key}-error`} className="text-sm text-destructive">
                        {lineError.qty}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex sm:pt-6">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Remove item"
                      disabled={lines.length === 1}
                      onClick={() => {
                        setLines((current) => current.filter((item) => item.key !== line.key))
                        setFieldErrors((current) => ({
                          ...current,
                          lines: current.lines.filter((_, lineIndex) => lineIndex !== index),
                        }))
                        setSelected((current) => {
                          const next = { ...current }
                          delete next[line.key]
                          return next
                        })
                      }}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Create order
        </Button>
      </DialogFooter>
    </form>
  )
}
