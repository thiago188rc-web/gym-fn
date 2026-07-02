/**
 * Adapter del formato "control de cuota" (planilla convencional de respaldo).
 * Una hoja por mes (ENERO…DICIEMBRE) donde cada fila es un pago del mes:
 *   NOMBRE Y APELLIDO · PAGO (fecha) · DIAS (frecuencia) · VALOR (importe)
 * más una hoja DEJARON con los que se dieron de baja.
 *
 * Señal de riesgo (cuota vencida): socio que pagó el mes anterior pero NO el
 * mes actual (referencia del sistema: junio 2026).
 */

import type {
  Actividad,
  Alumno,
  EstadoAlumno,
  GymDataset,
  PagoPendiente,
  Tarea,
} from "@/services/excel/models";
import type { RawRow } from "@/services/excel/types";
import { aFecha, diasDesde, normalizar } from "./index";

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** Mes de referencia del sistema (junio 2026 = índice 5). */
const MES_REF = 5;
const ANIO = 2026;

function str(v: unknown): string {
  return v == null ? "" : String(v).trim();
}
function importe(v: unknown): number {
  const n = Number(str(v).replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}
function clave(keys: string[], ...palabras: string[]): string | undefined {
  const ps = palabras.map(normalizar);
  return keys.find((k) => ps.some((p) => normalizar(k).includes(p)));
}
function mesIndice(nombreHoja: string): number {
  return MESES.indexOf(normalizar(nombreHoja));
}
function diaDe(cell: unknown): number {
  const d = aFecha(cell);
  return d ? d.getDate() : 1;
}
function frecuencia(dias: string): string {
  const n = dias.replace(/[^\d]/g, "");
  return n ? `${n}x semana` : "Cuota mensual";
}

/** ¿La planilla es el control de cuota mensual? (hojas por mes + valores). */
export function esFormatoCuotas(hojas: Record<string, RawRow[]>): boolean {
  const nombres = Object.keys(hojas);
  const hojaMes = nombres.find((h) => MESES.includes(normalizar(h)));
  if (!hojaMes) return false;
  const tieneDejaron = nombres.some((h) => normalizar(h).includes("dejaron"));
  const keys = Object.keys(hojas[hojaMes][0] ?? {});
  const tieneValor = !!clave(keys, "valor") && !!clave(keys, "nombre");
  return tieneDejaron || tieneValor;
}

interface Socio {
  nombre: string;
  ultimoMes: number;
  fecha: Date;
  valor: number;
  dias: string;
}

export function construirDatasetCuotas(hojas: Record<string, RawRow[]>): GymDataset {
  /* ---- 1. Último pago por socio, recorriendo todas las hojas de mes ---- */
  const socios = new Map<string, Socio>();

  for (const nombreHoja of Object.keys(hojas)) {
    const mi = mesIndice(nombreHoja);
    if (mi < 0) continue; // no es una hoja de mes (DEJARON, etc.)
    const filas = hojas[nombreHoja];
    if (!filas.length) continue;

    const keys = Object.keys(filas[0]);
    const kNom = clave(keys, "nombre y apellido", "nombre");
    const kPago = clave(keys, "pago");
    const kValor = clave(keys, "valor");
    const kDias = clave(keys, "dias");

    for (const f of filas) {
      const nombre = str(kNom && f[kNom]);
      if (!nombre || !nombre.includes(",")) continue; // socios: "APELLIDO, NOMBRE"
      const k = normalizar(nombre);
      const prev = socios.get(k);
      if (!prev || mi >= prev.ultimoMes) {
        socios.set(k, {
          nombre,
          ultimoMes: mi,
          fecha: new Date(ANIO, mi, kPago ? diaDe(f[kPago]) : 1),
          valor: importe(kValor && f[kValor]),
          dias: str(kDias && f[kDias]),
        });
      }
    }
  }

  /* ---- 2. Set de bajas (hoja DEJARON) ---- */
  const dejaron = new Set<string>();
  const hojaDejaron = Object.keys(hojas).find((h) => normalizar(h).includes("dejaron"));
  if (hojaDejaron) {
    for (const fila of hojas[hojaDejaron]) {
      for (const v of Object.values(fila)) {
        const s = str(v);
        if (s.includes(",") && /[a-zA-Z]/.test(s)) dejaron.add(normalizar(s));
      }
    }
  }

  /* ---- 3. Socios activos → alumnos (riesgo = no pagó el mes actual) ---- */
  const alumnos: Alumno[] = [];
  for (const s of socios.values()) {
    if (s.ultimoMes < MES_REF - 1) continue; // sólo activos recientes (mes anterior/actual)
    const alDia = s.ultimoMes >= MES_REF;
    if (!alDia && dejaron.has(normalizar(s.nombre))) continue; // se fue y no renovó → baja

    const atraso = Math.max(0, diasDesde(s.fecha) - 30);
    const estado: EstadoAlumno =
      atraso === 0 ? "al-dia" : atraso <= 15 ? "por-vencer" : "riesgo";

    const p = (n: number) => String(n).padStart(2, "0");
    const fechaTxt = `${p(s.fecha.getDate())}/${p(s.ultimoMes + 1)}/${ANIO}`;
    const mesNom = MESES[s.ultimoMes];

    alumnos.push({
      id: `c-${normalizar(s.nombre).replace(/[^a-z]/g, "").slice(0, 16)}`,
      nombre: s.nombre,
      diasSinVenir: atraso,
      ultimaVisita: fechaTxt,
      estado,
      plan: frecuencia(s.dias),
      telefono: "",
      detalle:
        estado === "al-dia"
          ? `Cuota al día · pagó en ${mesNom}`
          : `Cuota vencida · último pago en ${mesNom}`,
      unidadDias: "de atraso",
      ultimoContacto: `Último pago: ${fechaTxt} · $${s.valor.toLocaleString("es-AR")}`,
    });
  }

  const porPrioridad = [...alumnos].sort((a, b) => b.diasSinVenir - a.diasSinVenir);
  const enRiesgo = porPrioridad.filter((a) => a.estado === "riesgo");
  const porVencer = alumnos.filter((a) => a.estado === "por-vencer");

  /* ---- 4. Tareas de hoy ---- */
  const tareasDeHoy: Tarea[] = enRiesgo.slice(0, 6).map((a) => ({
    id: `t-${a.id}`,
    tipo: "contactar",
    alumno: a.nombre,
    detalle: a.detalle ?? "Cuota vencida",
  }));

  /* ---- 5. Pagos pendientes de cobrar ---- */
  const pagosPendientes: PagoPendiente[] = [...enRiesgo, ...porVencer].slice(0, 8).map((a, i) => ({
    id: `pp-${i}`,
    alumno: a.nombre,
    concepto: `Cuota ${MESES[MES_REF]}`,
    monto: 50000,
    metodoSugerido: "Efectivo",
    vencimiento: "05/06/2026",
  }));

  /* ---- 6. Actividad reciente: los pagos más recientes ---- */
  const actividadReciente: Actividad[] = [...socios.values()]
    .sort((a, b) => b.fecha.getTime() - a.fecha.getTime())
    .slice(0, 4)
    .map((s, i) => ({
      id: `ac-${i}`,
      tipo: "pago",
      texto: `Pago registrado · ${s.nombre}`,
      monto: s.valor,
      hace: `${String(s.fecha.getDate()).padStart(2, "0")}/${String(s.ultimoMes + 1).padStart(2, "0")}/${ANIO}`,
    }));

  return {
    metricas: {
      totalAlumnos: alumnos.length,
      paraContactar: enRiesgo.length,
      pagosPendientes: pagosPendientes.length,
      cuotasVencidas: enRiesgo.length,
      recuperados: 0,
    },
    tareasDeHoy,
    alumnosEnRiesgo: enRiesgo.slice(0, 5),
    seguimiento: porPrioridad,
    pagosPendientes,
    actividadReciente,
  };
}
