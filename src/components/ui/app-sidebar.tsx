import { Bot, Box, Calendar, Home, Inbox, PieChart, Search, Settings, Sprout, SproutIcon } from "lucide-react"
import { Link } from "react-router-dom"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

// Menu items.
const items = [
  // {
  //   title: "Dashboard",
  //   url: "/dashboard",
  //   icon: PieChart,
  // },
  {
    title: "Orders",
    url: "/order/manage",
    icon: Inbox,
  },
  // {
  //   title: "Video",
  //   url: "/video/manage",
  //   icon: Calendar,
  // },
  {
    title: 'Dhara',
    url: "/dhara",
    icon: Bot,
  },
  {
    title: 'Product',
    url: '/product',
    icon: SproutIcon, // Bot icon resembles a compost bin, suitable for vermi compost
  },
  {
    title: 'Stock Batch',
    url: '/stock-batch',
    icon: Box, // Changed to Box icon for Stock Batch
  }
]

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <h2 className="text-2xl font-bold mt-4">M.S Organics</h2>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="mt-4">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}