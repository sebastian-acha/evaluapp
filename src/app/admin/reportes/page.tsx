import { getEvaluacionesForReports } from "./actions";
import { ReportClient } from "./report-client";

export default async function ReportesPage() {
  const evaluaciones = await getEvaluacionesForReports();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reportes y Resultados</h1>
        <p className="text-muted-foreground">
          Visualiza los resultados de las evaluaciones finalizadas.
        </p>
      </div>

      <ReportClient evaluaciones={evaluaciones} />
    </div>
  );
}
