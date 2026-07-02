/**
 * Adapter del formato "sistema de gestión" (planilla de Diego).
 * Lee las hojas DATOS_USUARIOS (padrón) y PAGOS_USUARIOS (historial de pagos)
 * y construye el GymDataset. La señal de riesgo es la CUOTA VENCIDA:
 * días transcurridos desde el último pago de cada socio activo.
 *
 * Fecha de referencia del sistema: 30/06/2026 (cierre de junio) → si un socio
 * activo no pagó en los últimos ~30 días, su cuota está vencida.
 */

import type {
  Actividad,
  Alumno,
  GymDataset,
  PagoPendiente,
  Tarea,
} from "@/services/excel/models";
import type { RawRow } from "@/services/excel/types";
import { aFecha, diasDesde, formatearFecha, normalizar } from "./index";

/** ¿La planilla es el sistema de gestión? (tiene la hoja de padrón). */
export function esFormatoGestion(hojas: Record<string, RawRow[]>): boolean {
  return Object.keys(hojas).some((h) => normalizar(h).includes("datos_usuarios"));
}

/** Busca una hoja por nombre priorizando coincidencia EXACTA, para no agarrar
 *  variantes auxiliares (AUX_PAGOS_USUARIOS, BORRAR_PAGOS_USUARIOS, PAGOS_MES…). */
function hoja(hojas: Record<string, RawRow[]>, nombre: string): RawRow[] {
  const t = normalizar(nombre);
  const nombres = Object.keys(hojas);
  const elegido =
    nombres.find((h) => normalizar(h) === t) ??
    nombres.find((h) => normalizar(h).startsWith(t)) ??
    nombres.find((h) => normalizar(h).includes(t));
  return elegido ? hojas[elegido] : [];
}

/** Busca la clave (encabezado) que contiene alguna de las palabras dadas. */
function clave(keys: string[], ...palabras: string[]): string | undefined {
  const ps = palabras.map(normalizar);
  return keys.find((k) => ps.some((p) => normalizar(k).includes(p)));
}

function str(v: unknown): string {
  return v == null ? "" : String(v).trim();
}

