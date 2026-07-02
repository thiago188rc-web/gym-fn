/**
 * Datos semilla (seed) realistas en español rioplatense.
 * Fecha de referencia del sistema: martes 30 de junio de 2026.
 *
 * Representan "el Excel ya sincronizado": el GymDataset inicial con el que
 * arranca la app. Cuando se conecte el parser real, una sincronización
 * reemplazará este seed por los datos del Excel del dueño.
 * Los tipos viven en services/excel/models (fuente de verdad).
 */

import type {
  Actividad,
  Alumno,
  GymDataset,
  Metricas,
  PagoPendiente,
  Tarea,
} from "@/services/excel/models";

// Re-export para mantener una única superficie de importación cómoda.
export type {
  Actividad,
  Alumno,
  EstadoAlumno,
  GymDataset,
  Metricas,
  PagoPendiente,
  Tarea,
  TipoTarea,
} from "@/services/excel/models";

/** Metadatos visuales por estado (badge + etiqueta). */
export const ESTADO_META: Record<
  Alumno["estado"],
  { label: string; tone: "danger" | "warning" | "info" | "success" }
> = {
  riesgo: { label: "En riesgo", tone: "danger" },
  "por-vencer": { label: "Por vencer", tone: "warning" },
  contactado: { label: "Contactado", tone: "info" },
  "al-dia": { label: "Al día", tone: "success" },
};

/* ---- Métricas del dashboard ---- */
export const metricas: Metricas = {
  totalAlumnos: 234,
  paraContactar: 12,
  pagosPendientes: 5,
  cuotasVencidas: 8,
  recuperados: 7,
};

/* ---- Tareas de hoy (el sistema ya las priorizó) ---- */
export const tareasDeHoy: Tarea[] = [
  { id: "t1", tipo: "contactar", alumno: "Tomás Álvarez", detalle: "Hace 7 días que no viene" },
  { id: "t2", tipo: "contactar", alumno: "Camila Rodríguez", detalle: "Hace 10 días que no viene" },
  { id: "t3", tipo: "pago", alumno: "Juan Pérez", detalle: "Transferencia recibida" },
  { id: "t4", tipo: "pago", alumno: "Agustina López", detalle: "Pago en efectivo" },
  { id: "t5", tipo: "vencida", alumno: "Matías Gómez", detalle: "Vencida hace 3 días" },
  { id: "t6", tipo: "contactar", alumno: "Lucía Benítez", detalle: "Hace 6 días que no viene" },
];

