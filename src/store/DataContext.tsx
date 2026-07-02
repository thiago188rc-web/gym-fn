/**
 * DataProvider — única fuente de datos en runtime para toda la app.
 * Guarda el GymDataset actual y el estado de sincronización con Excel.
 * Las pantallas leen de acá con useDataset(); la pantalla Sincronización
 * dispara sincronizar() y, al terminar, todo el sistema se actualiza solo.
 *
 * Los datos importados se PERSISTEN en localStorage: sobreviven a recargas
 * de página (si no, al refrescar volvería al dataset de ejemplo).
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedDataset } from "@/data/mock";
import { crearExcelSyncService } from "@/services/excel";
import type { Actividad, GymDataset } from "@/services/excel/models";
import type { SyncMeta, SyncProgress, SyncStatus } from "@/services/excel/types";

interface SyncState {
  status: SyncStatus;
  progreso: SyncProgress | null;
  error: string | null;
  /** Última sincronización exitosa (la muestra la status card). */
  ultima: SyncMeta | null;
}

interface DataContextValue {
  dataset: GymDataset;
  sync: SyncState;
  /** Sube y procesa un Excel. Actualiza el dataset y la última sync. */
  sincronizar: (file: File) => Promise<void>;
  /** Vuelve el área de carga a su estado inicial (mantiene la última sync). */
  resetSync: () => void;
  /** Borra los datos importados y vuelve al dataset de ejemplo. */
  restablecer: () => void;
  /** Registra un pago pendiente: lo saca de la lista y lo suma a actividad. */
  registrarPago: (id: string) => void;
  /** Registra un pago manual (fuera de la lista sugerida). */
  registrarPagoManual: (datos: { alumno: string; monto: number }) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

/* ------------------------------------------------------------------ *
 * Persistencia en localStorage
 * ------------------------------------------------------------------ */
const KEY_DATASET = "fn:dataset:v1";
const KEY_SYNC = "fn:sync:v1";

/** Estado inicial de sync: el dueño ya tenía su Excel de ejemplo sincronizado. */
const SYNC_INICIAL: SyncMeta = {
  fecha: "30/06/2026",
  hora: "10:42",
  archivo: "alumnos-junio.xlsx",
  alumnos: 234,
};

function leer<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function guardar(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado / cuota llena: seguimos igual, sólo no persiste */
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  // Estado inicial: lo guardado, o los datos de ejemplo.
  const [dataset, setDataset] = useState<GymDataset>(() => leer(KEY_DATASET, seedDataset));
  const [sync, setSync] = useState<SyncState>(() => ({
    status: "idle",
    progreso: null,
    error: null,
    ultima: leer<SyncMeta>(KEY_SYNC, SYNC_INICIAL),
  }));

  // Servicio de sincronización (lee el Excel real con SheetJS).
  const service = useMemo(() => crearExcelSyncService(), []);

  const sincronizar = useCallback(
    async (file: File) => {
      setSync((s) => ({ ...s, status: "subiendo", error: null, progreso: null }));

      const res = await service.sync(file, {
        onProgress: (p) =>
          setSync((s) => ({
            ...s,
            status: p.fase === "procesando" || p.fase === "listo" ? "procesando" : "subiendo",
            progreso: p,
          })),
      });

      if (!res.ok) {
        setSync((s) => ({ ...s, status: "error", error: res.error, progreso: null }));
        return;
      }

      const ultima: SyncMeta = {
        fecha: res.resumen.fecha,
        hora: res.resumen.hora,
        archivo: res.resumen.archivo,
        alumnos: res.resumen.alumnosImportados,
      };

      // res.dataset trae los datos leídos del Excel → actualiza y PERSISTE.
      if (res.dataset) {
        setDataset(res.dataset);
        guardar(KEY_DATASET, res.dataset);
      }
      guardar(KEY_SYNC, ultima);

      setSync({ status: "exito", progreso: null, error: null, ultima });
    },
    [service],
  );

  const resetSync = useCallback(() => {
    setSync((s) => ({ ...s, status: "idle", progreso: null, error: null }));
  }, []);

  const restablecer = useCallback(() => {
    try {
      localStorage.removeItem(KEY_DATASET);
      localStorage.removeItem(KEY_SYNC);
    } catch {
      /* ignore */
    }
    setDataset(seedDataset);
    setSync({ status: "idle", progreso: null, error: null, ultima: SYNC_INICIAL });
  }, []);

  /** Muta el dataset y persiste el resultado. */
  const mutarDataset = useCallback((fn: (d: GymDataset) => GymDataset) => {
    setDataset((prev) => {
      const next = fn(prev);
      guardar(KEY_DATASET, next);
      return next;
    });
  }, []);

  const nuevaActividad = (alumno: string, monto: number): Actividad => ({
    id: `pago-${Date.now()}`,
    tipo: "pago",
    texto: `Pago registrado · ${alumno}`,
    monto,
    hace: "Recién",
  });

  const registrarPago = useCallback(
    (id: string) => {
      mutarDataset((d) => {
        const pago = d.pagosPendientes.find((p) => p.id === id);
        if (!pago) return d;
        return {
          ...d,
          pagosPendientes: d.pagosPendientes.filter((p) => p.id !== id),
          actividadReciente: [nuevaActividad(pago.alumno, pago.monto), ...d.actividadReciente].slice(0, 8),
          metricas: {
            ...d.metricas,
            pagosPendientes: Math.max(0, d.metricas.pagosPendientes - 1),
          },
        };
      });
    },
    [mutarDataset],
  );

  const registrarPagoManual = useCallback(
    ({ alumno, monto }: { alumno: string; monto: number }) => {
      mutarDataset((d) => ({
        ...d,
        actividadReciente: [nuevaActividad(alumno, monto), ...d.actividadReciente].slice(0, 8),
      }));
    },
    [mutarDataset],
  );

  const value = useMemo(
    () => ({
      dataset,
      sync,
      sincronizar,
      resetSync,
      restablecer,
      registrarPago,
      registrarPagoManual,
    }),
    [dataset, sync, sincronizar, resetSync, restablecer, registrarPago, registrarPagoManual],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de <DataProvider>");
  return ctx;
}

/** El dataset que alimenta Dashboard, Seguimiento, Pagos, Bajas, etc. */
export function useDataset(): GymDataset {
  return useData().dataset;
}

/** Estado y acciones de sincronización (pantalla Sincronización). */
export function useSync() {
  const { sync, sincronizar, resetSync, restablecer } = useData();
  return { ...sync, sincronizar, resetSync, restablecer };
}

/** Pagos pendientes + acciones para registrarlos. */
export function usePagos() {
  const { dataset, registrarPago, registrarPagoManual } = useData();
  return { pendientes: dataset.pagosPendientes, registrarPago, registrarPagoManual };
}
