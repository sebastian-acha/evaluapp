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
              {items.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className="relative hover:text-primary data-[active=true]:bg-transparent data-[active=true]:text-primary data-[active=true]:font-semibold transition-colors duration-150"
                    >
                      <Link href={item.url}>
                        {isActive && (
                          <span 
                            className="absolute inset-y-0 left-0 w-1 bg-primary rounded-tr-lg rounded-br-lg" 
                            aria-hidden="true"
                          ></span>
                        )}
                        <item.icon className="w-5 h-5" />
                        <span className="ml-2">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}