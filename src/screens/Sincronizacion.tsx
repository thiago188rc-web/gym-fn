import { useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  UploadCloud,
  FileSpreadsheet,
  AlertTriangle,
  RefreshCw,
  LayoutDashboard,
  Users,
  Wallet,
  UserMinus,
  Bell,
  BarChart3,
  RotateCcw,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSync } from "@/store/DataContext";
import { EXTENSIONES_ACEPTADAS, TAMANIO_MAXIMO_MB } from "@/services/excel/types";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Sincronizacion() {
  const { status, progreso, error, ultima, sincronizar, resetSync, restablecer } = useSync();
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ocupado = status === "subiendo" || status === "procesando";

  function elegir(file?: File | null) {
    if (!file || ocupado) return;
    void sincronizar(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    elegir(e.dataTransfer.files?.[0]);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="space-y-6"
    >
      <Header
        title="Sincronización"
        subtitle="Subí tu Excel y todo el sistema se actualiza solo. Seguís usando tu misma planilla."
      />

      {/* Status + qué se actualiza */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <StatusCard ultima={ultima} ok={status !== "error"} />
        <QueSeActualiza />
      </div>

      {/* Zona de carga */}
      <Card className="p-2">
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          className="hidden"
          onChange={(e) => elegir(e.target.files?.[0])}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!ocupado) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "relative overflow-hidden rounded-[14px] border-2 border-dashed transition-colors duration-200",
            dragging ? "border-accent/70 bg-accent/8" : "border-border-default bg-base/40",
            status === "error" && "border-danger/40",
          )}
        >
          {/* halo verde al arrastrar */}
          <AnimatePresence>
            {dragging && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(420px 240px at 50% 30%, rgba(50,255,126,0.14), transparent 70%)",
                }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {(status === "idle" || status === "error") && (
              <Idle
                key="idle"
                dragging={dragging}
                error={error}
                onElegir={() => inputRef.current?.click()}
              />
            )}
            {ocupado && <Progreso key="prog" porcentaje={progreso?.porcentaje ?? 0} mensaje={progreso?.mensaje ?? "Procesando…"} />}
            {status === "exito" && (
              <Exito key="ok" alumnos={ultima?.alumnos ?? 0} archivo={ultima?.archivo ?? ""} onOtro={resetSync} />
            )}
          </AnimatePresence>
        </div>
      </Card>

      <div className="flex justify-center">
        <button
          onClick={restablecer}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg-tertiary transition-colors hover:text-fg-secondary"
        >
          <RotateCcw size={13} />
          Restablecer datos de ejemplo
        </button>
      </div>
    </motion.div>
  );
}

/* ============================================================
   Status card — última sincronización
   ============================================================ */
function StatusCard({
  ultima,
  ok,
}: {
  ultima: { fecha: string; hora: string; archivo: string; alumnos: number } | null;
  ok: boolean;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]",
            ok ? "bg-accent/12 text-accent glow-accent" : "bg-danger/12 text-danger",
          )}
        >
          <CheckCircle2 size={24} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <div className="eyebrow">Última actualización</div>
          {ultima ? (
            <>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-fg tnum">
                  {ultima.fecha}
                </span>
                <span className="text-base font-medium text-fg-secondary tnum">
                  {ultima.hora} hs
                </span>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-fg-secondary">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Datos sincronizados correctamente.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-fg-secondary">Todavía no sincronizaste ningún Excel.</p>
          )}
        </div>
      </div>

      {ultima && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
          <Chip icon={<FileSpreadsheet size={14} />}>{ultima.archivo}</Chip>
          <Chip icon={<Users size={14} />}>
            <span className="tnum">{ultima.alumnos.toLocaleString("es-AR")}</span> alumnos
          </Chip>
        </div>
      )}
    </Card>
  );
}

/* ============================================================
   Qué se actualiza
   ============================================================ */
