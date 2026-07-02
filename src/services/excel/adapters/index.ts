/**
 * Adaptadores — traducen filas crudas del Excel a modelos de dominio.
 * Funciones puras y testeables: no tocan UI ni SheetJS.
 * ExcelSyncService las usa para construir el GymDataset a partir de las filas.
 */

import type {
  Actividad,
  Alumno,
  EstadoAlumno,
  GymDataset,
  Tarea,
} from "@/services/excel/models";
import type { ColumnMap, RawRow } from "@/services/excel/types";

/** Fecha de referencia del sistema (coincide con el header: martes 30/06/2026). */
const REF = new Date(2026, 5, 30);

/* ------------------------------------------------------------------ *
 * Detección tolerante de columnas
 * ------------------------------------------------------------------ */

/** Palabras clave por campo — así funciona con distintos nombres de columna. */
const CLAVES: Record<keyof ColumnMap, string[]> = {
  nombre: ["nombre", "alumno", "socio", "apellido"],
  ultimaVisita: ["última visita", "ultima visita", "última asistencia", "ultima asistencia", "asistencia", "fecha"],
  plan: ["plan", "cuota", "membres", "abono"],
  telefono: ["teléfono", "telefono", "celular", "whatsapp", "tel", "cel"],
  estado: ["estado", "situación", "situacion"],
};

export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Encuentra el encabezado que mejor matchea alguna palabra clave. */
function encontrarColumna(headers: string[], claves: string[]): string | undefined {
  const norm = claves.map(normalizar);
  return headers.find((h) => norm.some((c) => normalizar(h).includes(c)));
}

/** Deriva el mapa de columnas leyendo los encabezados reales del Excel. */
export function detectarColumnas(headers: string[]): ColumnMap {
  return {
    nombre: encontrarColumna(headers, CLAVES.nombre) ?? headers[0] ?? "Nombre",
    ultimaVisita: encontrarColumna(headers, CLAVES.ultimaVisita) ?? "Última visita",
    plan: encontrarColumna(headers, CLAVES.plan) ?? "Plan",
    telefono: encontrarColumna(headers, CLAVES.telefono) ?? "Teléfono",
    estado: encontrarColumna(headers, CLAVES.estado),
  };
}

/* ------------------------------------------------------------------ *
 * Normalización de valores
 * ------------------------------------------------------------------ */

function texto(row: RawRow, col: string | undefined): string {
  if (!col) return "";
  const v = row[col];
  if (v == null) return "";
  if (v instanceof Date) return formatearFecha(v);
  return String(v).trim();
}

export function formatearFecha(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Convierte cualquier valor de celda de fecha a un Date. */
export function aFecha(v: unknown): Date | null {
  if (v instanceof Date) return v;
  if (typeof v === "number") {
    // Serial de Excel (base 1899-12-30).
    return new Date(Date.UTC(1899, 11, 30) + v * 86_400_000);
  }
  if (typeof v === "string") {
    const dmy = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (dmy) {
      const y = Number(dmy[3].length === 2 ? "20" + dmy[3] : dmy[3]);
      return new Date(y, Number(dmy[2]) - 1, Number(dmy[1]));
    }
    const iso = Date.parse(v);
    if (!Number.isNaN(iso)) return new Date(iso);
  }
  return null;
}

/** Días desde una fecha (Date o valor de celda) hasta la fecha de referencia. */
export function diasDesde(v: unknown): number {
  const d = aFecha(v);
  if (!d) return 0;
  const diff = Math.floor((REF.getTime() - d.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

/** Deriva el estado a partir de los días sin venir (si el Excel no lo trae). */
export function estadoPorDias(dias: number): EstadoAlumno {
  if (dias >= 7) return "riesgo";
  if (dias >= 4) return "por-vencer";
  if (dias === 0) return "al-dia";
  return "contactado";
}

/* ------------------------------------------------------------------ *
 * Fila → Alumno
 * ------------------------------------------------------------------ */

export function rowToAlumno(row: RawRow, mapa: ColumnMap, i: number): Alumno {
  const rawFecha = mapa.ultimaVisita ? row[mapa.ultimaVisita] : null;
  const dias = diasDesde(rawFecha);
  const ultimaVisita = texto(row, mapa.ultimaVisita) || formatearFecha(REF);

  const estadoCrudo = normalizar(texto(row, mapa.estado));
  const estado: EstadoAlumno =
    (["riesgo", "al-dia", "contactado", "por-vencer"] as const).find((e) =>
      estadoCrudo.includes(normalizar(e.replace("-", " "))),
    ) ?? estadoPorDias(dias);

  return {
    id: `xl-${i}`,
    nombre: texto(row, mapa.nombre) || "Sin nombre",
    ultimaVisita,
    diasSinVenir: dias,
    estado,
    plan: texto(row, mapa.plan) || "Mensual",
    telefono: texto(row, mapa.telefono),
  };
}

/* ------------------------------------------------------------------ *
 * Filas → GymDataset completo
 * ------------------------------------------------------------------ */

export function construirDataset(filas: RawRow[]): GymDataset {
  const headers = filas.length ? Object.keys(filas[0]) : [];
  const mapa = detectarColumnas(headers);

  const alumnos = filas
    .map((f, i) => rowToAlumno(f, mapa, i))
    .filter((a) => a.nombre !== "Sin nombre" || a.telefono);

  const porPrioridad = [...alumnos].sort((a, b) => b.diasSinVenir - a.diasSinVenir);
  const enRiesgo = porPrioridad.filter((a) => a.estado === "riesgo");
  const porVencer = alumnos.filter((a) => a.estado === "por-vencer");
  const recuperados = alumnos.filter((a) => a.estado === "contactado" && a.diasSinVenir <= 2);

  // Tareas de hoy: contactar a los de mayor riesgo primero.
  const tareasDeHoy: Tarea[] = enRiesgo.slice(0, 6).map((a) => ({
    id: `t-${a.id}`,
    tipo: "contactar",
    alumno: a.nombre,
    detalle: `Hace ${a.diasSinVenir} días que no viene`,
  }));

  // Actividad: dejamos registrada la propia sincronización.
  const actividadReciente: Actividad[] = [
    {
      id: "sync-log",
      tipo: "recuperado",
      texto: `Sincronización · ${alumnos.length} alumnos importados`,
      hace: "Recién",
    },
  ];

  return {
    metricas: {
      totalAlumnos: alumnos.length,
      paraContactar: enRiesgo.length,
      pagosPendientes: porVencer.length,
      cuotasVencidas: porVencer.length,
      recuperados: recuperados.length,
    },
    tareasDeHoy,
    alumnosEnRiesgo: enRiesgo.slice(0, 5),
    seguimiento: porPrioridad,
    pagosPendientes: [],
    actividadReciente,
  };
}
