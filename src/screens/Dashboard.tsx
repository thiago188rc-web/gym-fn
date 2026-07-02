import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  PhoneCall,
  DollarSign,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  MessageCircle,
  UserPlus,
  CheckCircle2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { WhatsappIcon } from "@/components/ui/WhatsappIcon";
import { cn } from "@/lib/cn";
import { useDataset } from "@/store/DataContext";
import { useNav } from "@/store/nav";
import { useToast } from "@/components/ui/Toast";
import { abrirWhatsApp } from "@/lib/whatsapp";
import type { Alumno, Tarea } from "@/services/excel/models";

/* — Animación de entrada con stagger — */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

export function Dashboard() {
  const { metricas, tareasDeHoy, alumnosEnRiesgo, actividadReciente, seguimiento } = useDataset();
  const { navegar } = useNav();
  const toast = useToast();

  const buscarAlumno = useMemo(() => {
    const m = new Map(seguimiento.map((a) => [a.nombre, a]));
    return (nombre: string) => m.get(nombre);
  }, [seguimiento]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <Header title="Dashboard" subtitle="Resumen general de tu gimnasio" />
      </motion.div>

      {/* Stat cards */}
      <motion.div
        variants={container}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          eyebrow="Para contactar"
          value={metricas.paraContactar}
          label="Alumnos"
          link="Ver alumnos"
          icon={<PhoneCall size={20} strokeWidth={1.9} />}
          onClick={() => navegar("seguimiento")}
        />
        <StatCard
          eyebrow="Pagos pendientes"
          value={metricas.pagosPendientes}
          label="Por registrar"
          link="Ver pagos"
          icon={<DollarSign size={20} strokeWidth={1.9} />}
          onClick={() => navegar("pagos")}
        />
        <StatCard
          eyebrow="Cuotas vencidas"
          value={metricas.cuotasVencidas}
          label="Alumnos"
          link="Ver vencidos"
          icon={<AlertCircle size={20} strokeWidth={1.9} />}
          tone="danger"
          onClick={() => navegar("seguimiento")}
        />
        <StatCard
          eyebrow="Recuperados"
          value={metricas.recuperados}
          label="Este mes"
          link="Ver reportes"
          icon={<TrendingUp size={20} strokeWidth={1.9} />}
          onClick={() => toast("Reportes: próximamente", "info")}
        />
      </motion.div>

      {/* Dos columnas principales */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <motion.div variants={item}>
          <Section
            title="Tareas de hoy"
            action={<VerTodas onClick={() => navegar("seguimiento")}>Ver todas las tareas</VerTodas>}
          >
            <div className="space-y-1">
              {tareasDeHoy.length === 0 ? (
                <VacioSeccion texto="Estás al día. No hay tareas pendientes hoy." />
              ) : (
                tareasDeHoy
                  .slice(0, 5)
                  .map((t) => (
                    <TaskRow key={t.id} tarea={t} alumno={buscarAlumno(t.alumno)} />
                  ))
              )}
            </div>
          </Section>
        </motion.div>

        <motion.div variants={item}>
          <Section
            title="Alumnos en riesgo"
            action={<VerTodas onClick={() => navegar("seguimiento")}>Ver todos</VerTodas>}
          >
            <div className="space-y-1">
              {alumnosEnRiesgo.length === 0 ? (
                <VacioSeccion texto="Ningún alumno en riesgo. Todos con la cuota al día." />
              ) : (
                alumnosEnRiesgo.map((a) => <RiskRow key={a.id} alumno={a} />)
              )}
            </div>
          </Section>
        </motion.div>
      </div>

      {/* Fila inferior */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <motion.div variants={item}>
          <Section title="Actividad reciente">
            <div className="space-y-1">
              {actividadReciente.map((a) => (
                <ActivityRow key={a.id} {...a} />
              ))}
            </div>
          </Section>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full">
            <div className="px-6 pb-3 pt-5">
              <h2 className="eyebrow">Acciones rápidas</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-3">
              <QuickAction
                icon={<MessageCircle size={22} strokeWidth={1.8} />}
                title="Nuevo mensaje"
                sub="Enviar WhatsApp"
                highlight
                onClick={() => navegar("seguimiento")}
              />
              <QuickAction
                icon={<DollarSign size={22} strokeWidth={1.8} />}
                title="Registrar pago"
                sub="Nuevo pago"
                onClick={() => navegar("pagos")}
              />
              <QuickAction
                icon={<UserPlus size={22} strokeWidth={1.8} />}
                title="Nuevo alumno"
                sub="Desde tu Excel"
                onClick={() => {
                  navegar("sincronizacion");
                  toast("Los alumnos se cargan desde tu Excel", "info");
                }}
              />
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ============================================================
   Stat card
   ============================================================ */
function StatCard({
  eyebrow,
  value,
  label,
  link,
  icon,
  tone = "accent",
  onClick,
}: {
  eyebrow: string;
  value: number;
  label: string;
  link: string;
  icon: React.ReactNode;
  tone?: "accent" | "danger";
  onClick?: () => void;
}) {
  return (
    <motion.div variants={item}>
      <Card interactive onClick={onClick} className="p-5">
        <div className="flex items-start justify-between">
          <span className="eyebrow">{eyebrow}</span>
          <span
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-[12px]",
              tone === "danger" ? "bg-danger/12 text-danger" : "bg-accent/12 text-accent",
            )}
          >
            {icon}
          </span>
        </div>
        <div className="mt-3 text-[40px] font-semibold leading-none tracking-[-0.02em] text-fg tnum">
          <CountUp value={value} />
        </div>
        <div className="mt-1.5 text-[13px] text-fg-secondary">{label}</div>
        <span className="group mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
          {link}
          <ArrowRight
            size={14}
            className="transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </span>
      </Card>
    </motion.div>
  );
}

/* ============================================================
   Fila de tarea
   ============================================================ */
function TaskRow({ tarea, alumno }: { tarea: Tarea; alumno?: Alumno }) {
  const { navegar } = useNav();
  const toast = useToast();
  const contactar = () => {
    abrirWhatsApp(
      alumno ?? {
        id: "tmp",
        nombre: tarea.alumno,
        telefono: "",
        diasSinVenir: 0,
        ultimaVisita: "",
        estado: "riesgo",
        plan: "",
      },
    );
    toast(`Abriendo WhatsApp de ${tarea.alumno.split(",")[0]}…`, "info");
  };
  const accent =
    tarea.tipo === "vencida" ? "bg-danger" : tarea.tipo === "pago" ? "bg-accent" : "bg-accent";
  const verbo =
    tarea.tipo === "contactar"
      ? "Contactar a"
      : tarea.tipo === "pago"
        ? "Registrar pago de"
        : "Cuota vencida de";
  const detalleColor =
    tarea.tipo === "vencida"
      ? "text-danger"
      : tarea.tipo === "pago"
        ? "text-accent"
        : "text-fg-secondary";

  return (
    <motion.div
      whileHover={{ x: 2 }}
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="group flex items-center gap-3 rounded-[14px] px-3 py-2.5 transition-colors duration-150 hover:bg-card-hover"
    >
      <span className={cn("h-9 w-[3px] shrink-0 rounded-full", accent)} />
      <Avatar name={tarea.alumno} size={40} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-fg">
          {verbo} {tarea.alumno}
        </div>
        <div className={cn("mt-0.5 truncate text-[13px]", detalleColor)}>{tarea.detalle}</div>
      </div>
      {tarea.tipo === "contactar" && (
        <IconButton title="Enviar WhatsApp" onClick={contactar}>
          <WhatsappIcon />
        </IconButton>
      )}
      {tarea.tipo === "pago" && (
        <IconButton title="Registrar pago" onClick={() => navegar("pagos")}>
          <DollarSign size={18} strokeWidth={2} />
        </IconButton>
      )}
      {tarea.tipo === "vencida" && (
        <IconButton tone="danger" title="Ver cuota vencida" onClick={() => navegar("pagos")}>
          <AlertCircle size={18} strokeWidth={2} />
        </IconButton>
      )}
    </motion.div>
  );
}

/* ============================================================
   Fila de alumno en riesgo
   ============================================================ */
function RiskRow({ alumno }: { alumno: Alumno }) {
  const toast = useToast();
  const critico = alumno.diasSinVenir >= 14;
  return (
    <motion.div
      whileHover={{ x: 2 }}
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="group flex items-center gap-3 rounded-[14px] px-3 py-2.5 transition-colors duration-150 hover:bg-card-hover"
    >
      <Avatar name={alumno.nombre} size={40} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-fg">{alumno.nombre}</div>
        <div className="mt-0.5 truncate text-[13px] text-fg-tertiary">
          {alumno.detalle ?? `Última visita: ${alumno.ultimaVisita}`}
        </div>
      </div>
      <div className="text-right">
        <div
          className={cn(
            "text-sm font-semibold tnum",
            critico ? "text-danger" : "text-warning",
          )}
        >
          {alumno.diasSinVenir} días
        </div>
        <div className="text-[11px] text-fg-tertiary">{alumno.unidadDias ?? "sin venir"}</div>
      </div>
      <IconButton
        title="Enviar WhatsApp"
        onClick={() => {
          abrirWhatsApp(alumno);
          toast(`Abriendo WhatsApp de ${alumno.nombre.split(",")[0]}…`, "info");
        }}
      >
        <WhatsappIcon />
      </IconButton>
    </motion.div>
  );
}

/* ============================================================
   Fila de actividad
   ============================================================ */
function ActivityRow({
  tipo,
  texto,
  monto,
  hace,
}: {
  tipo: "pago" | "recuperado" | "mensaje" | "baja";
  texto: string;
  monto?: number;
  hace: string;
}) {
  const icon =
    tipo === "pago" ? (
      <DollarSign size={16} strokeWidth={2} />
    ) : tipo === "recuperado" ? (
      <TrendingUp size={16} strokeWidth={2} />
    ) : tipo === "mensaje" ? (
      <CheckCircle2 size={16} strokeWidth={2} />
    ) : (
      <AlertCircle size={16} strokeWidth={2} />
    );
  return (
    <div className="flex items-center gap-3 rounded-[14px] px-3 py-2.5 transition-colors duration-150 hover:bg-card-hover">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-fg">{texto}</div>
        <div className="mt-0.5 text-[12px] text-fg-tertiary">{hace}</div>
      </div>
      {monto != null && (
        <div className="text-sm font-semibold text-accent tnum">
          ${monto.toLocaleString("es-AR")}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Acción rápida
   ============================================================ */
function QuickAction({
  icon,
  title,
  sub,
  highlight = false,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  highlight?: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "flex flex-col items-center justify-center gap-2.5 rounded-[16px] border px-4 py-6 text-center transition-colors duration-150",
        highlight
          ? "border-accent/30 bg-accent/8 hover:bg-accent/12"
          : "border-border-default bg-base hover:bg-card-hover",
      )}
    >
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full",
          highlight ? "bg-accent/15 text-accent glow-accent" : "bg-card text-fg-secondary",
        )}
      >
        {icon}
      </span>
      <div>
        <div className="text-sm font-semibold text-fg">{title}</div>
        <div className="mt-0.5 text-[12px] text-fg-tertiary">{sub}</div>
      </div>
    </motion.button>
  );
}

/* ============================================================
   Helpers
   ============================================================ */
function VacioSeccion({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-4 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent">
        <CheckCircle2 size={22} strokeWidth={1.9} />
      </span>
      <p className="max-w-[240px] text-[13px] text-fg-secondary">{texto}</p>
    </div>
  );
}

function VerTodas({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group inline-flex items-center gap-1 text-[12px] font-medium text-fg-secondary transition-colors hover:text-fg"
    >
      {children}
      <ArrowRight
        size={13}
        className="transition-transform duration-150 group-hover:translate-x-0.5"
      />
    </button>
  );
}
