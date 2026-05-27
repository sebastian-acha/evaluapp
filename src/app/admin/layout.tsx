import { requireCurrentTenant } from "@/lib/tenant";
import { AdminSidebar } from "@/components/admin-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tenant = await requireCurrentTenant();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AdminSidebar empresaNombre={tenant.nombre} />
        <main className="flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{tenant.nombre}</span>
            </div>
          </header>
          <div className="p-6">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
