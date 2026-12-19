import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/layouts/app-sidebar"
import { AppTopBar } from "@/layouts/app-topbar"

export function AppShell() {
  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background">
      <SidebarProvider className="flex min-h-0 flex-1 flex-col">
        <AppTopBar />
        <div className="flex min-h-0 flex-1">
          <AppSidebar />
          <SidebarInset className="min-h-0 overflow-auto">
            <Outlet />
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
