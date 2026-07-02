/**
 * Modelos de dominio — la fuente de verdad de las entidades del sistema.
 * Todo el resto de la app (pantallas, store, adaptadores) tipa contra esto.
 * El Excel se traduce a estos modelos a través de los adaptadores.
 */

export type EstadoAlumno = "riesgo" | "al-dia" | "contactado" | "por-vencer";

export interface Alumno {
  id: string;
  nombre: string;
  diasSinVenir: number;
  ultimaVisita: string; // dd/mm/aaaa
  estado: EstadoAlumno;
  plan: string;
  telefono: string;
  nota?: string;
  ultimoContacto?: string;
  proximoSeguimiento?: string;
  /** Línea de estado lista para mostrar (ej "Cuota vencida hace 12 días").
   *  Si está, las pantallas la usan en vez del texto por defecto de asistencia. */
  detalle?: string;
  /** Unidad del número grande de días (ej "sin venir" | "de atraso"). */
  unidadDias?: string;
}

export interface PagoPendiente {
  id: string;
  alumno: string;
  concepto: string;
  monto: number;
  metodoSugerido: "Efectivo" | "Transferencia";
  vencimiento: string;
}

export type TipoTarea = "contactar" | "pago" | "vencida";

export interface Tarea {
  id: string;
  tipo: TipoTarea;
  alumno: string;
  detalle: string;
}

export interface Actividad {
  id: string;
  tipo: "pago" | "recuperado" | "mensaje" | "baja";
  texto: string;
  monto?: number;
  hace: string;
}

export interface Metricas {
  /** Total de alumnos del padrón (lo que reporta una importación completa). */
  totalAlumnos: number;
  paraContactar: number;
  pagosPendientes: number;
  cuotasVencidas: number;
  recuperados: number;
}

/**
 * GymDataset — el agregado que alimenta TODA la aplicación.
 * Una sincronización de Excel produce un objeto de esta forma y el store
 * lo distribuye a Dashboard, Seguimiento, Pagos, Bajas, Alertas y Métricas.
 */
export interface GymDataset {
  metricas: Metricas;
  tareasDeHoy: Tarea[];
  alumnosEnRiesgo: Alumno[];
  seguimiento: Alumno[];
  pagosPendientes: PagoPendiente[];
  actividadReciente: Actividad[];
}
