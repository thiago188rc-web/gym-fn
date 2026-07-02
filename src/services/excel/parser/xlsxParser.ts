/**
 * XlsxParser — lectura real de archivos .xlsx/.xls con SheetJS (xlsx).
 * Devuelve las filas crudas de TODAS las hojas (para soportar tanto un Excel
 * simple de una hoja como un sistema de gestión con muchas). El mapeo a
 * modelos lo hacen los adaptadores. Lee fechas como Date (cellDates).
 */

import * as XLSX from "xlsx";
import type { ExcelParser } from "./index";
import type { ParseResult, RawRow, SyncProgress } from "@/services/excel/types";

export class XlsxParser implements ExcelParser {
  async parse(file: File, onProgress?: (p: SyncProgress) => void): Promise<ParseResult> {
    onProgress?.({ fase: "leyendo", porcentaje: 55, mensaje: "Leyendo planilla…" });

    const buffer = await file.arrayBuffer();
    const libro = XLSX.read(buffer, { type: "array", cellDates: true });

    const nombres = libro.SheetNames;
    if (nombres.length === 0) {
      return { hojas: {}, nombres: [], principal: [], errores: ["El archivo no tiene hojas."] };
    }

    const hojas: Record<string, RawRow[]> = {};
    for (const nombre of nombres) {
      hojas[nombre] = XLSX.utils.sheet_to_json<RawRow>(libro.Sheets[nombre], { defval: null });
    }

    return { hojas, nombres, principal: hojas[nombres[0]] ?? [], errores: [] };
  }
}
