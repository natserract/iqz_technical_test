import { SettingsIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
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
import { PageHeader } from "@/design-system"

export function SettingsPage({ section }: { section: "general" | "workspace" }) {
  const [saved, setSaved] = useState(false)
  const title = section === "workspace" ? "Workspace" : "Settings"

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={SettingsIcon} title={title} />
      <form
        key={section}
        className="flex max-w-xl flex-col gap-4 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSaved(true)
        }}
      >
        {section === "general" ? (
          <>
            <div className="grid gap-2">
              <Label htmlFor="store-name">Store name</Label>
              <Input id="store-name" name="storeName" defaultValue="IQZ Inventory" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger id="currency" className="w-full">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="idr">IDR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-2">
              <Label htmlFor="workspace-name">Workspace</Label>
              <Input id="workspace-name" name="workspaceName" defaultValue="Main warehouse" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue="Stock adjustments and sales orders share this workspace."
              />
            </div>
          </>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit">Save changes</Button>
          {saved ? <p className="text-sm text-success">Saved locally.</p> : null}
        </div>
      </form>
    </div>
  )
}
