"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Persona } from "@prisma/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPersona, updatePersona } from "./actions";
import { toast } from "sonner";

const personaSchema = z.object({
  nombres: z.string().min(2, "Requerido"),
  apellidoPaterno: z.string().min(2, "Requerido"),
  apellidoMaterno: z.string().min(2, "Requerido"),
  rut: z.string().min(8, "Requerido"),
  cargo: z.string().min(2, "Requerido"),
  departamento: z.string().min(2, "Requerido"),
  email: z.string().email("Inválido"),
});

interface PersonaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  persona: Persona | null;
}

export function PersonaDialog({ open, onOpenChange, persona }: PersonaDialogProps) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<z.infer<typeof personaSchema>>({
    resolver: zodResolver(personaSchema),
    defaultValues: persona || {
      nombres: "", apellidoPaterno: "", apellidoMaterno: "",
      rut: "", cargo: "", departamento: "", email: ""
    }
  });

  // Update form when persona changes (editing)
  useState(() => {
    if (persona) {
      reset(persona);
    } else {
      reset({
        nombres: "", apellidoPaterno: "", apellidoMaterno: "",
        rut: "", cargo: "", departamento: "", email: ""
      });
    }
  });

  const onSubmit = async (data: z.infer<typeof personaSchema>) => {
    setLoading(true);
    let res;
    if (persona) {
      res = await updatePersona(persona.id, data);
    } else {
      res = await createPersona(data);
    }
    
    setLoading(false);
    
    if (res.success) {
      toast.success(persona ? "Persona actualizada" : "Persona creada");
      onOpenChange(false);
      reset();
    } else {
      toast.error(res.message || "Error al guardar");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      onOpenChange(val);
      if (!val) reset(); // Reset on close
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{persona ? "Editar Persona" : "Nueva Persona"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label>Nombres</Label>
              <Input {...register("nombres")} />
              {errors.nombres && <p className="text-sm text-red-500">{errors.nombres.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Apellido Paterno</Label>
              <Input {...register("apellidoPaterno")} />
              {errors.apellidoPaterno && <p className="text-sm text-red-500">{errors.apellidoPaterno.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Apellido Materno</Label>
              <Input {...register("apellidoMaterno")} />
              {errors.apellidoMaterno && <p className="text-sm text-red-500">{errors.apellidoMaterno.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>RUT</Label>
              <Input {...register("rut")} placeholder="12345678-9" />
              {errors.rut && <p className="text-sm text-red-500">{errors.rut.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input {...register("email")} type="email" />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Cargo</Label>
              <Input {...register("cargo")} />
              {errors.cargo && <p className="text-sm text-red-500">{errors.cargo.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Departamento</Label>
              <Input {...register("departamento")} />
              {errors.departamento && <p className="text-sm text-red-500">{errors.departamento.message}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
