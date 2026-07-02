/**
 * Sistema de toasts — feedback inmediato de las acciones (registrar pago,
 * abrir WhatsApp, guardar, etc.). Premium y discreto, esquina inferior.
 */

import { AnimatePresence, motion } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

type ToastTipo = "exito" | "info" | "error";
interface ToastItem {
  id: number;
  texto: string;
  tipo: ToastTipo;
}

const ToastContext = createContext<((texto: string, tipo?: ToastTipo) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const toast = useCallback((texto: string, tipo: ToastTipo = "exito") => {
    const id = ++seq.current;
    setItems((xs) => [...xs, { id, texto, tipo }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 2800);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2 lg:left-auto lg:right-6 lg:translate-x-0 lg:items-end">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-[12px] border border-border-default bg-card px-4 py-2.5 shadow-card-hover"
            >
              <ToastIcon tipo={t.tipo} />
              <span className="text-[13px] font-medium text-fg">{t.texto}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function ToastIcon({ tipo }: { tipo: ToastTipo }) {
  const map = {
    exito: { icon: <Check size={14} strokeWidth={3} />, cls: "bg-accent/15 text-accent" },
    info: { icon: <Info size={14} strokeWidth={2.5} />, cls: "bg-info/15 text-info" },
    error: { icon: <TriangleAlert size={14} strokeWidth={2.5} />, cls: "bg-danger/15 text-danger" },
  }[tipo];
  return (
    <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full", map.cls)}>
      {map.icon}
    </span>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
