"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import { requireCurrentTenant } from "@/lib/tenant";
import { z } from "zod";
import { Prisma } from "@prisma/client";

const personaSchema = z.object({
  nombres: z.string().min(2, "Los nombres son requeridos"),
  apellidoPaterno: z.string().min(2, "Apellido paterno requerido"),
  apellidoMaterno: z.string().min(2, "Apellido materno requerido"),
  rut: z.string().min(8, "RUT inválido"), // Aquí agregaríamos validación de módulo 11
  cargo: z.string().min(2, "Cargo requerido"),
  departamento: z.string().min(2, "Departamento requerido"),
  email: z.string().email("Email inválido"),
});

export async function getPersonas(departamento?: string, search?: string) {
  const tenant = await requireCurrentTenant();
  
  const where: Prisma.PersonaWhereInput = { empresaId: tenant.id };
  
  if (departamento && departamento !== "Todos") {
    where.departamento = departamento;
  }
  
  if (search) {
    where.OR = [
      { nombres: { contains: search, mode: "insensitive" } },
      { apellidoPaterno: { contains: search, mode: "insensitive" } },
      { rut: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } }
    ];
  }

  const personas = await prisma.persona.findMany({
    where,
    orderBy: { apellidoPaterno: "asc" },
  });

  return personas;
}

export async function createPersona(data: z.infer<typeof personaSchema>) {
  const tenant = await requireCurrentTenant();
  
  const validation = personaSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  try {
    await prisma.persona.create({
      data: {
        ...validation.data,
        empresaId: tenant.id,
        activa: true,
      }
    });
    
    revalidatePath("/admin/personas");
    return { success: true };
  } catch (_error) {
    return { success: false, message: "Error al crear la persona" };
  }
}

export async function updatePersona(id: string, data: z.infer<typeof personaSchema>) {
  const tenant = await requireCurrentTenant();
  
  const validation = personaSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  try {
    await prisma.persona.update({
      where: { id, empresaId: tenant.id },
      data: validation.data,
    });
    
    revalidatePath("/admin/personas");
    return { success: true };
  } catch (_error) {
    return { success: false, message: "Error al actualizar la persona" };
  }
}

export async function togglePersonaActive(id: string, activa: boolean) {
  const tenant = await requireCurrentTenant();
  
  try {
    await prisma.persona.update({
      where: { id, empresaId: tenant.id },
      data: { activa },
    });
    
    revalidatePath("/admin/personas");
    return { success: true };
  } catch (_error) {
    return { success: false, message: "Error al cambiar estado" };
  }
}

export async function importPersonas(personasData: Record<string, unknown>[]) {
  const tenant = await requireCurrentTenant();
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const row of personasData) {
    try {
      const validation = personaSchema.safeParse(row);
      if (validation.success) {
        await prisma.persona.create({
          data: {
            ...validation.data,
            empresaId: tenant.id,
            activa: true,
          }
        });
        successCount++;
      } else {
        errorCount++;
      }
    } catch (_e) {
      errorCount++;
    }
  }
  
  revalidatePath("/admin/personas");
  return { success: true, successCount, errorCount };
}
