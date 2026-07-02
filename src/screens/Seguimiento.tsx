import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  CalendarClock,
  CheckCheck,
  Clock3,
  CreditCard,
  CalendarPlus,
  StickyNote,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { WhatsappIcon } from "@/components/ui/WhatsappIcon";
import { cn } from "@/lib/cn";
import { ESTADO_META } from "@/data/mock";
import { useDataset } from "@/store/DataContext";
import { useToast } from "@/components/ui/Toast";
import { abrirWhatsApp } from "@/lib/whatsapp";
import type { Alumno, EstadoAlumno } from "@/services/excel/models";

type Filtro = "todos" | EstadoAlumno;

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "riesgo", label: "En riesgo" },
  { id: "por-vencer", label: "Por vencer" },
  { id: "contactado", label: "Contactados" },
  { id: "al-dia", label: "Al día" },
];

function diasTexto(d: number) {
  if (d === 0) return "Entrenó hoy";
  return `Hace ${d} ${d === 1 ? "día" : "días"} que no viene`;
}

export function Seguimiento() {
  const { seguimiento } = useDataset();
  const [lista, setLista] = useState<Alumno[]>(seguimiento);
  const [query, setQuery] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [abierto, setAbierto] = useState<string | null>(null);

  // Si entra una nueva sincronización de Excel, refrescamos la lista.
  useEffect(() => setLista(seguimiento), [seguimiento]);

  const conteos = useMemo(() => {
    const c: Record<string, number> = { todos: lista.length };
    for (const a of lista) c[a.estado] = (c[a.estado] ?? 0) + 1;
    return c;
  }, [lista]);

  const visibles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lista.filter(
      (a) =>
        (filtro === "todos" || a.estado === filtro) &&
        (q === "" || a.nombre.toLowerCase().includes(q)),
    );
  }, [lista, query, filtro]);

  function marcarContactado(id: string) {
    setLista((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, estado: "contactado", ultimoContacto: "Recién · WhatsApp" }
          : a,
      ),
    );
  }

  function guardarNota(id: string, nota: string) {
    setLista((prev) => prev.map((a) => (a.id === id ? { ...a, nota } : a)));
  }

  function programar(id: string) {
    setLista((prev) =>
      prev.map((a) => (a.id === id ? { ...a, proximoSeguimiento: "Mañana" } : a)),
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <Header
        title="Seguimiento"
        subtitle="Tu lista priorizada de alumnos para contactar"
      />

      {/* Toolbar: buscador + filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Buscar alumno…"
          className="lg:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {FILTROS.map((f) => {
            const activo = filtro === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFiltro(f.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-150",
                  activo
                    ? "border-accent/40 bg-accent/10 text-fg"
                    : "border-border-default bg-card text-fg-secondary hover:border-border-default hover:bg-card-hover hover:text-fg",
                )}
              >
                {f.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] tnum",
                    activo ? "bg-accent/20 text-accent" : "bg-white/5 text-fg-tertiary",
                  )}
                >
                  {conteos[f.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista */}
      <Card className="overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {visibles.map((a, i) => (
            <FilaSeguimiento
              key={a.id}
              alumno={a}
              ultima={i === visibles.length - 1}
              abierto={abierto === a.id}
              onToggle={() => setAbierto((cur) => (cur === a.id ? null : a.id))}
              onContactado={() => marcarContactado(a.id)}
              onGuardarNota={(n) => guardarNota(a.id, n)}
              onProgramar={() => programar(a.id)}
            />
          ))}
        </AnimatePresence>

        {visibles.length === 0 && (
          <div className="px-6 py-20 text-center">
            <p className="text-sm text-fg-secondary">
              No hay alumnos que coincidan con la búsqueda.
            </p>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

/* ============================================================
   Fila expandible
   ============================================================ */
function FilaSeguimiento({
  alumno,
  ultima,
  abierto,
  onToggle,
  onContactado,
  onGuardarNota,
  onProgramar,
}: {
  alumno: Alumno;
  ultima: boolean;
  abierto: boolean;
  onToggle: () => void;
  onContactado: () => void;
  onGuardarNota: (nota: string) => void;
  onProgramar: () => void;
}) {
  const meta = ESTADO_META[alumno.estado];
  const toast = useToast();
  const [draft, setDraft] = useState(alumno.nota ?? "");

  const primerNombre = alumno.nombre.split(/[,\s]+/)[0];
  const enviarWhatsApp = () => {
    abrirWhatsApp(alumno);
    toast(`Abriendo WhatsApp de ${primerNombre}…`, "info");
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(!ultima && "border-b border-border-subtle", abierto && "bg-card-hover/40")}
    >
      {/* Cabecera de la fila */}
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-card-hover"
      >
        <Avatar name={alumno.nombre} size={44} />

        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold text-fg">{alumno.nombre}</div>
          <div className="mt-0.5 truncate text-[13px] text-fg-tertiary">
            {alumno.detalle ?? diasTexto(alumno.diasSinVenir)}
          </div>
        </div>

        {alumno.proximoSeguimiento && (
          <span className="hidden items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[12px] text-fg-secondary md:inline-flex">
            <CalendarClock size={13} className="text-fg-tertiary" />
            {alumno.proximoSeguimiento}
          </span>
        )}

        <Badge tone={meta.tone} pulse={alumno.estado === "riesgo"}>
          {meta.label}
        </Badge>

        <div className="hidden text-right sm:block">
          <div
            className={cn(
              "text-sm font-semibold tnum",
              alumno.diasSinVenir >= 14
                ? "text-danger"
                : alumno.diasSinVenir >= 7
                  ? "text-warning"
                  : "text-fg-secondary",
            )}
          >
            {alumno.diasSinVenir} {alumno.diasSinVenir === 1 ? "día" : "días"}
          </div>
          <div className="text-[11px] text-fg-tertiary">{alumno.unidadDias ?? "sin venir"}</div>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <IconButton title="Enviar WhatsApp" onClick={enviarWhatsApp}>
            <WhatsappIcon />
          </IconButton>
        </div>

        <ChevronDown
          size={18}
          className={cn(
            "shrink-0 text-fg-tertiary transition-transform duration-200",
            abierto && "rotate-180",
          )}
        />
      </button>

      {/* Panel expandido */}
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-5 px-5 pb-5 pt-1 md:grid-cols-[1.1fr_1fr]">
              {/* Columna izquierda: metadata */}
              <div className="grid grid-cols-2 gap-3">
                <Meta icon={<Clock3 size={15} />} label="Última visita" value={alumno.ultimaVisita} />
                <Meta
                  icon={<CheckCheck size={15} />}
                  label="Último contacto"
                  value={alumno.ultimoContacto ?? "Sin contactar"}
                />
                <Meta icon={<CreditCard size={15} />} label="Plan" value={alumno.plan} />
                <Meta
                  icon={<CalendarClock size={15} />}
                  label="Próximo seguimiento"
                  value={alumno.proximoSeguimiento ?? "Sin programar"}
                />
                <div className="col-span-2">
                  <Meta
                    icon={<WhatsappIcon size={14} />}
                    label="Teléfono"
                    value={alumno.telefono}
                  />
                </div>
              </div>

              {/* Columna derecha: nota + acciones */}
              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-1.5 text-[12px] font-medium text-fg-secondary">
                  <StickyNote size={14} className="text-fg-tertiary" />
                  Nota de seguimiento
                </label>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={3}
                  placeholder="Escribí una nota sobre este alumno…"
                  className="w-full resize-none rounded-[var(--radius-control)] border border-border-default bg-base px-3.5 py-2.5 text-[13px] leading-relaxed text-fg outline-none transition-colors duration-150 placeholder:text-fg-tertiary focus:border-accent/50 focus:shadow-[0_0_0_3px_rgba(50,255,126,0.12)]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" className="flex-1 sm:flex-none" onClick={enviarWhatsApp}>
                    <WhatsappIcon size={16} />
                    Enviar WhatsApp
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      onContactado();
                      toast("Marcado como contactado");
                    }}
                  >
                    <CheckCheck size={15} />
                    Marcar contactado
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      onProgramar();
                      toast("Seguimiento programado para mañana");
                    }}
                  >
                    <CalendarPlus size={15} />
                    Programar
                  </Button>
                  {draft !== (alumno.nota ?? "") && (
                    <button
                      onClick={() => {
                        onGuardarNota(draft);
                        toast("Nota guardada");
                      }}
                      className="ml-auto text-[12px] font-semibold text-accent hover:text-accent-hover"
                    >
                      Guardar nota
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Meta({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[12px] border border-border-subtle bg-base/40 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-fg-tertiary">
        <span className="text-fg-tertiary">{icon}</span>
        {label}
      </div>
      <div className="mt-1 truncate text-[13px] font-medium text-fg">{value}</div>
    </div>
  );
}
