/**
 * ExcelSyncService — fachada única del proceso de sincronización.
 * La UI y el store hablan SÓLO con este servicio; no conocen SheetJS ni los
 * adaptadores. Lee el Excel, lo mapea a modelos y devuelve el GymDataset.
 */

import type { ExcelParser } from "./parser";
import { XlsxParser } from "./parser";
import { construirDataset } from "./adapters";
import { construirDatasetGestion, esFormatoGestion } from "./adapters/gestion";
import { construirDatasetCuotas, esFormatoCuotas } from "./adapters/cuotas";
import {
  EXTENSIONES_ACEPTADAS,
  TAMANIO_MAXIMO_MB,
  type SyncProgress,
  type SyncResult,
} from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function extensionDe(nombre: string): string {
  const i = nombre.lastIndexOf(".");
  return i < 0 ? "" : nombre.slice(i).toLowerCase();
}

function ahora(): { fecha: string; hora: string } {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return {
    fecha: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`,
    hora: `${p(d.getHours())}:${p(d.getMinutes())}`,
  };
}

export interface SyncOptions {
  onProgress?: (p: SyncProgress) => void;
}

export class ExcelSyncService {
  constructor(private readonly parser: ExcelParser) {}

  async sync(file: File, { onProgress }: SyncOptions = {}): Promise<SyncResult> {
    // 1) Validación de formato y tamaño.
    const ext = extensionDe(file.name);
    if (!EXTENSIONES_ACEPTADAS.includes(ext as (typeof EXTENSIONES_ACEPTADAS)[number])) {
      return { ok: false, error: "Formato no válido. Subí un archivo .xlsx o .xls." };
    }
    if (file.size > TAMANIO_MAXIMO_MB * 1024 * 1024) {
      return { ok: false, error: `El archivo supera los ${TAMANIO_MAXIMO_MB} MB.` };
    }

    onProgress?.({ fase: "subiendo", porcentaje: 25, mensaje: "Subiendo archivo…" });
    await sleep(240);

    // 2) Lectura real del Excel (todas las hojas).
    let parseado;
    try {
      parseado = await this.parser.parse(file, onProgress);
    } catch {
      return {
        ok: false,
        error: "No pudimos leer el archivo. ¿Es un Excel válido (.xlsx / .xls)?",
      };
    }

    onProgress?.({ fase: "procesando", porcentaje: 85, mensaje: "Procesando alumnos…" });
    await sleep(220);

    // 3) Mapeo a modelos: autodetecta el formato del Excel.
    const dataset = esFormatoGestion(parseado.hojas)
      ? construirDatasetGestion(parseado.hojas) // Google Sheet de gestión (web)
      : esFormatoCuotas(parseado.hojas)
        ? construirDatasetCuotas(parseado.hojas) // control de cuota mensual (respaldo)
        : construirDataset(parseado.principal); // Excel simple (1 hoja)
    if (dataset.metricas.totalAlumnos === 0) {
      return {
        ok: false,
        error: "No encontramos alumnos en la planilla. Revisá que tenga una columna con nombres.",
      };
    }

    onProgress?.({ fase: "listo", porcentaje: 100, mensaje: "Listo" });

    const { fecha, hora } = ahora();
    return {
      ok: true,
      mode: "real",
      dataset,
      resumen: {
        alumnosImportados: dataset.metricas.totalAlumnos,
        pagosDetectados: dataset.pagosPendientes.length,
        bajasDetectadas: 0,
        archivo: file.name,
        fecha,
        hora,
      },
    };
  }
}

/** Factory por defecto: parser de SheetJS + servicio. */
export function crearExcelSyncService(): ExcelSyncService {
  return new ExcelSyncService(new XlsxParser());
}
