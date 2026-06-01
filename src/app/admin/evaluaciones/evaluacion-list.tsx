"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, MoreHorizontal, Play, Lock, Copy, FileBarChart, Trash, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { deleteEvaluacion, updateEstadoEvaluacion } from "./actions";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

interface EvaluacionListProps {
  initialData: any[]; // we will refine type later
}

const estadoColors: Record<string, string> = {
  BORRADOR: "bg-gray-100 text-gray-800 border-gray-200",
  ACTIVA: "bg-blue-100 text-blue-800 border-blue-200",
  CERRADA: "bg-green-100 text-green-800 border-green-200",
  ARCHIVADA: "bg-orange-100 text-orange-800 border-orange-200",
};

export function EvaluacionList({ initialData }: EvaluacionListProps) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await deleteEvaluacion(deleteId);
    if (res.success) {
      toast.success("Evaluación eliminada");
    } else {
      toast.error("Error al eliminar");
    }
    setDeleteId(null);
  };

  const handleEstado = async (id: string, estado: "BORRADOR" | "ACTIVA" | "CERRADA" | "ARCHIVADA") => {
    const res = await updateEstadoEvaluacion(id, estado);
    if (res.success) {
      toast.success(`Evaluación marcada como ${estado}`);
    } else {
      toast.error("Error al actualizar");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold tracking-tight">Todas las Evaluaciones</h2>
        <Button onClick={() => router.push("/admin/evaluaciones/nueva")}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Evaluación
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fechas</TableHead>
              <TableHead>Asignaciones</TableHead>
              <TableHead className="w-[200px]">Progreso</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No hay evaluaciones creadas.
                </TableCell>
              </TableRow>
            ) : (
              initialData.map((ev) => (
                <TableRow key={ev.id}>
                  <TableCell className="font-medium">
                    {ev.nombre}
                    {ev.esPlantilla && <Badge variant="secondary" className="ml-2 text-xs">Plantilla</Badge>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={estadoColors[ev.estado]}>
                      {ev.estado}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(new Date(ev.fechaInicio), "d MMM yyyy", { locale: es })} - <br />
                    {format(new Date(ev.fechaFin), "d MMM yyyy", { locale: es })}
                  </TableCell>
                  <TableCell>
                    {ev.totalAsignaciones} asignadas
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={ev.progreso} className="h-2" />
                      <span className="text-xs text-muted-foreground">{ev.progreso}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => router.push(`/admin/evaluaciones/${ev.id}`)}>
                            Ver detalles
                          </DropdownMenuItem>
                          
                          {ev.estado === "BORRADOR" && (
                            <>
                              <DropdownMenuItem onClick={() => handleEstado(ev.id, "ACTIVA")}>
                                <Play className="mr-2 h-4 w-4" /> Abrir Evaluación
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => router.push(`/admin/evaluaciones/nueva?clone=${ev.id}`)}>
                                <Copy className="mr-2 h-4 w-4" /> Duplicar
                              </DropdownMenuItem>
                            </>
                          )}

                          {ev.estado === "ACTIVA" && (
                            <DropdownMenuItem onClick={() => handleEstado(ev.id, "CERRADA")}>
                              <Lock className="mr-2 h-4 w-4" /> Cerrar Evaluación
                            </DropdownMenuItem>
                          )}

                          {(ev.estado === "CERRADA" || ev.estado === "ARCHIVADA") && (
                            <DropdownMenuItem onClick={() => router.push(`/admin/reportes?evaluacion=${ev.id}`)}>
                              <FileBarChart className="mr-2 h-4 w-4" /> Ver Reportes
                            </DropdownMenuItem>
                          )}
                          
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600" onClick={() => setDeleteId(ev.id)}>
                            <Trash className="mr-2 h-4 w-4" /> Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              ¿Estás seguro?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará la evaluación, sus preguntas, opciones y todas las respuestas asociadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar Evaluación
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
