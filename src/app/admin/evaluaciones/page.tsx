import { getEvaluaciones } from "./actions";
import { EvaluacionList } from "./evaluacion-list";

export default async function EvaluacionesPage() {
  const evaluaciones = await getEvaluaciones();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Evaluaciones</h1>
        <p className="text-muted-foreground">
          Crea y gestiona los procesos de evaluación de desempeño.
        </p>
      </div>
      <EvaluacionList initialData={evaluaciones} />
    </div>
  );
}
