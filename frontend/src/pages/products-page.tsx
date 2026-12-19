import { PackageIcon } from "lucide-react"
import { useState } from "react"
import { useRefetch, useRequest } from "react-fate"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CountLine, PageHeader, SearchField } from "@/design-system"
import type { ProductListStatus } from "@/contracts"
import { ProductCreateForm } from "@/pages/products/product-create-form"
import { ProductTable, ProductTableView } from "@/pages/products/product-table"

const PAGE_SIZE = 20

export function ProductsPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<ProductListStatus>("all")
  const [lowStock, setLowStock] = useState(false)
  const [page, setPage] = useState(1)
  const [actionError, setActionError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const request = {
    products: {
      args: {
        search: search.trim() || undefined,
        status,
        low_stock: lowStock || undefined,
        page,
        limit: PAGE_SIZE,
      },
      list: ProductTableView,
    },
  }
  const { products } = useRequest(request)
  const refetch = useRefetch(request)

  async function refreshList() {
    setActionError(null)
    await refetch()
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        icon={PackageIcon}
        title="Products"
        trailing={
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            Create product
          </Button>
        }
      />
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create product</DialogTitle>
            <DialogDescription>
              Name, price, and description. SKU is generated after create.
            </DialogDescription>
          </DialogHeader>
          {createOpen ? (
            <ProductCreateForm
              products={products}
              onCancel={() => setCreateOpen(false)}
              onCreated={async () => {
                await refreshList()
                setCreateOpen(false)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <CountLine label="Current products" count={products.length} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchField
            label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
          />
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as ProductListStatus)
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by status" className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            size="sm"
            variant={lowStock ? "default" : "outline"}
            onClick={() => {
              setLowStock((current) => !current)
              setPage(1)
            }}
          >
            Low stock
          </Button>
        </div>
      </div>
      {actionError ? (
        <p className="px-4 pb-2 text-sm text-destructive">{actionError}</p>
      ) : null}
      <ProductTable
        products={products}
        empty={search || status !== "all" || lowStock ? "No products match this search." : "No products yet."}
        onChanged={refreshList}
        onError={setActionError}
      />
      <div className="flex items-center justify-end gap-2 px-4 py-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </Button>
        <span className="text-xs text-muted-foreground">Page {page}</span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={products.length < PAGE_SIZE}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
