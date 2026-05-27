"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateEmpresaConfig } from "./actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const configSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  subdominio: z.string().min(3, "El subdominio debe tener al menos 3 caracteres")
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones"),
  colorPrimario: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Debe ser un color hexadecimal válido"),
});

interface ConfigFormProps {
  empresa: {
    nombre: string;
    subdominio: string;
    colorPrimario: string;
  };
}

export function ConfigForm({ empresa }: ConfigFormProps) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<z.infer<typeof configSchema>>({
    resolver: zodResolver(configSchema),
    defaultValues: empresa
  });

  const currentColor = watch("colorPrimario");

  const onSubmit = async (data: z.infer<typeof configSchema>) => {
    setLoading(true);
    const res = await updateEmpresaConfig(data);
    setLoading(false);
    
    if (res.success) {
      toast.success("Configuración actualizada correctamente");
      // Optional: If subdomain changed, we might want to redirect to the new subdomain,
      // but for simplicity in this demo, we'll assume they don't change it often or handle it manually.
      if (data.subdominio !== empresa.subdominio) {
        toast.info("El subdominio ha cambiado. Es posible que necesites recargar la página en la nueva URL.");
      }
    } else {
      toast.error(res.message || "Error al actualizar");
      if (res.errors) {
        console.error(res.errors);
      }
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardHeader>
          <CardTitle>Detalles Generales</CardTitle>
          <CardDescription>
            Actualiza el nombre de tu empresa y la forma en que tus empleados acceden al portal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de la Empresa</Label>
            <Input id="nombre" {...register("nombre")} />
            {errors.nombre && <p className="text-sm text-red-500">{errors.nombre.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subdominio">Subdominio de acceso</Label>
            <div className="flex items-center">
              <Input id="subdominio" {...register("subdominio")} className="rounded-r-none focus-visible:z-10" />
              <div className="bg-muted border border-l-0 px-3 py-2 text-sm text-muted-foreground rounded-r-md h-10 flex items-center">
                .eduhive.cl
              </div>
            </div>
            {errors.subdominio && <p className="text-sm text-red-500">{errors.subdominio.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="colorPrimario">Color Primario de la Marca</Label>
            <div className="flex gap-4 items-center">
              <div 
                className="w-10 h-10 rounded-md border shadow-sm"
                style={{ backgroundColor: currentColor || "#2563eb" }}
              />
              <Input 
                id="colorPrimario" 
                type="color" 
                className="w-16 p-1 h-10"
                {...register("colorPrimario")} 
              />
              <Input 
                type="text" 
                className="w-32 uppercase uppercase h-10"
                {...register("colorPrimario")} 
              />
            </div>
            {errors.colorPrimario && <p className="text-sm text-red-500">{errors.colorPrimario.message}</p>}
            <p className="text-xs text-muted-foreground">Este color se usará en botones y encabezados del formulario público.</p>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
