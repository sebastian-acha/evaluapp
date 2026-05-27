"use client";

import { Home, Users, FileText, Settings, BarChart2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "Dashboard", url: "/admin", icon: Home },
  { title: "Personas", url: "/admin/personas", icon: Users },
  { title: "Evaluaciones", url: "/admin/evaluaciones", icon: FileText },
  { title: "Reportes", url: "/admin/reportes", icon: BarChart2 },
  { title: "Configuración", url: "/admin/configuracion", icon: Settings },
];

export function AdminSidebar({ empresaNombre }: { empresaNombre: string }) {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 font-bold text-xl text-primary">
        {empresaNombre}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menú Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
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
  );
}