function importe(v: unknown): number {
  const n = Number(str(v).replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/** Modo de pago del Excel → método de nuestro modelo. */
function metodo(modo: string): "Efectivo" | "Transferencia" {
  return normalizar(modo).includes("efectivo") ? "Efectivo" : "Transferencia";
}

interface UltimoPago {
  fecha: Date;
  importe: number;
  modo: string;
}

export function construirDatasetGestion(hojas: Record<string, RawRow[]>): GymDataset {
  const datos = hoja(hojas, "datos_usuarios");
  const pagos = hoja(hojas, "pagos_usuarios");
  const historial = hoja(hojas, "historial_estados");

  /* ---- 1. Último pago por DNI ---- */
  const kp = Object.keys(pagos[0] ?? {});
  const pDni = clave(kp, "dni");
  const pImp = clave(kp, "importe");
  const pFecha = clave(kp, "fecha de pago", "fecha pago");
  const pModo = clave(kp, "modo");

  const ultimoPago = new Map<string, UltimoPago>();
  const pagosOrdenados: { dni: string; nombre: string; fecha: Date; importe: number }[] = [];
  const pNom = clave(kp, "apellido", "nombre");

  for (const row of pagos) {
    const dni = str(pDni && row[pDni]);
    const fecha = aFecha(pFecha ? row[pFecha] : null);
    if (!dni || !fecha) continue;
    const imp = importe(pImp ? row[pImp] : 0);
    const modo = str(pModo && row[pModo]);
    const prev = ultimoPago.get(dni);
    if (!prev || fecha > prev.fecha) ultimoPago.set(dni, { fecha, importe: imp, modo });
    pagosOrdenados.push({ dni, nombre: str(pNom && row[pNom]), fecha, importe: imp });
  }

  /* ---- 2. Socios activos → alumnos (riesgo por cuota vencida) ---- */
  const kd = Object.keys(datos[0] ?? {});
  const dDni = clave(kd, "dni");
  const dNombre = clave(kd, "apellido", "nombre");
  const dTel = clave(kd, "telefono", "tel", "celular");
  const dEstado = clave(kd, "estado");
  const dFrec = clave(kd, "frecuencia");

  const alumnos: Alumno[] = [];
  for (let i = 0; i < datos.length; i++) {
    const row = datos[i];
    const nombre = str(dNombre && row[dNombre]);
    if (!nombre) continue;
    const estadoTxt = normalizar(str(dEstado && row[dEstado]));
    if (estadoTxt.includes("baja")) continue; // los dados de baja van a Bajas, no al panel

    const dni = str(dDni && row[dDni]);
    const pago = ultimoPago.get(dni);
    const diasSinPagar = pago ? diasDesde(pago.fecha) : 999;
    const atraso = pago ? Math.max(0, diasSinPagar - 30) : 60;

    const estado =
      atraso === 0 ? "al-dia" : atraso <= 15 ? "por-vencer" : "riesgo";

    const detalle = !pago
      ? "Sin pagos registrados"
      : estado === "al-dia"
        ? `Cuota al día · pagó el ${formatearFecha(pago.fecha)}`
        : estado === "por-vencer"
          ? `Cuota por vencer · ${atraso} días de atraso`
          : `Cuota vencida hace ${atraso} días`;

    const frecuencia = str(dFrec && row[dFrec]);
    alumnos.push({
      id: `u-${dni || i}`,
      nombre,
      diasSinVenir: atraso,
      ultimaVisita: pago ? formatearFecha(pago.fecha) : "—",
      estado,
      plan: frecuencia && !normalizar(frecuencia).includes("sin registro") ? frecuencia : "Cuota mensual",
      telefono: str(dTel && row[dTel]),
      detalle,
      unidadDias: "de atraso",
      ultimoContacto: pago
        ? `Último pago: ${formatearFecha(pago.fecha)} · $${pago.importe.toLocaleString("es-AR")}`
        : "Sin pagos registrados",
    });
  }

  const porPrioridad = [...alumnos].sort((a, b) => b.diasSinVenir - a.diasSinVenir);
  const enRiesgo = porPrioridad.filter((a) => a.estado === "riesgo");
  const porVencer = alumnos.filter((a) => a.estado === "por-vencer");

  /* ---- 3. Tareas de hoy: contactar a los de cuota vencida ---- */
  const tareasDeHoy: Tarea[] = enRiesgo.slice(0, 6).map((a) => ({
    id: `t-${a.id}`,
    tipo: "contactar",
    alumno: a.nombre,
    detalle: a.detalle ?? "Cuota vencida",
  }));

  /* ---- 4. Pagos pendientes de cobrar/registrar ---- */
  const pagosPendientes: PagoPendiente[] = [...enRiesgo, ...porVencer].slice(0, 8).map((a, i) => {
    const p = ultimoPago.get(a.id.replace(/^u-/, ""));
    return {
      id: `pp-${i}`,
      alumno: a.nombre,
      concepto: "Cuota junio",
      monto: p?.importe || 45000,
      metodoSugerido: metodo(p?.modo ?? ""),
      vencimiento: "05/06/2026",
    };
  });

  /* ---- 5. Actividad reciente: últimos pagos registrados ---- */
  const actividadReciente: Actividad[] = pagosOrdenados
    .sort((a, b) => b.fecha.getTime() - a.fecha.getTime())
    .slice(0, 4)
    .map((p, i) => ({
      id: `ac-${i}`,
      tipo: "pago",
      texto: `Pago registrado · ${p.nombre}`,
      monto: p.importe,
      hace: formatearFecha(p.fecha),
    }));

  /* ---- 6. Recuperados este mes: bajas que volvieron (HISTORIAL_ESTADOS) ---- */
  const kh = Object.keys(historial[0] ?? {});
  const hAnt = clave(kh, "anterior");
  const hNue = clave(kh, "nuevo");
  const hFecha = clave(kh, "fecha_cambio", "fecha cambio", "fecha");
  const recuperados = historial.filter((r) => {
    const ant = normalizar(str(hAnt && r[hAnt]));
    const nue = normalizar(str(hNue && r[hNue]));
    if (!(ant.includes("baja") && nue.includes("alta"))) return false;
    // sólo los del mes de referencia (junio 2026). La fecha viene "dd/mm/aaaa hh:mm:ss".
    const f = aFecha(str(hFecha && r[hFecha]).split(" ")[0]);
    return !!f && f.getMonth() === 5 && f.getFullYear() === 2026;
  }).length;

  return {
    metricas: {
      totalAlumnos: alumnos.length,
      paraContactar: enRiesgo.length,
      pagosPendientes: pagosPendientes.length,
      cuotasVencidas: enRiesgo.length,
      recuperados,
    },
    tareasDeHoy,
    alumnosEnRiesgo: enRiesgo.slice(0, 5),
    seguimiento: porPrioridad,
    pagosPendientes,
    actividadReciente,
  };
}
