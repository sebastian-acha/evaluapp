"use client";

import { useEffect, useState } from "react";
import { EvaluacionData } from "./wizard";
import { getPersonasForEvaluacion } from "../actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface Step3Props {
  data: EvaluacionData;
  setData: (data: EvaluacionData) => void;
}

type PersonaRes = {
  id: string;
  nombres: string;
  apellidoPaterno: string;
  departamento: string;
};

const PERSPECTIVAS = [
  { value: "AUTOEVALUACION", label: "Autoevaluación", color: "bg-purple-100 text-purple-800" },
  { value: "PAR", label: "Par", color: "bg-blue-100 text-blue-800" },
  { value: "JEFE", label: "Jefe", color: "bg-green-100 text-green-800" },
  { value: "SUBORDINADO", label: "Subordinado", color: "bg-orange-100 text-orange-800" },
] as const;

export function Step3Asignaciones({ data, setData }: Step3Props) {
  const [personas, setPersonas] = useState<PersonaRes[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPersonas() {
      const res = await getPersonasForEvaluacion();
      setPersonas(res);
      setLoading(false);
    }
    fetchPersonas();
  }, []);

  // Helper para buscar asignación actual
  const getAsignacion = (evaluadoId: string, evaluadorId: string) => {
    return data.asignaciones.find(a => a.evaluadoId === evaluadoId && a.evaluadorId === evaluadorId);
  };

  const setAsignacion = (evaluadoId: string, evaluadorId: string, perspectiva: string | null) => {
    let newAsignaciones = [...data.asignaciones];
    
    // Remover existente si la hay
    newAsignaciones = newAsignaciones.filter(a => !(a.evaluadoId === evaluadoId && a.evaluadorId === evaluadorId));
    
    if (perspectiva) {
      newAsignaciones.push({
        evaluadoId,
        evaluadorId,
        perspectiva
      });
    }

    setData({ ...data, asignaciones: newAsignaciones });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Matriz de Asignaciones</CardTitle>
        <CardDescription>
          Define quién evalúa a quién. Filas: Personas evaluadas. Columnas: Personas que evalúan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm font-medium">
            Total asignaciones: <Badge variant="secondary">{data.asignaciones.length}</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={() => setData({ ...data, asignaciones: [] })}>
            Limpiar Matriz
          </Button>
        </div>

        <ScrollArea className="w-full whitespace-nowrap rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px] sticky left-0 z-20 bg-background shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                  Evaluado ↓ \ Evaluador →
                </TableHead>
                {personas.map(evaluador => (
                  <TableHead key={evaluador.id} className="min-w-[120px] text-center border-l">
                    <div className="flex flex-col items-center justify-center text-xs">
                      <span className="font-semibold truncate max-w-[100px]" title={`${evaluador.nombres} ${evaluador.apellidoPaterno}`}>
                        {evaluador.nombres.split(' ')[0]} {evaluador.apellidoPaterno}
                      </span>
                      <span className="text-muted-foreground truncate max-w-[100px]">{evaluador.departamento}</span>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {personas.map(evaluado => (
                <TableRow key={evaluado.id}>
                  <TableCell className="sticky left-0 z-20 bg-background font-medium border-r shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                    <div className="flex flex-col text-xs">
                      <span className="font-semibold truncate max-w-[180px]" title={`${evaluado.nombres} ${evaluado.apellidoPaterno}`}>
                        {evaluado.nombres} {evaluado.apellidoPaterno}
                      </span>
                      <span className="text-muted-foreground truncate max-w-[180px]">{evaluado.departamento}</span>
                    </div>
                  </TableCell>
                  {personas.map(evaluador => {
                    const asignacion = getAsignacion(evaluado.id, evaluador.id);
                    const isSelf = evaluado.id === evaluador.id;
                    const pers = PERSPECTIVAS.find(p => p.value === asignacion?.perspectiva);

                    return (
                      <TableCell key={evaluador.id} className="text-center p-1 border-l relative h-14">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant={asignacion ? "secondary" : "ghost"} 
                              className={`w-full h-full text-xs font-normal whitespace-normal ${pers?.color || ''}`}
                            >
                              {asignacion ? pers?.label : "+"}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {isSelf && (
                              <DropdownMenuItem onClick={() => setAsignacion(evaluado.id, evaluador.id, "AUTOEVALUACION")}>
                                Autoevaluación
                              </DropdownMenuItem>
                            )}
                            {!isSelf && (
                              <>
                                <DropdownMenuItem onClick={() => setAsignacion(evaluado.id, evaluador.id, "PAR")}>Par</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setAsignacion(evaluado.id, evaluador.id, "JEFE")}>Jefe</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setAsignacion(evaluado.id, evaluador.id, "SUBORDINADO")}>Subordinado</DropdownMenuItem>
                              </>
                            )}
                            {asignacion && (
                              <DropdownMenuItem className="text-red-600" onClick={() => setAsignacion(evaluado.id, evaluador.id, null)}>
                                Eliminar asignación
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
