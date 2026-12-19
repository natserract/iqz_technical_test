import { PackageIcon } from "lucide-react"
import { useState } from "react"
import { useFateClient, useRefetch, useRequest, type ViewRef } from "react-fate"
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
import { refreshDashboard } from "@/lib/dashboard"
import { ProductCreateForm } from "@/pages/products/product-create-form"
import { ProductDeleteConfirm } from "@/pages/products/product-delete-confirm"
import { ProductDetailDialog } from "@/pages/products/product-detail-dialog"
import { ProductEditForm } from "@/pages/products/product-edit-form"
import { ProductHistoryDialog } from "@/pages/products/product-history-dialog"
import { ProductStockAdjustForm } from "@/pages/products/product-stock-adjust-form"
import { ProductTable, ProductTableView } from "@/pages/products/product-table"

const PAGE_SIZE = 20

export function ProductsPage() {
  const fate = useFateClient()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<ProductListStatus>("all")
  const [lowStock, setLowStock] = useState(false)
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailProduct, setDetailProduct] = useState<ViewRef<"Product"> | null>(null)
  const [editingProduct, setEditingProduct] = useState<ViewRef<"Product"> | null>(null)
  const [adjustingProduct, setAdjustingProduct] = useState<ViewRef<"Product"> | null>(null)
  const [historyProduct, setHistoryProduct] = useState<ViewRef<"Product"> | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<ViewRef<"Product"> | null>(null)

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
    await refetch()
    await refreshDashboard(fate)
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
      <Dialog
        open={detailProduct != null}
        onOpenChange={(open) => {
          if (!open) setDetailProduct(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Product detail</DialogTitle>
            <DialogDescription>
              Catalog details for this product. Stock and history stay on their own actions.
            </DialogDescription>
          </DialogHeader>
          {detailProduct ? (
            <ProductDetailDialog
              product={detailProduct}
              onManageStock={() => {
                setAdjustingProduct(detailProduct)
                setDetailProduct(null)
              }}
              onCheckHistories={() => {
                setHistoryProduct(detailProduct)
                setDetailProduct(null)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={editingProduct != null}
        onOpenChange={(open) => {
          if (!open) setEditingProduct(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit product</DialogTitle>
            <DialogDescription>
              Update name, price, description, and active status. SKU and stock stay read-only.
            </DialogDescription>
          </DialogHeader>
          {editingProduct ? (
            <ProductEditForm
              product={editingProduct}
              list={products}
              onCancel={() => setEditingProduct(null)}
              onSaved={async () => {
                await refreshList()
                setEditingProduct(null)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={adjustingProduct != null}
        onOpenChange={(open) => {
          if (!open) setAdjustingProduct(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Stock</DialogTitle>
            <DialogDescription>
              Record a stock in or stock out for this product. Current stock updates after save.
            </DialogDescription>
          </DialogHeader>
          {adjustingProduct ? (
            <ProductStockAdjustForm
              product={adjustingProduct}
              list={products}
              onCancel={() => setAdjustingProduct(null)}
              onAdjusted={async () => {
                await refreshList()
                setAdjustingProduct(null)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={historyProduct != null}
        onOpenChange={(open) => {
          if (!open) setHistoryProduct(null)
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Check Histories</DialogTitle>
            <DialogDescription>
              Stock movements for this product, newest first.
            </DialogDescription>
          </DialogHeader>
          {historyProduct ? <ProductHistoryDialog product={historyProduct} /> : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={deletingProduct != null}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete product</DialogTitle>
            <DialogDescription>
              Confirm before removing this product from the catalog.
            </DialogDescription>
          </DialogHeader>
          {deletingProduct ? (
            <ProductDeleteConfirm
              product={deletingProduct}
              list={products}
              onCancel={() => setDeletingProduct(null)}
              onDeleted={async () => {
                await refreshList()
                setDeletingProduct(null)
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
      <ProductTable
        products={products}
        empty={search || status !== "all" || lowStock ? "No products match this search." : "No products yet."}
        onOpenDetail={setDetailProduct}
        onEdit={setEditingProduct}
        onAdjust={setAdjustingProduct}
        onHistory={setHistoryProduct}
        onDelete={setDeletingProduct}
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
