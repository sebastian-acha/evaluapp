"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// Tipos base para el estado del wizard
export interface EvaluacionData {
  nombre: string;
  descripcion: string;
  fechaInicio: Date | undefined;
  fechaFin: Date | undefined;
  esPlantilla: boolean;
  secciones: SeccionData[];
  asignaciones: any[]; // Lo definiremos en el paso 3
}

export interface SeccionData {
  id: string; // temp id for UI
  nombre: string;
  descripcion: string;
  peso: number;
  esAnonima: boolean;
  preguntas: PreguntaData[];
}

export interface PreguntaData {
  id: string;
  texto: string;
  tipo: "RADIO" | "LIKERT" | "TEXTO_LIBRE" | "RANKING";
  peso: number;
  opciones: OpcionData[];
}

export interface OpcionData {
  id: string;
  texto: string;
  valor: number;
}

import { Step2Secciones } from "./step2-secciones";
import { Step3Asignaciones } from "./step3-asignaciones";
import { Step4Revision } from "./step4-revision";

const STEPS = [
  { id: 1, title: "Datos Generales" },
  { id: 2, title: "Secciones y Preguntas" },
  { id: 3, title: "Asignaciones" },
  { id: 4, title: "Revisión" },
];

export function WizardContainer() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<EvaluacionData>({
    nombre: "",
    descripcion: "",
    fechaInicio: new Date(),
    fechaFin: new Date(new Date().setMonth(new Date().getMonth() + 1)), // 1 mes despues
    esPlantilla: false,
    secciones: [],
    asignaciones: [],
  });

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="space-y-8">
      {/* Stepper Header */}
      <div className="flex items-center justify-between">
        {STEPS.map((step) => (
          <div key={step.id} className="flex flex-col items-center relative z-10">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm border-2 transition-colors",
              currentStep > step.id ? "bg-primary border-primary text-primary-foreground" :
              currentStep === step.id ? "bg-background border-primary text-primary" :
              "bg-background border-muted text-muted-foreground"
            )}>
              {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
            </div>
            <span className={cn(
              "absolute top-12 text-xs font-medium whitespace-nowrap",
              currentStep >= step.id ? "text-primary" : "text-muted-foreground"
            )}>
              {step.title}
            </span>
          </div>
        ))}
        {/* Lines */}
        <div className="absolute left-8 right-8 top-[3.75rem] h-[2px] bg-muted -z-10 hidden sm:block pointer-events-none" />
      </div>

      <div className="pt-8">
        {currentStep === 1 && (
          <Step1General data={data} setData={setData} onNext={nextStep} />
        )}
        {currentStep === 2 && (
          <Step2Secciones data={data} setData={setData} />
        )}
        {currentStep === 3 && (
          <Step3Asignaciones data={data} setData={setData} />
        )}
        {currentStep === 4 && (
          <Step4Revision data={data} />
        )}
      </div>

      <div className="flex justify-between mt-8 pt-4 border-t">
        <Button variant="outline" onClick={currentStep === 1 ? () => router.push("/admin/evaluaciones") : prevStep}>
          {currentStep === 1 ? "Cancelar" : "Anterior"}
        </Button>
        {currentStep > 1 && currentStep < 4 && (
          <Button onClick={nextStep}>Siguiente</Button>
        )}
      </div>
    </div>
  );
}

function Step1General({ data, setData, onNext }: { data: EvaluacionData, setData: any, onNext: () => void }) {
  const isValid = data.nombre.length > 2 && data.fechaInicio && data.fechaFin;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos Generales</CardTitle>
        <CardDescription>Configura los detalles principales de la evaluación.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre de la Evaluación</Label>
          <Input 
            id="nombre" 
            placeholder="Ej: Evaluación de Desempeño Q1 2024" 
            value={data.nombre}
            onChange={(e) => setData({ ...data, nombre: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="descripcion">Descripción (Opcional)</Label>
          <Textarea 
            id="descripcion" 
            placeholder="Instrucciones generales o contexto..." 
            value={data.descripcion}
            onChange={(e) => setData({ ...data, descripcion: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <Label>Fecha de Inicio</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("justify-start text-left font-normal", !data.fechaInicio && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {data.fechaInicio ? format(data.fechaInicio, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={data.fechaInicio}
                  onSelect={(date) => setData({ ...data, fechaInicio: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2 flex flex-col">
            <Label>Fecha de Fin (Cierre esperado)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("justify-start text-left font-normal", !data.fechaFin && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {data.fechaFin ? format(data.fechaFin, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={data.fechaFin}
                  onSelect={(date) => setData({ ...data, fechaFin: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex items-center space-x-2 pt-4">
          <Switch 
            id="plantilla" 
            checked={data.esPlantilla}
            onCheckedChange={(checked) => setData({ ...data, esPlantilla: checked })}
          />
          <Label htmlFor="plantilla" className="flex flex-col space-y-1">
            <span>Guardar como plantilla</span>
            <span className="font-normal text-xs text-muted-foreground">
              Permitirá reutilizar esta estructura en futuras evaluaciones
            </span>
          </Label>
        </div>

        <div className="pt-6 flex justify-end">
          <Button onClick={onNext} disabled={!isValid}>
            Continuar a Secciones
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
