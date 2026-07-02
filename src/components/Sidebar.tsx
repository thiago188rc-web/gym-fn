import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Wallet,
  UserMinus,
  RefreshCw,
  Settings,
  ChevronsUpDown,
} from "lucide-react";
import { Logo } from "./Logo";
import { Avatar } from "./ui/Avatar";
import { cn } from "@/lib/cn";

export type Seccion =
  | "dashboard"
  | "seguimiento"
  | "pagos"
  | "bajas"
  | "sincronizacion"
  | "configuracion";

const items: { id: Seccion; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "seguimiento", label: "Seguimiento", icon: Users },
  { id: "pagos", label: "Registro de pagos", icon: Wallet },
  { id: "bajas", label: "Bajas", icon: UserMinus },
  { id: "sincronizacion", label: "Sincronización", icon: RefreshCw },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

export function Sidebar({
  active,
  onChange,
}: {
  active: Seccion;
  onChange: (s: Seccion) => void;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col bg-surface px-4 pb-5 pt-6 lg:flex">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="mt-9 flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={cn(
                "group relative flex h-11 items-center gap-3 rounded-[12px] px-3 text-sm transition-colors duration-150",
                isActive
                  ? "bg-card text-fg"
                  : "text-fg-secondary hover:bg-card-hover hover:text-fg",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                  style={{ boxShadow: "0 0 12px 0 rgba(50,255,126,0.6)" }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
              <Icon
                size={18}
                strokeWidth={1.75}
                className={cn(
                  "shrink-0 transition-colors",
                  isActive ? "text-accent" : "text-fg-tertiary group-hover:text-fg-secondary",
                )}
              />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Card de cuenta */}
      <button className="mt-2 flex items-center gap-3 rounded-[14px] border border-border-default bg-card px-3 py-2.5 text-left transition-colors duration-150 hover:bg-card-hover">
        <Avatar name="Fuerza Natural" size={38} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-semibold text-fg">Fuerza Natural</div>
          <div className="text-[11px] text-fg-tertiary">Administrador</div>
        </div>
        <ChevronsUpDown size={15} className="shrink-0 text-fg-tertiary" />
      </button>
    </aside>
  );
}
