"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload, Search, MoreHorizontal, Check, X } from "lucide-react";
import { Persona } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { togglePersonaActive } from "./actions";
import { PersonaDialog } from "./persona-dialog";
import { ImportDialog } from "./import-dialog";
import { toast } from "sonner";

interface PersonaClientProps {
  initialData: Persona[];
  departamentos: string[];
  searchQuery: string;
  selectedDepto: string;
}

export function PersonaClient({ initialData, departamentos, searchQuery, selectedDepto }: PersonaClientProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);

  const handleSearch = (value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (value) params.set("q", value);
    else params.delete("q");
    router.push(`/admin/personas?${params.toString()}`);
  };

  const handleDeptoChange = (value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (value && value !== "Todos") params.set("depto", value);
    else params.delete("depto");
    router.push(`/admin/personas?${params.toString()}`);
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    const res = await togglePersonaActive(id, !currentStatus);
    if (res.success) {
      toast.success(`Estado actualizado correctamente`);
    } else {
      toast.error("Error al actualizar el estado");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 gap-2">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, RUT, email..."
              className="pl-8"
              defaultValue={searchQuery}
              onChange={(e) => {
                const timer = setTimeout(() => handleSearch(e.target.value), 500);
                return () => clearTimeout(timer);
              }}
            />
          </div>
          <Select defaultValue={selectedDepto} onValueChange={handleDeptoChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Departamento" />
            </SelectTrigger>
            <SelectContent>
              {departamentos.map(d => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsImportOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Importar
          </Button>
          <Button onClick={() => { setEditingPersona(null); setIsDialogOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Persona
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>RUT</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                  No se encontraron resultados
                </TableCell>
              </TableRow>
            ) : (
              initialData.map((persona) => (
                <TableRow key={persona.id}>
                  <TableCell className="font-medium">
                    {persona.nombres} {persona.apellidoPaterno} {persona.apellidoMaterno}
                  </TableCell>
                  <TableCell>{persona.rut}</TableCell>
                  <TableCell>{persona.cargo}</TableCell>
                  <TableCell>{persona.departamento}</TableCell>
                  <TableCell>{persona.email}</TableCell>
                  <TableCell>
                    {persona.activa ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <Check className="mr-1 h-3 w-3" /> Activo
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        <X className="mr-1 h-3 w-3" /> Inactivo
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setEditingPersona(persona); setIsDialogOpen(true); }}>
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleActive(persona.id, persona.activa)}>
                          {persona.activa ? "Desactivar" : "Activar"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PersonaDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        persona={editingPersona} 
      />
      <ImportDialog 
        open={isImportOpen} 
        onOpenChange={setIsImportOpen} 
      />
    </div>
  );
}