/* ---- Alumnos en riesgo (ordenados por días sin venir) ---- */
export const alumnosEnRiesgo: Alumno[] = [
  { id: "a1", nombre: "Tomás Álvarez", diasSinVenir: 7, ultimaVisita: "23/06/2026", estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0123" },
  { id: "a2", nombre: "Camila Rodríguez", diasSinVenir: 10, ultimaVisita: "20/06/2026", estado: "riesgo", plan: "Trimestral", telefono: "+54 9 351 555-0145" },
  { id: "a3", nombre: "Nicolás Fernández", diasSinVenir: 14, ultimaVisita: "16/06/2026", estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0188" },
  { id: "a4", nombre: "Valentina Sosa", diasSinVenir: 17, ultimaVisita: "13/06/2026", estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0199" },
  { id: "a5", nombre: "Martín Castillo", diasSinVenir: 19, ultimaVisita: "11/06/2026", estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0211" },
];

/* ---- Seguimiento: lista completa, ya ordenada por prioridad de contacto ----
   (más días sin venir y sin contactar primero; al día al final). */
export const alumnosSeguimiento: Alumno[] = [
  {
    id: "s1", nombre: "Martín Castillo", diasSinVenir: 19, ultimaVisita: "11/06/2026",
    estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0211",
    ultimoContacto: "Sin contactar",
    nota: "Venía 4 veces por semana y cortó de golpe. Vale la pena una llamada, no sólo WhatsApp.",
  },
  {
    id: "s2", nombre: "Valentina Sosa", diasSinVenir: 17, ultimaVisita: "13/06/2026",
    estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0199",
    ultimoContacto: "Hace 9 días · WhatsApp", proximoSeguimiento: "Hoy",
    nota: "Respondió que estaba con mucho laburo. Reagendar para esta semana.",
  },
  {
    id: "s3", nombre: "Nicolás Fernández", diasSinVenir: 14, ultimaVisita: "16/06/2026",
    estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0188",
    ultimoContacto: "Sin contactar",
    nota: "Cuota al día, pero dejó de venir hace dos semanas. Preguntar si pasó algo.",
  },
  {
    id: "s4", nombre: "Camila Rodríguez", diasSinVenir: 10, ultimaVisita: "20/06/2026",
    estado: "riesgo", plan: "Trimestral", telefono: "+54 9 351 555-0145",
    ultimoContacto: "Hace 3 días · WhatsApp", proximoSeguimiento: "Mañana",
    nota: "Le interesa sumar una clase de funcional. Mandar horarios.",
  },
  {
    id: "s5", nombre: "Tomás Álvarez", diasSinVenir: 7, ultimaVisita: "23/06/2026",
    estado: "riesgo", plan: "Mensual", telefono: "+54 9 351 555-0123",
    ultimoContacto: "Sin contactar",
    nota: "Primer mes en el gimnasio. Clave acompañarlo para que no abandone.",
  },
  {
    id: "s6", nombre: "Lucía Benítez", diasSinVenir: 6, ultimaVisita: "24/06/2026",
    estado: "contactado", plan: "Mensual", telefono: "+54 9 351 555-0250",
    ultimoContacto: "Ayer · WhatsApp", proximoSeguimiento: "03/07/2026",
    nota: "Confirmó que vuelve el jueves. Hacer seguimiento si no aparece.",
  },
  {
    id: "s7", nombre: "Diego Romero", diasSinVenir: 1, ultimaVisita: "29/06/2026",
    estado: "contactado", plan: "Trimestral", telefono: "+54 9 351 555-0277",
    ultimoContacto: "Hace 4 días · WhatsApp",
    nota: "Volvió después del mensaje. Recuperado 🎉 — mantenerlo en el radar una semana más.",
  },
  {
    id: "s8", nombre: "Florencia Ruiz", diasSinVenir: 4, ultimaVisita: "26/06/2026",
    estado: "por-vencer", plan: "Mensual", telefono: "+54 9 351 555-0301",
    ultimoContacto: "Sin contactar",
    nota: "La cuota vence el 05/07. Avisar antes para que no se le pase.",
  },
  {
    id: "s9", nombre: "Juan Pérez", diasSinVenir: 0, ultimaVisita: "30/06/2026",
    estado: "al-dia", plan: "Mensual", telefono: "+54 9 351 555-0010",
    ultimoContacto: "Hace 2 horas · pago", nota: "Pago de junio registrado. Todo en orden.",
  },
  {
    id: "s10", nombre: "Agustina López", diasSinVenir: 0, ultimaVisita: "30/06/2026",
    estado: "al-dia", plan: "Trimestral", telefono: "+54 9 351 555-0022",
    nota: "Constante, viene casi todos los días. Sin acciones pendientes.",
  },
  {
    id: "s11", nombre: "Bruno Medina", diasSinVenir: 2, ultimaVisita: "28/06/2026",
    estado: "al-dia", plan: "Mensual", telefono: "+54 9 351 555-0044",
    nota: "Nuevo. Pagó matrícula. Arrancó bien.",
  },
  {
    id: "s12", nombre: "María García", diasSinVenir: 0, ultimaVisita: "30/06/2026",
    estado: "al-dia", plan: "Mensual", telefono: "+54 9 351 555-0066",
    nota: "Sin novedades.",
  },
];

/* ---- Pagos pendientes de registrar ---- */
export const pagosPendientes: PagoPendiente[] = [
  { id: "p1", alumno: "Juan Pérez", concepto: "Cuota junio", monto: 42000, metodoSugerido: "Transferencia", vencimiento: "05/06/2026" },
  { id: "p2", alumno: "Agustina López", concepto: "Cuota junio", monto: 42000, metodoSugerido: "Efectivo", vencimiento: "05/06/2026" },
  { id: "p3", alumno: "María García", concepto: "Cuota junio", monto: 38000, metodoSugerido: "Transferencia", vencimiento: "05/06/2026" },
  { id: "p4", alumno: "Bruno Medina", concepto: "Matrícula", monto: 25000, metodoSugerido: "Efectivo", vencimiento: "08/06/2026" },
  { id: "p5", alumno: "Florencia Ruiz", concepto: "Cuota junio", monto: 42000, metodoSugerido: "Transferencia", vencimiento: "05/06/2026" },
];

/* ---- Actividad reciente ---- */
export const actividadReciente: Actividad[] = [
  { id: "ac1", tipo: "pago", texto: "Pago registrado · Juan Pérez", monto: 42000, hace: "Hace 2 horas" },
  { id: "ac2", tipo: "pago", texto: "Pago registrado · María García", monto: 38000, hace: "Hace 4 horas" },
  { id: "ac3", tipo: "recuperado", texto: "Volvió al gimnasio · Diego Romero", hace: "Ayer" },
  { id: "ac4", tipo: "mensaje", texto: "WhatsApp enviado · Valentina Sosa", hace: "Ayer" },
];

/* ============================================================
   seedDataset — el GymDataset inicial que consume toda la app.
   (Se reemplaza por los datos del Excel al sincronizar.)
   ============================================================ */
export const seedDataset: GymDataset = {
  metricas,
  tareasDeHoy,
  alumnosEnRiesgo,
  seguimiento: alumnosSeguimiento,
  pagosPendientes,
  actividadReciente,
};
