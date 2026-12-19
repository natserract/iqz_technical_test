import { ActivityIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { ActivityEventView } from "@/fate/views"
import { excerptIdsInText, formatDateTime } from "@/lib/format"

export function ActivityPage() {
  const [query, setQuery] = useState("")
  const { activity } = useRequest({
    activity: {
      args: { query },
      list: ActivityEventView,
    },
  })
  const rows = useViews(ActivityEventView, activity)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={ActivityIcon} title="Activity" />
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <CountLine label="Current events" count={rows.length} />
        <SearchField
          label="Search activity"
          placeholder="Search activity..."
          value={query}
          onChange={setQuery}
        />
      </div>
      <DataTable
        rows={[...rows]}
        empty={query ? "No activity matches this search." : "No activity yet."}
        columns={[
          {
            key: "kind",
            header: "Kind",
            cell: (row) => <StatusBadge>{row.kind}</StatusBadge>,
          },
          {
            key: "message",
            header: "Event",
            cell: (row) => (
              <span className="block max-w-xl truncate" title={row.message}>
                {excerptIdsInText(row.message)}
              </span>
            ),
          },
          {
            key: "createdAt",
            header: "When",
            cell: (row) => (
              <span className="font-mono text-xs text-muted-foreground">
                {formatDateTime(row.createdAt)}
              </span>
            ),
          },
        ]}
      />
    </div>
  )
}