function QueSeActualiza() {
  const items = [
    { icon: <LayoutDashboard size={15} />, label: "Dashboard" },
    { icon: <Users size={15} />, label: "Seguimientos" },
    { icon: <Wallet size={15} />, label: "Registro de pagos" },
    { icon: <UserMinus size={15} />, label: "Bajas" },
    { icon: <Bell size={15} />, label: "Alertas" },
    { icon: <BarChart3 size={15} />, label: "Métricas" },
  ];
  return (
    <Card className="p-6">
      <div className="eyebrow">Se alimenta de tu Excel</div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {items.map((it) => (
          <div
            key={it.label}
            className="flex items-center gap-2.5 rounded-[12px] border border-border-subtle bg-base/40 px-3 py-2.5"
          >
            <span className="text-accent">{it.icon}</span>
            <span className="text-[13px] font-medium text-fg">{it.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ============================================================
   Estados de la zona de carga
   ============================================================ */
function Idle({
  dragging,
  error,
  onElegir,
}: {
  dragging: boolean;
  error: string | null;
  onElegir: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center px-6 py-16 text-center"
    >
      <motion.span
        animate={{ y: dragging ? -4 : 0, scale: dragging ? 1.06 : 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        className={cn(
          "flex h-16 w-16 items-center justify-center rounded-[18px] transition-colors duration-200",
          dragging ? "bg-accent/15 text-accent glow-accent" : "bg-card text-fg-secondary",
        )}
      >
        <UploadCloud size={28} strokeWidth={1.8} />
      </motion.span>

      <h3 className="mt-5 text-lg font-semibold text-fg">
        {dragging ? "Soltá el archivo acá" : "Arrastrá tu Excel acá"}
      </h3>
      <p className="mt-1.5 text-sm text-fg-secondary">
        o seleccionalo desde tu computadora
      </p>

      <Button className="mt-5" onClick={onElegir}>
        <FileSpreadsheet size={17} />
        Seleccionar archivo
      </Button>

      <p className="mt-5 text-[12px] text-fg-tertiary">
        {EXTENSIONES_ACEPTADAS.join(" · ")} · hasta {TAMANIO_MAXIMO_MB} MB
      </p>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-1.5 rounded-full bg-danger/12 px-3 py-1.5 text-[13px] font-medium text-danger"
          >
            <AlertTriangle size={14} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Progreso({ porcentaje, mensaje }: { porcentaje: number; mensaje: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center px-6 py-16 text-center"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-accent/12 text-accent">
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
          className="flex"
        >
          <RefreshCw size={26} strokeWidth={2} />
        </motion.span>
      </span>

      <h3 className="mt-5 text-lg font-semibold text-fg">{mensaje}</h3>
      <p className="mt-1.5 text-sm text-fg-secondary">No cierres esta ventana.</p>

      <div className="mt-6 w-full max-w-md">
        <div className="h-2 overflow-hidden rounded-full bg-white/5">
          <motion.div
            className="h-full rounded-full bg-accent"
            style={{ boxShadow: "0 0 16px 0 rgba(50,255,126,0.5)" }}
            initial={{ width: 0 }}
            animate={{ width: `${porcentaje}%` }}
            transition={{ duration: 0.3, ease: EASE }}
          />
        </div>
        <div className="mt-2 text-right text-[12px] font-medium text-fg-tertiary tnum">
          {porcentaje}%
        </div>
      </div>
    </motion.div>
  );
}

function Exito({
  alumnos,
  archivo,
  onOtro,
}: {
  alumnos: number;
  archivo: string;
  onOtro: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center justify-center px-6 py-16 text-center"
    >
      {/* Check que se dibuja */}
      <motion.span
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative flex h-16 w-16 items-center justify-center rounded-full bg-accent/12 text-accent glow-accent-strong"
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <motion.path
            d="M5 12.5l4.2 4.2L19 7"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
          />
        </svg>
      </motion.span>

      <motion.h3
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.3, ease: EASE }}
        className="mt-5 text-xl font-semibold text-fg"
      >
        Datos actualizados correctamente
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32, duration: 0.3, ease: EASE }}
        className="mt-2 text-sm text-fg-secondary"
      >
        <span className="font-semibold text-accent tnum">
          {alumnos.toLocaleString("es-AR")}
        </span>{" "}
        alumnos importados desde{" "}
        <span className="font-medium text-fg">{archivo}</span>
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6"
      >
        <Button variant="secondary" onClick={onOtro}>
          <UploadCloud size={16} />
          Sincronizar otro archivo
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ============================================================
   Helpers
   ============================================================ */
function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[12px] font-medium text-fg-secondary">
      <span className="text-fg-tertiary">{icon}</span>
      {children}
    </span>
  );
}
