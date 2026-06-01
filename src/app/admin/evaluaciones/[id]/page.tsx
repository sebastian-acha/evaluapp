import { notFound } from "next/navigation";
import { getEvaluacionById } from "../actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const estadoColors: Record<string, string> = {
  BORRADOR: "bg-gray-100 text-gray-800 border-gray-200",
  ACTIVA: "bg-blue-100 text-blue-800 border-blue-200",
  CERRADA: "bg-green-100 text-green-800 border-green-200",
  ARCHIVADA: "bg-orange-100 text-orange-800 border-orange-200",
};

export default async function EvaluacionDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const evaluacion = await getEvaluacionById(resolvedParams.id);

  if (!evaluacion) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{evaluacion.nombre}</h1>
          {evaluacion.descripcion && (
            <p className="text-muted-foreground mt-2">{evaluacion.descripcion}</p>
          )}
        </div>
        <div className="flex gap-2 items-center">
          {evaluacion.esPlantilla && <Badge variant="secondary">Plantilla</Badge>}
          <Badge variant="outline" className={estadoColors[evaluacion.estado]}>
            {evaluacion.estado}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Fechas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {format(new Date(evaluacion.fechaInicio), "d MMM yyyy", { locale: es })}
              <span className="text-muted-foreground text-sm font-normal mx-2">hasta</span>
              {format(new Date(evaluacion.fechaFin), "d MMM yyyy", { locale: es })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Asignaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{evaluacion.asignaciones.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Personas por evaluar</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="secciones">
        <TabsList>
          <TabsTrigger value="secciones">Secciones y Preguntas</TabsTrigger>
          <TabsTrigger value="asignaciones">Asignaciones</TabsTrigger>
        </TabsList>

        <TabsContent value="secciones" className="space-y-4 mt-4">
          {evaluacion.secciones.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hay secciones definidas.</p>
          ) : (
            evaluacion.secciones.map((sec, idx) => (
              <Card key={sec.id}>
                <CardHeader>
                  <CardTitle className="text-lg flex justify-between">
                    <span>{idx + 1}. {sec.nombre}</span>
                    <Badge variant="outline">Peso: {sec.peso}</Badge>
                  </CardTitle>
                  {sec.descripcion && <CardDescription>{sec.descripcion}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sec.preguntas.map((preg, pIdx) => (
                      <div key={preg.id} className="border rounded-md p-4 bg-gray-50/50">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-sm">{idx + 1}.{pIdx + 1} {preg.texto}</h4>
                          <div className="flex gap-2">
                            <Badge variant="secondary" className="text-xs">{preg.tipo}</Badge>
                            <Badge variant="outline" className="text-xs">Peso: {preg.peso}</Badge>
                          </div>
                        </div>
                        {preg.opciones.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {preg.opciones.map(opt => (
                              <li key={opt.id} className="text-xs text-muted-foreground flex justify-between border-b border-gray-100 last:border-0 pb-1">
                                <span>• {opt.texto}</span>
                                <span className="font-mono">{opt.valor} pts</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="asignaciones" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Listado de Asignaciones</CardTitle>
              <CardDescription>Detalle de quién evalúa a quién</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Evaluado</TableHead>
                    <TableHead>Evaluador</TableHead>
                    <TableHead>Perspectiva</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evaluacion.asignaciones.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                        No hay asignaciones.
                      </TableCell>
                    </TableRow>
                  ) : (
                    evaluacion.asignaciones.map(asig => (
                      <TableRow key={asig.id}>
                        <TableCell className="font-medium">
                          {asig.evaluado.nombres} {asig.evaluado.apellidoPaterno}
                        </TableCell>
                        <TableCell>
                          {asig.evaluador.nombres} {asig.evaluador.apellidoPaterno}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{asig.perspectiva}</Badge>
                        </TableCell>
                        <TableCell>
                          {asig.estado === "COMPLETADO" ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">Completado</Badge>
                          ) : asig.estado === "EN_CURSO" ? (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">En Curso</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-gray-100 text-gray-800">Pendiente</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
