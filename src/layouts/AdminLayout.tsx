import { Outlet } from "react-router-dom";
import { SiteHeader } from "../components/ui/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "../components/ui/sidebar"
import { AppSidebar } from "../components/ui/app-sidebar";

export default function Page() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col md:gap-6">
              <div className="p-4">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
