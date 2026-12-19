import type { ReactNode } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type DataTableColumn<T> = {
  key: string
  header: string
  className?: string
  cell: (row: T) => ReactNode
}

export function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  empty,
}: {
  columns: Array<DataTableColumn<T>>
  rows: ReadonlyArray<T | null | undefined>
  empty: string
}) {
  const visibleRows = rows.filter((row): row is T => row != null)
  if (visibleRows.length === 0) {
    return (
      <div className="flex min-h-48 items-center justify-center border-t border-border px-4 text-sm text-muted-foreground">
        {empty}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border hover:bg-transparent">
          {columns.map((column) => (
            <TableHead
              key={column.key}
              className="h-9 px-4 text-xs font-medium text-muted-foreground"
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {visibleRows.map((row) => (
          <TableRow key={row.id} className="border-border">
            {columns.map((column) => (
              <TableCell key={column.key} className={column.className ?? "px-4 py-2.5 text-sm"}>
                {column.cell(row)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
