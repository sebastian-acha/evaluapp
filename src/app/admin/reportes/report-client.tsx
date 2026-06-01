"use client";

import { useState, useEffect } from "react";
import { getPersonasEvaluadas, getReportePersona } from "./actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Loader2 } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

interface ReportClientProps {
  evaluaciones: { id: string; nombre: string }[];
}

export function ReportClient({ evaluaciones }: ReportClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const initialEvaluacion = searchParams.get("evaluacion") || "";
  
  const [evaluacionId, setEvaluacionId] = useState<string>(initialEvaluacion);
  const [personaId, setPersonaId] = useState<string>("");
  
  const [personas, setPersonas] = useState<any[]>([]);
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  
  const [reporte, setReporte] = useState<any>(null);
  const [loadingReporte, setLoadingReporte] = useState(false);

  // Sync state with URL to persist selection
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (evaluacionId) params.set("evaluacion", evaluacionId);
    else params.delete("evaluacion");
    
    // Solo actualizar la URL si cambió algo importante para no hacer loops
    const currentEv = searchParams.get("evaluacion") || "";
    if (currentEv !== evaluacionId) {
       router.replace(`/admin/reportes?${params.toString()}`);
    }
  }, [evaluacionId, router, searchParams]);

  useEffect(() => {
    if (!evaluacionId) {
      setPersonas([]);
      setPersonaId("");
      return;
    }

    async function loadPersonas() {
      setLoadingPersonas(true);
      const res = await getPersonasEvaluadas(evaluacionId);
      setPersonas(res);
      setLoadingPersonas(false);
      
      // Auto-select first person if none selected or if not in new list
      if (res.length > 0 && (!personaId || !res.find(p => p.id === personaId))) {
        setPersonaId(res[0].id);
      }
    }
    loadPersonas();
  }, [evaluacionId]);

  useEffect(() => {
    if (!evaluacionId || !personaId) {
      setReporte(null);
      return;
    }

    async function loadReport() {
      setLoadingReporte(true);
      const res = await getReportePersona(evaluacionId, personaId);
      setReporte(res);
      setLoadingReporte(false);
    }
    loadReport();
  }, [evaluacionId, personaId]);

  if (evaluaciones.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center text-muted-foreground">
          No hay evaluaciones cerradas o archivadas para generar reportes.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Selecciona la evaluación y la persona para ver sus resultados</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium">Evaluación</label>
            <Select value={evaluacionId} onValueChange={(val) => { if (val) setEvaluacionId(val); }}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una evaluación..." />
              </SelectTrigger>
              <SelectContent>
                {evaluaciones.map(e => (
                  <SelectItem key={e.id} value={e.id}>{e.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium">Persona Evaluada</label>
            <Select value={personaId} onValueChange={(val) => { if (val) setPersonaId(val); }} disabled={!evaluacionId || loadingPersonas}>
              <SelectTrigger>
                {loadingPersonas ? <Loader2 className="h-4 w-4 animate-spin" /> : <SelectValue placeholder="Selecciona una persona..." />}
              </SelectTrigger>
              <SelectContent>
                {personas.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nombres} {p.apellidoPaterno} - {p.departamento}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loadingReporte && (
        <Card>
          <CardContent className="p-24 flex items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </CardContent>
        </Card>
      )}

      {!loadingReporte && reporte && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Resumen Superior */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-6">
                <p className="text-sm opacity-80 uppercase tracking-wider font-semibold">Score Global</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl font-bold">{reporte.scoreGlobal}</span>
                  <span className="text-xl opacity-80">/ 5.0</span>
                </div>
                <p className="text-xs opacity-80 mt-2">Basado en promedio ponderado</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Participación</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl font-bold">{reporte.totalRespuestas}</span>
                  <span className="text-xl text-muted-foreground">evaluadores</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Completaron la evaluación</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Perspectivas</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl font-bold">{reporte.barData.length}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Roles distintos que evaluaron</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico Radar por Competencias/Secciones */}
            <Card>
              <CardHeader>
                <CardTitle>Resultados por Sección</CardTitle>
                <CardDescription>Promedio global en cada área evaluada (1 a 5)</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={reporte.radarData}>
                    <PolarGrid strokeDasharray="3 3" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'currentColor', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: 'currentColor', fontSize: 10 }} />
                    <Radar
                      name="Score"
                      dataKey="A"
                      stroke="#2563eb"
                      fill="#3b82f6"
                      fillOpacity={0.5}
                    />
                    <Tooltip 
                      formatter={(value: any) => [`${value} / 5`, "Puntaje"]}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Gráfico de Barras Comparativo por Perspectiva */}
            <Card>
              <CardHeader>
                <CardTitle>Comparativa por Perspectiva</CardTitle>
                <CardDescription>Cómo evaluaron los distintos roles al colaborador</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={reporte.barData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      formatter={(value: any) => [`${value} / 5`, "Promedio"]}
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar 
                      dataKey="score" 
                      fill="#8b5cf6" 
                      radius={[4, 4, 0, 0]}
                      maxBarSize={60}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
