"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveRespuesta, completeEvaluacion } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface EvaluationFormProps {
  asignacion: any;
  totalPreguntas: number;
}

export function EvaluationForm({ asignacion, totalPreguntas }: EvaluationFormProps) {
  const router = useRouter();
  const [respuestas, setRespuestas] = useState<Record<string, any>>({});
  const [savingPregunta, setSavingPregunta] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  // Initialize state with existing responses
  useEffect(() => {
    const initialRespuestas: Record<string, any> = {};
    asignacion.respuestas.forEach((r: any) => {
      initialRespuestas[r.preguntaId] = r;
    });
    setRespuestas(initialRespuestas);
  }, [asignacion.respuestas]);

  const respondidas = Object.keys(respuestas).length;
  const progress = totalPreguntas > 0 ? Math.round((respondidas / totalPreguntas) * 100) : 0;
  const isComplete = respondidas === totalPreguntas;

  // Auto-save debounce logic
  const handleRespuestaChange = async (preguntaId: string, tipo: string, value: any) => {
    // Optimistic UI update
    setRespuestas(prev => ({
      ...prev,
      [preguntaId]: {
        opcionId: tipo === "RADIO" || tipo === "LIKERT" ? value : undefined,
        textoLibre: tipo === "TEXTO_LIBRE" ? value : undefined,
      }
    }));

    setSavingPregunta(preguntaId);

    // Call server action
    let payload = {};
    if (tipo === "RADIO" || tipo === "LIKERT") {
      const opcion = asignacion.evaluacion.secciones
        .flatMap((s: any) => s.preguntas)
        .find((p: any) => p.id === preguntaId)?.opciones
        .find((o: any) => o.id === value);
        
      payload = { opcionId: value, valorNumerico: opcion?.valor };
    } else if (tipo === "TEXTO_LIBRE") {
      payload = { textoLibre: value };
    }

    const res = await saveRespuesta(asignacion.id, preguntaId, payload);
    
    if (!res.success) {
      toast.error("Error al guardar respuesta. Revisa tu conexión.");
    }
    
    setSavingPregunta(null);
  };

  const handleFinalizar = async () => {
    if (!isComplete) {
      toast.error("Por favor, responde todas las preguntas antes de finalizar.");
      return;
    }

    setIsCompleting(true);
    const res = await completeEvaluacion(asignacion.id);
    
    if (res.success) {
      router.refresh(); // This will trigger the server component to show the "Thank you" screen
    } else {
      toast.error(res.message);
      setIsCompleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Progreso Fijo */}
      <div className="sticky top-0 z-50 bg-gray-50/80 backdrop-blur-sm py-4 border-b border-gray-200">
        <div className="flex justify-between items-center mb-2 text-sm font-medium text-gray-700">
          <span>Progreso: {respondidas} de {totalPreguntas} preguntas</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Secciones */}
      {asignacion.evaluacion.secciones.map((seccion: any, sIdx: number) => (
        <Card key={seccion.id} className="overflow-hidden border-t-2 border-t-primary/50">
          <CardHeader className="bg-gray-50/50">
            <CardTitle>{seccion.nombre}</CardTitle>
            {seccion.descripcion && <CardDescription>{seccion.descripcion}</CardDescription>}
            {seccion.esAnonima && (
              <Badge variant="secondary" className="w-fit mt-2">
                Respuestas anónimas (el evaluado no verá tu nombre)
              </Badge>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {seccion.preguntas.map((pregunta: any, pIdx: number) => (
                <div key={pregunta.id} className={cn(
                  "p-6 transition-colors",
                  respuestas[pregunta.id] ? "bg-white" : "bg-gray-50/30"
                )}>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <Label className="text-base font-medium leading-relaxed text-gray-900">
                      <span className="text-gray-400 mr-2">{sIdx + 1}.{pIdx + 1}</span>
                      {pregunta.texto}
                    </Label>
                    {savingPregunta === pregunta.id && (
                      <Loader2 className="h-4 w-4 text-muted-foreground animate-spin flex-shrink-0" />
                    )}
                    {respuestas[pregunta.id] && savingPregunta !== pregunta.id && (
                      <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                    )}
                  </div>

                  {/* Render Question Input based on Type */}
                  <div className="pl-6">
                    {(pregunta.tipo === "RADIO" || pregunta.tipo === "LIKERT") && (
                      <RadioGroup 
                        className={pregunta.tipo === "LIKERT" ? "flex flex-wrap gap-4 sm:gap-6" : "space-y-3"}
                        value={respuestas[pregunta.id]?.opcionId}
                        onValueChange={(val) => handleRespuestaChange(pregunta.id, pregunta.tipo, val)}
                      >
                        {pregunta.opciones.map((opcion: any) => (
                          <div key={opcion.id} className="flex items-center space-x-3">
                            <RadioGroupItem value={opcion.id} id={opcion.id} />
                            <Label htmlFor={opcion.id} className="font-normal cursor-pointer leading-tight">
                              {opcion.texto}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}

                    {pregunta.tipo === "TEXTO_LIBRE" && (
                      <Textarea 
                        placeholder="Escribe tu respuesta aquí..." 
                        className="min-h-[100px] resize-y bg-white"
                        defaultValue={respuestas[pregunta.id]?.textoLibre || ""}
                        onBlur={(e) => handleRespuestaChange(pregunta.id, pregunta.tipo, e.target.value)}
                      />
                    )}

                    {pregunta.tipo === "RANKING" && (
                      <div className="text-sm text-orange-600 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Tipo de pregunta Ranking no soportado en esta demo aún.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Acción Final */}
      <div className="bg-white p-6 rounded-lg shadow border flex flex-col items-center justify-center space-y-4">
        {!isComplete && (
          <p className="text-sm text-muted-foreground text-center">
            Aún te faltan {totalPreguntas - respondidas} preguntas por responder.
          </p>
        )}
        <Button 
          size="lg" 
          className="w-full sm:w-auto min-w-[200px]"
          disabled={!isComplete || isCompleting}
          onClick={handleFinalizar}
        >
          {isCompleting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Procesando...
            </>
          ) : (
            <>
              Finalizar Evaluación
            </>
          )}
        </Button>
      </div>

    </div>
  );
}
