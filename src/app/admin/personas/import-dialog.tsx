"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { importPersonas } from "./actions";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setLoading(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data;
        
        try {
          const res = await importPersonas(data as Record<string, unknown>[]);
          
          if (res.success) {
            toast.success(`Importación completada: ${res.successCount} exitosos, ${res.errorCount} errores`);
            onOpenChange(false);
            setFile(null);
          } else {
            toast.error("Error al importar");
          }
        } catch (error) {
          toast.error("Ocurrió un error en el servidor");
        } finally {
          setLoading(false);
        }
      },
      error: (_error) => {
        toast.error(`Error al leer archivo`);
        setLoading(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importar Personas</DialogTitle>
          <DialogDescription>
            Sube un archivo CSV con las columnas: nombres, apellidoPaterno, apellidoMaterno, rut, cargo, departamento, email.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 flex flex-col items-center justify-center text-center">
            <UploadCloud className="h-10 w-10 text-muted-foreground mb-4" />
            <Input 
              type="file" 
              accept=".csv" 
              onChange={handleFileChange}
              className="max-w-xs"
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleImport} disabled={!file || loading}>
              {loading ? "Procesando..." : "Importar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
