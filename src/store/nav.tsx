/**
 * NavContext — navegación entre las secciones del sistema.
 * Permite que cualquier botón (stat cards, acciones rápidas, "ver todos")
 * salte a otra pantalla, no sólo el sidebar.
 */

import { createContext, useContext, type ReactNode } from "react";
import type { Seccion } from "@/components/Sidebar";

interface NavValue {
  seccion: Seccion;
  navegar: (s: Seccion) => void;
}

const NavContext = createContext<NavValue | null>(null);

export function NavProvider({
  value,
  children,
}: {
  value: NavValue;
  children: ReactNode;
}) {
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavValue {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav debe usarse dentro de <NavProvider>");
  return ctx;
}
