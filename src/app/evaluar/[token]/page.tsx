import { notFound } from "next/navigation";
import { getAsignacionByToken } from "./actions";
import { EvaluationForm } from "./evaluation-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function EvaluarPage({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = await params;
  const asignacion = await getAsignacionByToken(resolvedParams.token);

  if (!asignacion) {
    notFound();
  }

  if (asignacion.evaluacion.estado !== "ACTIVA") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Evaluación No Disponible</CardTitle>
            <CardDescription>
              Esta evaluación no está activa en este momento. Si crees que es un error, contacta a tu departamento de RRHH.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (asignacion.estado === "COMPLETADO") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-green-600">¡Gracias por participar!</CardTitle>
            <CardDescription>
              Ya has completado esta evaluación. Tus respuestas han sido registradas exitosamente.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Calculate total questions for progress
  const totalPreguntas = asignacion.evaluacion.secciones.reduce((acc, sec) => acc + sec.preguntas.length, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header de la evaluación */}
        <div className="bg-white rounded-lg shadow px-6 py-8 border-t-4 border-t-primary">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{asignacion.evaluacion.nombre}</h1>
              {asignacion.evaluacion.descripcion && (
                <p className="mt-2 text-sm text-gray-600">{asignacion.evaluacion.descripcion}</p>
              )}
            </div>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 uppercase tracking-wide">
              {asignacion.perspectiva}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Estás evaluando a:</p>
              <p className="text-lg font-medium text-gray-900">
                {asignacion.evaluado.nombres} {asignacion.evaluado.apellidoPaterno}
              </p>
              <p className="text-sm text-gray-600">{asignacion.evaluado.cargo} - {asignacion.evaluado.departamento}</p>
            </div>
            {asignacion.evaluador.id !== asignacion.evaluado.id && (
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase">Evaluador:</p>
                <p className="text-md font-medium text-gray-900">
                  {asignacion.evaluador.nombres} {asignacion.evaluador.apellidoPaterno}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Formulario */}
        <EvaluationForm 
          asignacion={asignacion} 
          totalPreguntas={totalPreguntas} 
        />
        
      </div>
    </div>
  );
}
