import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Calendar, ChevronDown, DollarSign, TrendingUp } from "lucide-react";
import { useDataset } from "@/store/DataContext";

export function Header({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const { actividadReciente } = useDataset();
  const [openNotif, setOpenNotif] = useState(false);
  const noLeidas = Math.min(actividadReciente.length, 9);

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-fg">
          {title}
        </h1>
        <p className="mt-1 text-sm text-fg-secondary">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Notificaciones */}
        <div className="relative">
          <button
            onClick={() => setOpenNotif((v) => !v)}
            className="relative flex h-11 w-11 items-center justify-center rounded-[12px] border border-border-default bg-card transition-colors duration-150 hover:bg-card-hover"
          >
            <Bell size={18} strokeWidth={1.75} className="text-fg-secondary" />
            {noLeidas > 0 && (
              <span className="absolute right-2.5 top-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink">
                {noLeidas}
              </span>
            )}
          </button>

          <AnimatePresence>
            {openNotif && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setOpenNotif(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-13 z-40 mt-2 w-80 overflow-hidden rounded-[16px] border border-border-default bg-card shadow-card-hover"
                >
                  <div className="border-b border-border-subtle px-4 py-3">
                    <span className="eyebrow">Notificaciones</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-2">
                    {actividadReciente.length === 0 ? (
                      <p className="px-3 py-6 text-center text-[13px] text-fg-tertiary">
                        No hay novedades.
                      </p>
                    ) : (
                      actividadReciente.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 hover:bg-card-hover"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                            {a.tipo === "pago" ? (
                              <DollarSign size={15} strokeWidth={2} />
                            ) : (
                              <TrendingUp size={15} strokeWidth={2} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-medium text-fg">{a.texto}</div>
                            <div className="text-[11px] text-fg-tertiary">{a.hace}</div>
                          </div>
                          {a.monto != null && (
                            <span className="text-[12px] font-semibold text-accent tnum">
                              ${a.monto.toLocaleString("es-AR")}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="flex h-11 items-center gap-2.5 rounded-[12px] border border-border-default bg-card px-3.5 text-sm font-medium text-fg">
          <Calendar size={16} strokeWidth={1.75} className="text-accent" />
          <span>Martes 30 de Junio</span>
          <ChevronDown size={15} className="text-fg-tertiary" />
        </div>
      </div>
    </header>
  );
}
