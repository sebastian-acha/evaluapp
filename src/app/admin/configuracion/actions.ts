"use server";

import prisma from "@/lib/db";
import { requireCurrentTenant } from "@/lib/tenant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const configSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  subdominio: z.string().min(3, "El subdominio debe tener al menos 3 caracteres")
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones"),
  colorPrimario: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Debe ser un color hexadecimal válido"),
});

export async function updateEmpresaConfig(data: z.infer<typeof configSchema>) {
  const tenant = await requireCurrentTenant();
  
  const validation = configSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, errors: validation.error.flatten().fieldErrors };
  }

  try {
    // Check if new subdomain is already taken by another tenant
    if (data.subdominio !== tenant.subdominio) {
      const existing = await prisma.empresa.findUnique({
        where: { subdominio: data.subdominio }
      });
      
      if (existing) {
        return { success: false, message: "Este subdominio ya está en uso" };
      }
    }

    await prisma.empresa.update({
      where: { id: tenant.id },
      data: validation.data,
    });
    
    revalidatePath("/admin/configuracion");
    revalidatePath("/admin", "layout"); // Revalidate admin layout for sidebar name update
    
    return { success: true };
  } catch (error) {
    return { success: false, message: "Error al actualizar la configuración" };
  }
}
