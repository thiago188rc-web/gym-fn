/**
 * Interfaces del proceso de sincronización con Excel.
 * Describen el contrato entre la UI (pantalla Sincronización), el store
 * y el servicio, sin acoplarse a ninguna librería concreta.
 */

import type { GymDataset } from "@/services/excel/models";

/** Estado del ciclo de vida de una sincronización. */
export type SyncStatus = "idle" | "subiendo" | "procesando" | "exito" | "error";

/** Fases del progreso, para mostrar mensajes y barra de avance. */
export type SyncFase = "subiendo" | "leyendo" | "procesando" | "listo";

export interface SyncProgress {
  fase: SyncFase;
  /** 0–100 */
  porcentaje: number;
  mensaje: string;
}

/** Una fila cruda del Excel: encabezado de columna → valor. */
export type RawRow = Record<string, string | number | boolean | Date | null | undefined>;

/** Resultado de parsear el archivo (antes de adaptar a modelos).
 *  Trae TODAS las hojas para poder soportar tanto un Excel simple (1 hoja)
 *  como un sistema de gestión con varias hojas. */
export interface ParseResult {
  /** Filas por nombre de hoja. */
  hojas: Record<string, RawRow[]>;
  /** Nombres de hoja en orden. */
  nombres: string[];
  /** Filas de la primera hoja con datos (atajo para el formato simple). */
  principal: RawRow[];
  errores: string[];
}

/** Mapa de columnas del Excel del gimnasio → campos del modelo Alumno. */
export interface ColumnMap {
  nombre: string;
  ultimaVisita: string;
  plan: string;
  telefono: string;
  estado?: string;
}

/** Resumen legible de lo que entró en la última importación. */
export interface SyncResumen {
  alumnosImportados: number;
  pagosDetectados: number;
  bajasDetectadas: number;
  archivo: string;
  fecha: string; // dd/mm/aaaa
  hora: string; // hh:mm
}

/** Resultado final de una sincronización. */
export type SyncResult =
  | {
      ok: true;
      /** "real" cuando el parser de SheetJS esté conectado; "simulado" por ahora. */
      mode: "real" | "simulado";
      resumen: SyncResumen;
      /** El dataset reconstruido. Indefinido en modo simulado (no se alteran datos). */
      dataset?: GymDataset;
    }
  | {
      ok: false;
      error: string;
    };

/** Metadatos de la última sincronización exitosa (los muestra la status card). */
export interface SyncMeta {
  fecha: string; // dd/mm/aaaa
  hora: string; // hh:mm
  archivo: string;
  alumnos: number;
}

export const EXTENSIONES_ACEPTADAS = [".xlsx", ".xls"] as const;
export const TAMANIO_MAXIMO_MB = 10;
