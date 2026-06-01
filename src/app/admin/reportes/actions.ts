"use server";

import prisma from "@/lib/db";
import { requireCurrentTenant } from "@/lib/tenant";

export async function getEvaluacionesForReports() {
  const tenant = await requireCurrentTenant();
  return prisma.evaluacion.findMany({
    where: { 
      empresaId: tenant.id,
      estado: { in: ["CERRADA", "ARCHIVADA"] } // Solo mostramos reportes de evaluaciones terminadas
    },
    select: { id: true, nombre: true },
    orderBy: { createdAt: "desc" }
  });
}

export async function getPersonasEvaluadas(evaluacionId: string) {
  const tenant = await requireCurrentTenant();
  
  // Obtenemos a los que fueron evaluados en esta evaluacion
  const asignaciones = await prisma.asignacion.findMany({
    where: { 
      evaluacionId,
      evaluacion: { empresaId: tenant.id }
    },
    select: {
      evaluado: {
        select: { id: true, nombres: true, apellidoPaterno: true, cargo: true, departamento: true }
      }
    },
    distinct: ["evaluadoId"]
  });
  
  return asignaciones.map(a => a.evaluado);
}

export async function getReportePersona(evaluacionId: string, personaId: string) {
  const tenant = await requireCurrentTenant();
  
  const evaluacion = await prisma.evaluacion.findUnique({
    where: { id: evaluacionId, empresaId: tenant.id },
    include: {
      secciones: {
        include: {
          preguntas: true
        }
      },
      asignaciones: {
        where: { evaluadoId: personaId, estado: "COMPLETADO" },
        include: {
          respuestas: {
            include: {
              pregunta: true
            }
          }
        }
      }
    }
  });

  if (!evaluacion) return null;

  // Calculamos promedios
  // 1. Por Perspectiva (Autoevaluación vs Pares vs Jefes)
  // 2. Por Sección (Radar chart)
  
  // Agrupar respuestas válidas (numéricas)
  const respuestasValidas = evaluacion.asignaciones.flatMap(a => 
    a.respuestas
      .filter(r => r.valorNumerico !== null)
      .map(r => ({ ...r, perspectiva: a.perspectiva, pesoPregunta: evaluacion.secciones.find(s => s.id === r.pregunta.seccionId)?.preguntas.find(p=>p.id===r.preguntaId)?.peso || 1 }))
  );

  // Radar Data: Promedio por sección considerando todas las perspectivas combinadas
  const radarData = evaluacion.secciones.map(sec => {
    const respuestasSeccion = respuestasValidas.filter(r => 
      sec.preguntas.some(p => p.id === r.preguntaId)
    );
    
    let sum = 0;
    let count = 0;
    respuestasSeccion.forEach(r => {
      sum += (r.valorNumerico || 0);
      count++;
    });
    
    return {
      subject: sec.nombre,
      A: count > 0 ? Number((sum / count).toFixed(1)) : 0,
      fullMark: 5 // Asumiendo escala de 1 a 5
    };
  });

  // Bar Data: Promedio por perspectiva
  const perspectivasSet = new Set(respuestasValidas.map(r => r.perspectiva));
  const barData = Array.from(perspectivasSet).map(pers => {
    const resPers = respuestasValidas.filter(r => r.perspectiva === pers);
    let sum = 0;
    let count = 0;
    resPers.forEach(r => { sum += (r.valorNumerico || 0); count++; });
    return {
      name: pers,
      score: count > 0 ? Number((sum / count).toFixed(1)) : 0
    };
  });

  // Score Global Ponderado
  // (Promedio de cada seccion * peso seccion) / Suma de pesos
  let totalScoreSum = 0;
  let totalWeight = 0;
  
  evaluacion.secciones.forEach(sec => {
    const respuestasSeccion = respuestasValidas.filter(r => 
      sec.preguntas.some(p => p.id === r.preguntaId)
    );
    if (respuestasSeccion.length > 0) {
      const promSec = respuestasSeccion.reduce((acc, r) => acc + (r.valorNumerico || 0), 0) / respuestasSeccion.length;
      totalScoreSum += (promSec * sec.peso);
      totalWeight += sec.peso;
    }
  });
  
  const scoreGlobal = totalWeight > 0 ? Number((totalScoreSum / totalWeight).toFixed(1)) : 0;

  return {
    radarData,
    barData,
    scoreGlobal,
    secciones: evaluacion.secciones.map(s => ({ id: s.id, nombre: s.nombre, peso: s.peso })),
    totalRespuestas: evaluacion.asignaciones.length
  };
}
