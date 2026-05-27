"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EvaluacionData } from "./wizard";
import { createEvaluacion } from "../actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

interface Step4Props {
  data: EvaluacionData;
}

export function Step4Revision({ data }: Step4Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const numPreguntas = data.secciones.reduce((acc, sec) => acc + sec.preguntas.length, 0);

  const handleSave = async () => {
    setLoading(true);
    const res = await createEvaluacion(data);
    
    if (res.success) {
      toast.success("Evaluación creada exitosamente");
      router.push("/admin/evaluaciones");
    } else {
      toast.error(res.message || "Error al crear la evaluación");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Revisión Final</CardTitle>
          <CardDescription>
            Revisa los detalles antes de guardar. La evaluación se creará en estado &quot;Borrador&quot; y no se enviarán invitaciones aún.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          {/* General */}
          <div>
            <h3 className="text-lg font-medium border-b pb-2 mb-4">Datos Generales</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Nombre:</span>
                <p className="font-medium">{data.nombre}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Período:</span>
                <p className="font-medium">
                  {data.fechaInicio ? format(data.fechaInicio, "dd MMM yyyy", { locale: es }) : '-'} al {" "}
                  {data.fechaFin ? format(data.fechaFin, "dd MMM yyyy", { locale: es }) : '-'}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">Descripción:</span>
                <p className="font-medium">{data.descripcion || "Sin descripción"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Plantilla:</span>
                <p className="font-medium">{data.esPlantilla ? "Sí" : "No"}</p>
              </div>
            </div>
          </div>

          {/* Estructura */}
          <div>
            <h3 className="text-lg font-medium border-b pb-2 mb-4">Estructura</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Secciones:</span>
                <p className="font-medium text-xl">{data.secciones.length}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Preguntas totales:</span>
                <p className="font-medium text-xl">{numPreguntas}</p>
              </div>
            </div>
          </div>

          {/* Asignaciones */}
          <div>
            <h3 className="text-lg font-medium border-b pb-2 mb-4">Asignaciones</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Total Asignaciones:</span>
                <p className="font-medium text-xl">{data.asignaciones.length}</p>
              </div>
            </div>
            {data.asignaciones.length === 0 && (
              <p className="text-red-500 text-sm mt-2">
                ⚠️ Atención: No has asignado evaluadores. Podrás hacerlo después, pero la evaluación no podrá abrirse sin asignaciones.
              </p>
            )}
            {data.secciones.length === 0 && (
              <p className="text-red-500 text-sm mt-2">
                ⚠️ Atención: No hay secciones ni preguntas.
              </p>
            )}
          </div>

          <div className="pt-6 flex justify-end">
            <Button 
              size="lg" 
              onClick={handleSave} 
              disabled={loading || data.nombre.length < 2 || data.secciones.length === 0}
            >
              {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {!loading && <CheckCircle2 className="mr-2 h-5 w-5" />}
              Guardar Borrador
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
