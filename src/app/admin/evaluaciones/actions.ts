"use server";

import prisma from "@/lib/db";
import { requireCurrentTenant } from "@/lib/tenant";
import { revalidatePath } from "next/cache";

export async function getEvaluaciones() {
  const tenant = await requireCurrentTenant();
  
  const evaluaciones = await prisma.evaluacion.findMany({
    where: { empresaId: tenant.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          asignaciones: true,
          secciones: true,
        }
      },
      asignaciones: {
        select: {
          estado: true,
        }
      }
    }
  });

  // Calculate completion percentage for each evaluation
  const mapped = evaluaciones.map(ev => {
    const total = ev.asignaciones.length;
    const completadas = ev.asignaciones.filter(a => a.estado === "COMPLETADO").length;
    const progreso = total === 0 ? 0 : Math.round((completadas / total) * 100);
    
    return {
      ...ev,
      progreso,
      totalAsignaciones: total,
    };
  });

  return mapped;
}

export async function deleteEvaluacion(id: string) {
  const tenant = await requireCurrentTenant();
  
  try {
    // Delete in cascade: Asignaciones -> Respuestas, Secciones -> Preguntas -> Opciones
    // Prisma usually handles cascade if configured, but let's check schema.
    // Wait, the schema doesn't have onDelete: Cascade explicitly set. We should probably update the schema or do it manually.
    // Assuming schema is not updated with Cascade yet, doing it manually:
    
    const asignaciones = await prisma.asignacion.findMany({ where: { evaluacionId: id, evaluacion: { empresaId: tenant.id } } });
    const asignacionIds = asignaciones.map(a => a.id);
    
    await prisma.respuesta.deleteMany({ where: { asignacionId: { in: asignacionIds } } });
    await prisma.asignacion.deleteMany({ where: { evaluacionId: id } });
    
    const secciones = await prisma.seccion.findMany({ where: { evaluacionId: id } });
    const seccionIds = secciones.map(s => s.id);
    const preguntas = await prisma.pregunta.findMany({ where: { seccionId: { in: seccionIds } } });
    const preguntaIds = preguntas.map(p => p.id);
    
    await prisma.opcion.deleteMany({ where: { preguntaId: { in: preguntaIds } } });
    await prisma.pregunta.deleteMany({ where: { seccionId: { in: seccionIds } } });
    await prisma.seccion.deleteMany({ where: { evaluacionId: id } });
    
    await prisma.evaluacion.delete({ where: { id, empresaId: tenant.id } });
    
    revalidatePath("/admin/evaluaciones");
    return { success: true };
  } catch (error) {
    return { success: false, message: "Error al eliminar evaluación" };
  }
}

import { sendInviteEmail } from "@/lib/email";

export async function updateEstadoEvaluacion(id: string, estado: "BORRADOR" | "ACTIVA" | "CERRADA" | "ARCHIVADA") {
  const tenant = await requireCurrentTenant();
  
  try {
    const evaluacion = await prisma.evaluacion.update({
      where: { id, empresaId: tenant.id },
      data: { estado },
      include: {
        asignaciones: {
          include: {
            evaluador: true,
            evaluado: true,
          }
        }
      }
    });
    
    // If activating, send emails asynchronously
    if (estado === "ACTIVA") {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `http://${tenant.subdominio}.localhost:3000`;
      
      // Fire and forget so we don't block the UI
      Promise.all(evaluacion.asignaciones.map(a => 
        sendInviteEmail({
          to: a.evaluador.email,
          evaluadorNombre: a.evaluador.nombres,
          evaluadoNombre: `${a.evaluado.nombres} ${a.evaluado.apellidoPaterno}`,
          evaluacionNombre: evaluacion.nombre,
          link: `${baseUrl}/evaluar/${a.token}`
        })
      )).catch(err => console.error("Fallo al enviar algunos correos", err));
    }
    
    revalidatePath("/admin/evaluaciones");
    return { success: true };
  } catch (_error) {
    return { success: false, message: "Error al actualizar estado" };
  }
}

export async function getPersonasForEvaluacion() {
  const tenant = await requireCurrentTenant();
  return await prisma.persona.findMany({
    where: { empresaId: tenant.id, activa: true },
    select: { id: true, nombres: true, apellidoPaterno: true, departamento: true },
    orderBy: { apellidoPaterno: 'asc' }
  });
}

import { randomUUID } from "crypto";

export async function createEvaluacion(data: any) {
  const tenant = await requireCurrentTenant();
  
  try {
    const evaluacion = await prisma.evaluacion.create({
      data: {
        empresaId: tenant.id,
        nombre: data.nombre,
        descripcion: data.descripcion,
        fechaInicio: data.fechaInicio,
        fechaFin: data.fechaFin,
        esPlantilla: data.esPlantilla,
        estado: "BORRADOR",
        
        secciones: {
          create: data.secciones.map((s: any, sIdx: number) => ({
            nombre: s.nombre,
            descripcion: s.descripcion,
            peso: s.peso,
            esAnonima: s.esAnonima,
            orden: sIdx,
            preguntas: {
              create: s.preguntas.map((p: any, pIdx: number) => ({
                texto: p.texto,
                tipo: p.tipo,
                peso: p.peso,
                orden: pIdx,
                opciones: {
                  create: p.opciones.map((o: any, oIdx: number) => ({
                    texto: o.texto,
                    valor: o.valor,
                    esCorrecta: o.esCorrecta || false,
                    orden: oIdx
                  }))
                }
              }))
            }
          }))
        },
        
        asignaciones: {
          create: data.asignaciones.map((a: any) => ({
            evaluadoId: a.evaluadoId,
            evaluadorId: a.evaluadorId,
            perspectiva: a.perspectiva,
            token: randomUUID()
          }))
        }
      }
    });
    
    revalidatePath("/admin/evaluaciones");
    return { success: true, id: evaluacion.id };
  } catch (error) {
    console.error("Error creating evaluacion:", error);
    return { success: false, message: "Error al crear la evaluación" };
  }
}

export async function getEvaluacionById(id: string) {
  const tenant = await requireCurrentTenant();
  return await prisma.evaluacion.findUnique({
    where: { id, empresaId: tenant.id },
    include: {
      secciones: {
        include: {
          preguntas: {
            include: {
              opciones: true
            },
            orderBy: { orden: 'asc' }
          }
        },
        orderBy: { orden: 'asc' }
      },
      asignaciones: {
        include: {
          evaluado: true,
          evaluador: true
        }
      }
    }
  });
}
