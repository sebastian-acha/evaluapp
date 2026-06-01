"use client";

import { EvaluacionData, SeccionData, PreguntaData, OpcionData } from "./wizard";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ChevronUp, ChevronDown, Check } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

interface Step2Props {
  data: EvaluacionData;
  setData: (data: EvaluacionData) => void;
}

export function Step2Secciones({ data, setData }: Step2Props) {
  
  const addSeccion = () => {
    const newSeccion: SeccionData = {
      id: uuidv4(),
      nombre: "Nueva Sección",
      descripcion: "",
      peso: 1,
      esAnonima: false,
      preguntas: []
    };
    setData({ ...data, secciones: [...data.secciones, newSeccion] });
  };

  const updateSeccion = (id: string, field: keyof SeccionData, value: any) => {
    const newSecciones = data.secciones.map(s => s.id === id ? { ...s, [field]: value } : s);
    setData({ ...data, secciones: newSecciones });
  };

  const removeSeccion = (id: string) => {
    setData({ ...data, secciones: data.secciones.filter(s => s.id !== id) });
  };

  const moveSeccion = (index: number, direction: 'up' | 'down') => {
    const newSecciones = [...data.secciones];
    if (direction === 'up' && index > 0) {
      [newSecciones[index - 1], newSecciones[index]] = [newSecciones[index], newSecciones[index - 1]];
    } else if (direction === 'down' && index < newSecciones.length - 1) {
      [newSecciones[index], newSecciones[index + 1]] = [newSecciones[index + 1], newSecciones[index]];
    }
    setData({ ...data, secciones: newSecciones });
  };

  // Preguntas logic
  const addPregunta = (seccionId: string) => {
    const newPregunta: PreguntaData = {
      id: uuidv4(),
      texto: "Nueva Pregunta",
      tipo: "RADIO",
      peso: 1,
      opciones: [
        { id: uuidv4(), texto: "Opción 1", valor: 1, esCorrecta: false },
        { id: uuidv4(), texto: "Opción 2", valor: 2, esCorrecta: false }
      ]
    };
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return { ...s, preguntas: [...s.preguntas, newPregunta] };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const updatePregunta = (seccionId: string, preguntaId: string, field: keyof PreguntaData, value: any) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return {
          ...s,
          preguntas: s.preguntas.map(p => p.id === preguntaId ? { ...p, [field]: value } : p)
        };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const removePregunta = (seccionId: string, preguntaId: string) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return { ...s, preguntas: s.preguntas.filter(p => p.id !== preguntaId) };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const movePregunta = (seccionId: string, index: number, direction: 'up' | 'down') => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        const newPreguntas = [...s.preguntas];
        if (direction === 'up' && index > 0) {
          [newPreguntas[index - 1], newPreguntas[index]] = [newPreguntas[index], newPreguntas[index - 1]];
        } else if (direction === 'down' && index < newPreguntas.length - 1) {
          [newPreguntas[index], newPreguntas[index + 1]] = [newPreguntas[index + 1], newPreguntas[index]];
        }
        return { ...s, preguntas: newPreguntas };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  // Opciones logic
  const addOpcion = (seccionId: string, preguntaId: string) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return {
          ...s,
          preguntas: s.preguntas.map(p => {
            if (p.id === preguntaId) {
              const newOpcion: OpcionData = { id: uuidv4(), texto: `Opción ${p.opciones.length + 1}`, valor: p.opciones.length + 1, esCorrecta: false };
              return { ...p, opciones: [...p.opciones, newOpcion] };
            }
            return p;
          })
        };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const updateOpcion = (seccionId: string, preguntaId: string, opcionId: string, field: keyof OpcionData, value: any) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return {
          ...s,
          preguntas: s.preguntas.map(p => {
            if (p.id === preguntaId) {
              return {
                ...p,
                opciones: p.opciones.map(o => o.id === opcionId ? { ...o, [field]: value } : o)
              };
            }
            return p;
          })
        };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const setCorrectOption = (seccionId: string, preguntaId: string, opcionId: string, isRadio: boolean) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return {
          ...s,
          preguntas: s.preguntas.map(p => {
            if (p.id === preguntaId) {
              return {
                ...p,
                opciones: p.opciones.map(o => ({
                  ...o,
                  esCorrecta: o.id === opcionId ? !o.esCorrecta : (isRadio ? false : o.esCorrecta)
                }))
              };
            }
            return p;
          })
        };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  const removeOpcion = (seccionId: string, preguntaId: string, opcionId: string) => {
    const newSecciones = data.secciones.map(s => {
      if (s.id === seccionId) {
        return {
          ...s,
          preguntas: s.preguntas.map(p => {
            if (p.id === preguntaId) {
              return { ...p, opciones: p.opciones.filter(o => o.id !== opcionId) };
            }
            return p;
          })
        };
      }
      return s;
    });
    setData({ ...data, secciones: newSecciones });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Estructura de la Evaluación</h3>
          <p className="text-sm text-muted-foreground">Define las secciones y preguntas a evaluar.</p>
        </div>
        <Button onClick={addSeccion} variant="secondary">
          <Plus className="mr-2 h-4 w-4" /> Agregar Sección
        </Button>
      </div>

      {data.secciones.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 text-muted-foreground">
            <p>No hay secciones definidas.</p>
            <Button onClick={addSeccion} variant="link" className="mt-2">Comenzar agregando una</Button>
          </CardContent>
        </Card>
      )}

      {data.secciones.map((seccion, sIdx) => (
        <Card key={seccion.id} className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
            <div className="w-full grid gap-4 grid-cols-1 md:grid-cols-2">
              <div className="space-y-1">
                <Label>Nombre de la Sección</Label>
                <Input value={seccion.nombre} onChange={(e) => updateSeccion(seccion.id, "nombre", e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Descripción</Label>
                <Input value={seccion.descripcion} onChange={(e) => updateSeccion(seccion.id, "descripcion", e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-1 ml-4">
              <Button variant="ghost" size="icon" disabled={sIdx === 0} onClick={() => moveSeccion(sIdx, "up")}>
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" disabled={sIdx === data.secciones.length - 1} onClick={() => moveSeccion(sIdx, "down")}>
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeSeccion(seccion.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-6 mb-6">
              <div className="space-y-1">
                <Label>Peso de la sección (1.0 = normal)</Label>
                <Input type="number" step="0.1" value={seccion.peso} onChange={(e) => updateSeccion(seccion.id, "peso", parseFloat(e.target.value))} className="w-32" />
              </div>
              <div className="flex items-center space-x-2 pt-6">
                <Switch checked={seccion.esAnonima} onCheckedChange={(checked) => updateSeccion(seccion.id, "esAnonima", checked)} />
                <Label>Respuestas Anónimas</Label>
              </div>
            </div>

            {/* PREGUNTAS */}
            <div className="space-y-4">
              {seccion.preguntas.map((pregunta, pIdx) => (
                <div key={pregunta.id} className="border rounded-md p-4 bg-muted/20">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 space-y-4">
                      <div className="flex gap-4">
                        <div className="flex-1 space-y-1">
                          <Label>Pregunta</Label>
                          <Input value={pregunta.texto} onChange={(e) => updatePregunta(seccion.id, pregunta.id, "texto", e.target.value)} />
                        </div>
                        <div className="w-[180px] space-y-1">
                          <Label>Tipo</Label>
                          <Select value={pregunta.tipo} onValueChange={(val) => updatePregunta(seccion.id, pregunta.id, "tipo", val)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="RADIO">Opción Única</SelectItem>
                              <SelectItem value="LIKERT">Escala Likert</SelectItem>
                              <SelectItem value="TEXTO_LIBRE">Texto Libre</SelectItem>
                              <SelectItem value="RANKING">Ranking</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="w-[100px] space-y-1">
                          <Label>Peso</Label>
                          <Input type="number" step="0.1" value={pregunta.peso} onChange={(e) => updatePregunta(seccion.id, pregunta.id, "peso", parseFloat(e.target.value))} />
                        </div>
                      </div>

                      {/* Opciones */}
                      {(pregunta.tipo === "RADIO" || pregunta.tipo === "LIKERT" || pregunta.tipo === "RANKING") && (
                        <div className="pl-4 border-l-2 border-muted space-y-2">
                          <Label className="text-xs text-muted-foreground uppercase">Opciones de Respuesta</Label>
                          {pregunta.opciones.map((opcion, oIdx) => (
                            <div key={opcion.id} className="flex gap-2 items-center">
                              {pregunta.tipo === "RADIO" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`h-8 w-8 rounded-full flex-shrink-0 ${opcion.esCorrecta ? "text-green-600 bg-green-100 hover:bg-green-200 hover:text-green-700" : "text-muted-foreground hover:bg-muted"}`}
                                  onClick={() => setCorrectOption(seccion.id, pregunta.id, opcion.id, true)}
                                  title={opcion.esCorrecta ? "Respuesta correcta" : "Marcar como correcta"}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                              )}
                              <Input className="h-8 flex-1" value={opcion.texto} onChange={(e) => updateOpcion(seccion.id, pregunta.id, opcion.id, "texto", e.target.value)} placeholder="Texto de la opción" />
                              <Input className="h-8 w-20" type="number" value={opcion.valor} onChange={(e) => updateOpcion(seccion.id, pregunta.id, opcion.id, "valor", parseFloat(e.target.value))} placeholder="Valor" title="Valor numérico para cálculo" />
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500 flex-shrink-0" onClick={() => removeOpcion(seccion.id, pregunta.id, opcion.id)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button variant="outline" size="sm" className="h-8 text-xs mt-2" onClick={() => addOpcion(seccion.id, pregunta.id)}>
                            <Plus className="h-3 w-3 mr-1" /> Añadir Opción
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={pIdx === 0} onClick={() => movePregunta(seccion.id, pIdx, "up")}>
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={pIdx === seccion.preguntas.length - 1} onClick={() => movePregunta(seccion.id, pIdx, "down")}>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => removePregunta(seccion.id, pregunta.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="outline" onClick={() => addPregunta(seccion.id)} className="w-full mt-4">
              <Plus className="mr-2 h-4 w-4" /> Agregar Pregunta a esta sección
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
