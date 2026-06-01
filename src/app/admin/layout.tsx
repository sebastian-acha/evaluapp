import { requireCurrentTenant } from "@/lib/tenant";
import { AdminSidebar } from "@/components/admin-sidebar";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tenant = await requireCurrentTenant();

  return (
    <SidebarProvider>
      <AdminSidebar empresaNombre={tenant.nombre} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-4 bg-card shadow-sm px-6 relative z-10">
          <SidebarTrigger />
          <div className="ml-auto flex items-center gap-4">
            {/* Espacio para futuro menú de usuario o notificaciones (Windmill Style) */}
            <span className="text-sm font-medium text-foreground">{tenant.nombre}</span>
          </div>
        </header>
        <div className="p-6 flex-1 overflow-y-auto">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
