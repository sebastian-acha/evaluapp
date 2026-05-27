import { requireCurrentTenant } from "@/lib/tenant";
import { ConfigForm } from "./config-form";

export default async function ConfiguracionPage() {
  const tenant = await requireCurrentTenant();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configuración de la Empresa</h1>
        <p className="text-muted-foreground">
          Administra la información de tu organización y la apariencia del portal de evaluación.
        </p>
      </div>

      <ConfigForm empresa={{
        nombre: tenant.nombre,
        subdominio: tenant.subdominio,
        colorPrimario: tenant.colorPrimario || "#2563eb",
      }} />
    </div>
  );
}
