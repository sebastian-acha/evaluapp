import { WizardContainer } from "./wizard";

export default function NuevaEvaluacionPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nueva Evaluación</h1>
        <p className="text-muted-foreground">
          Sigue los pasos para configurar tu proceso de evaluación.
        </p>
      </div>
      <WizardContainer />
    </div>
  );
}
