import { LayoutDashboard, Users, Wallet, RefreshCw, Settings } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/cn";
import type { Seccion } from "./Sidebar";

const items: { id: Seccion; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Inicio", icon: LayoutDashboard },
  { id: "seguimiento", label: "Seguimiento", icon: Users },
  { id: "pagos", label: "Pagos", icon: Wallet },
  { id: "sincronizacion", label: "Sync", icon: RefreshCw },
  { id: "configuracion", label: "Ajustes", icon: Settings },
];

/** Barra superior + nav inferior para tablet/mobile (oculto en lg+). */
export function MobileNav({
  active,
  onChange,
}: {
  active: Seccion;
  onChange: (s: Seccion) => void;
}) {
  return (
    <>
      <div className="sticky top-0 z-20 flex h-16 items-center border-b border-border-subtle bg-base/80 px-5 backdrop-blur-xl lg:hidden">
        <Logo />
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border-subtle bg-surface/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                isActive ? "text-accent" : "text-fg-tertiary",
              )}
            >
              <Icon size={20} strokeWidth={isActive ? 2.1 : 1.75} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </>
  );
}
