/**
 * Contrato del parser de Excel. La app depende de esta interfaz, no de la
 * librería concreta — así podemos cambiar SheetJS por otra cosa sin tocar
 * el resto del sistema.
 */

import type { ParseResult, SyncProgress } from "@/services/excel/types";

export interface ExcelParser {
  /**
   * Lee un archivo .xlsx/.xls y devuelve sus filas crudas.
   * @param onProgress callback opcional para reportar avance de lectura.
   */
  parse(file: File, onProgress?: (p: SyncProgress) => void): Promise<ParseResult>;
}

export { XlsxParser } from "./xlsxParser";
