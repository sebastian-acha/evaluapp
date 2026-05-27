"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getAsignacionByToken(token: string) {
  const asignacion = await prisma.asignacion.findUnique({
    where: { token },
    include: {
      evaluador: true,
      evaluado: true,
      respuestas: true,
      evaluacion: {
        include: {
          secciones: {
            orderBy: { orden: "asc" },
            include: {
              preguntas: {
                orderBy: { orden: "asc" },
                include: {
                  opciones: {
                    orderBy: { orden: "asc" },
                  }
                }
              }
            }
          }
        }
      }
    }
  });

  return asignacion;
}

export async function saveRespuesta(
  asignacionId: string, 
  preguntaId: string, 
  data: { opcionId?: string; textoLibre?: string; valorNumerico?: number }
) {
  try {
    // Check if the assignment is still open
    const asignacion = await prisma.asignacion.findUnique({
      where: { id: asignacionId },
      include: { evaluacion: true }
    });

    if (!asignacion || asignacion.evaluacion.estado !== "ACTIVA") {
      return { success: false, message: "La evaluación no está activa" };
    }

    // Upsert the response
    const existingRespuesta = await prisma.respuesta.findFirst({
      where: { asignacionId, preguntaId }
    });

    if (existingRespuesta) {
      await prisma.respuesta.update({
        where: { id: existingRespuesta.id },
        data: {
          opcionId: data.opcionId || null,
          textoLibre: data.textoLibre || null,
          valorNumerico: data.valorNumerico || null,
        }
      });
    } else {
      await prisma.respuesta.create({
        data: {
          asignacionId,
          preguntaId,
          opcionId: data.opcionId,
          textoLibre: data.textoLibre,
          valorNumerico: data.valorNumerico,
        }
      });
    }

    // Update assignment status to EN_CURSO if it was PENDIENTE
    if (asignacion.estado === "PENDIENTE") {
      await prisma.asignacion.update({
        where: { id: asignacionId },
        data: { estado: "EN_CURSO" }
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error saving respuesta:", error);
    return { success: false, message: "Error al guardar respuesta" };
  }
}

export async function completeEvaluacion(asignacionId: string) {
  try {
    await prisma.asignacion.update({
      where: { id: asignacionId },
      data: {
        estado: "COMPLETADO",
        completadoEn: new Date(),
      }
    });
    
    // We should send a confirmation email here
    
    return { success: true };
  } catch (error) {
    return { success: false, message: "Error al finalizar evaluación" };
  }
}
