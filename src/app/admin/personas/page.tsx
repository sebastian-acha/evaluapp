import { getPersonas } from "./actions";
import { PersonaClient } from "./persona-client";
import { requireCurrentTenant } from "@/lib/tenant";
import prisma from "@/lib/db";

export default async function PersonasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; depto?: string }>;
}) {
  const tenant = await requireCurrentTenant();
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams.q || "";
  const depto = resolvedSearchParams.depto || "Todos";

  const personas = await getPersonas(depto, search);
  
  // Get unique departments for the filter
  const allPersonas = await prisma.persona.findMany({
    where: { empresaId: tenant.id },
    select: { departamento: true },
    distinct: ["departamento"],
  });
  
  const departamentos = ["Todos", ...allPersonas.map(p => p.departamento).filter(Boolean)];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Personas</h1>
        <p className="text-muted-foreground">
          Gestiona los empleados y colaboradores de la empresa.
        </p>
      </div>
      <PersonaClient 
        initialData={personas} 
        departamentos={departamentos}
        searchQuery={search}
        selectedDepto={depto}
      />
    </div>
  );
}
