import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar, type Seccion } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { NavProvider } from "@/store/nav";
import { ToastProvider } from "@/components/ui/Toast";
import { Dashboard } from "@/screens/Dashboard";
import { Seguimiento } from "@/screens/Seguimiento";
import { Pagos } from "@/screens/Pagos";
import { Sincronizacion } from "@/screens/Sincronizacion";
import { Placeholder } from "@/screens/Placeholder";

export default function App() {
  const [seccion, setSeccion] = useState<Seccion>("dashboard");

  return (
    <ToastProvider>
      <NavProvider value={{ seccion, navegar: setSeccion }}>
        <div className="min-h-screen bg-base">
          <Sidebar active={seccion} onChange={setSeccion} />
          <MobileNav active={seccion} onChange={setSeccion} />

          <main className="px-5 pb-28 pt-6 lg:ml-[248px] lg:px-8 lg:pb-10 lg:pt-8">
            <div className="mx-auto w-full max-w-[1240px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={seccion}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {seccion === "dashboard" && <Dashboard />}
                  {seccion === "seguimiento" && <Seguimiento />}
                  {seccion === "pagos" && <Pagos />}
                  {seccion === "bajas" && (
                    <Placeholder
                      title="Bajas"
                      subtitle="Un proceso simple y cuidado"
                      nota="Elegir alumno, seleccionar motivo, confirmar. Nada más. Diseñado en DESIGN.md §7.4."
                    />
                  )}
                  {seccion === "sincronizacion" && <Sincronizacion />}
                  {seccion === "configuracion" && (
                    <Placeholder
                      title="Configuración"
                      subtitle="Lo justo y necesario"
                      nota="Datos del gimnasio, plantillas de WhatsApp con variables, montos de cuota y cuenta. Diseñado en DESIGN.md §7.5."
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
      </NavProvider>
    </ToastProvider>
  );
}
