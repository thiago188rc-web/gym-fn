import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DollarSign, Plus, Banknote, ArrowLeftRight, Check } from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { usePagos } from "@/store/DataContext";
import { cn } from "@/lib/cn";
import type { PagoPendiente } from "@/services/excel/models";

type Metodo = "Efectivo" | "Transferencia";

export function Pagos() {
  const { pendientes, registrarPago, registrarPagoManual } = usePagos();
  const toast = useToast();
  const [manualOpen, setManualOpen] = useState(false);

  const total = pendientes.reduce((s, p) => s + p.monto, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Header
          title="Registro de pagos"
          subtitle="Registrá un pago en menos de 3 segundos"
        />
        <Button onClick={() => setManualOpen(true)} className="mt-1">
          <Plus size={17} />
          Registrar pago manual
        </Button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 gap-4 sm:max-w-md">
        <Card className="p-5">
          <div className="eyebrow">Por registrar</div>
          <div className="mt-2 text-[32px] font-semibold leading-none text-fg tnum">
            {pendientes.length}
          </div>
        </Card>
        <Card className="p-5">
          <div className="eyebrow">Total a cobrar</div>
          <div className="mt-2 text-[32px] font-semibold leading-none text-accent tnum">
            ${total.toLocaleString("es-AR")}
          </div>
        </Card>
      </div>

      {/* Lista de pagos sugeridos */}
      <Card className="overflow-hidden">
        <div className="px-6 pb-2 pt-5">
          <h2 className="eyebrow">Pagos sugeridos</h2>
        </div>
        <div className="px-3 pb-3">
          <AnimatePresence initial={false} mode="popLayout">
            {pendientes.map((p) => (
              <PagoRow
                key={p.id}
                pago={p}
                onRegistrar={(metodo) => {
                  registrarPago(p.id);
                  toast(`Pago registrado · $${p.monto.toLocaleString("es-AR")} (${metodo})`);
                }}
              />
            ))}
          </AnimatePresence>

          {pendientes.length === 0 && (
            <div className="flex flex-col items-center gap-2.5 px-4 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/12 text-accent glow-accent">
                <Check size={24} strokeWidth={2.4} />
              </span>
              <p className="text-sm text-fg-secondary">
                No hay pagos pendientes. Está todo registrado.
              </p>
            </div>
          )}
        </div>
      </Card>

      <ModalPagoManual
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onConfirm={(datos) => {
          registrarPagoManual({ alumno: datos.alumno, monto: datos.monto });
          toast(`Pago registrado · $${datos.monto.toLocaleString("es-AR")} (${datos.metodo})`);
          setManualOpen(false);
        }}
      />
    </motion.div>
  );
}

/* ============================================================
   Fila de pago con toggle de método + registrar en 1 tap
   ============================================================ */
function PagoRow({
  pago,
  onRegistrar,
}: {
  pago: PagoPendiente;
  onRegistrar: (metodo: Metodo) => void;
}) {
  const [metodo, setMetodo] = useState<Metodo>(pago.metodoSugerido);

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.22 } }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-wrap items-center gap-4 rounded-[14px] px-3 py-3 transition-colors duration-150 hover:bg-card-hover"
    >
      <Avatar name={pago.alumno} size={44} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold text-fg">{pago.alumno}</div>
        <div className="mt-0.5 text-[13px] text-fg-tertiary">{pago.concepto}</div>
      </div>

      <div className="text-right">
        <div className="text-[15px] font-semibold text-fg tnum">
          ${pago.monto.toLocaleString("es-AR")}
        </div>
      </div>

      <MetodoToggle metodo={metodo} onChange={setMetodo} />

      <Button size="sm" onClick={() => onRegistrar(metodo)}>
        <Check size={16} strokeWidth={2.5} />
        Registrar
      </Button>
    </motion.div>
  );
}

function MetodoToggle({
  metodo,
  onChange,
}: {
  metodo: Metodo;
  onChange: (m: Metodo) => void;
}) {
  const opciones: { id: Metodo; label: string; icon: typeof Banknote }[] = [
    { id: "Efectivo", label: "Efectivo", icon: Banknote },
    { id: "Transferencia", label: "Transf.", icon: ArrowLeftRight },
  ];
  return (
    <div className="flex rounded-[10px] border border-border-default bg-base p-0.5">
      {opciones.map((o) => {
        const Icon = o.icon;
        const activo = metodo === o.id;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-150",
              activo ? "bg-card text-fg" : "text-fg-tertiary hover:text-fg-secondary",
            )}
          >
            <Icon size={13} className={activo ? "text-accent" : ""} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   Modal de pago manual
   ============================================================ */
function ModalPagoManual({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (d: { alumno: string; monto: number; metodo: Metodo }) => void;
}) {
  const [alumno, setAlumno] = useState("");
  const [monto, setMonto] = useState("");
  const [metodo, setMetodo] = useState<Metodo>("Efectivo");

  const montoNum = Number(monto.replace(/[^\d]/g, ""));
  const valido = alumno.trim().length > 1 && montoNum > 0;

  function confirmar() {
    if (!valido) return;
    onConfirm({ alumno: alumno.trim(), monto: montoNum, metodo });
    setAlumno("");
    setMonto("");
    setMetodo("Efectivo");
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar pago manual"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={confirmar} className={!valido ? "pointer-events-none opacity-50" : ""}>
            <DollarSign size={16} />
            Registrar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Campo label="Alumno">
          <input
            autoFocus
            value={alumno}
            onChange={(e) => setAlumno(e.target.value)}
            placeholder="Nombre y apellido"
            className="input-fn"
          />
        </Campo>
        <Campo label="Monto">
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-tertiary">
              $
            </span>
            <input
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirmar()}
              inputMode="numeric"
              placeholder="45.000"
              className="input-fn pl-7"
            />
          </div>
        </Campo>
        <Campo label="Método">
          <MetodoToggle metodo={metodo} onChange={setMetodo} />
        </Campo>
      </div>
    </Modal>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-medium text-fg-secondary">{label}</span>
      {children}
    </label>
  );
}
