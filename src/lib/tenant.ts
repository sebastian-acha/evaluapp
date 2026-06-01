import { headers } from "next/headers";
import prisma from "./db";

export async function getCurrentTenant() {
  const headersList = await headers();
  const subdomain = headersList.get("x-tenant-subdomain");

  if (!subdomain) {
    return null;
  }

  const empresa = await prisma.empresa.findUnique({
    where: { subdominio: subdomain },
  });

  return empresa;
}

export async function requireCurrentTenant() {
  const tenant = await getCurrentTenant();
  
  if (!tenant) {
    throw new Error("Tenant no encontrado");
  }
  
  return tenant;
}
