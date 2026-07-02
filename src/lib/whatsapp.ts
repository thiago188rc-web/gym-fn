/**
 * Integración de WhatsApp — abre el chat del alumno con un mensaje ya escrito.
 * Es la acción central del sistema de retención.
 */

import type { Alumno } from "@/services/excel/models";

/** Plantilla por defecto (Configuración podrá editarla más adelante). */
export function mensajeRetencion(alumno: Alumno): string {
  const nombre = alumno.nombre.split(/[,\s]+/)[0]; // primer nombre/apellido, prolijo
  const cuota =
    alumno.estado === "riesgo" || alumno.estado === "por-vencer"
      ? `Vimos que tenés la cuota pendiente. ¿Coordinamos para que sigas entrenando? 💪`
      : `¡Hace unos días que no te vemos por el gimnasio! ¿Todo bien? Te esperamos 💪`;
  return `Hola ${capitalizar(nombre)}, ¿cómo estás? ${cuota}\n\n— Fuerza Natural`;
}

/** Deja sólo dígitos del teléfono (formato que espera wa.me). */
function soloDigitos(tel: string): string {
  return tel.replace(/\D/g, "");
}

/** Abre WhatsApp (web/app) con el mensaje pre-cargado. */
export function abrirWhatsApp(alumno: Alumno): void {
  const texto = encodeURIComponent(mensajeRetencion(alumno));
  const num = soloDigitos(alumno.telefono);
  // Con número → chat directo. Sin número → WhatsApp abre para elegir contacto.
  const url = num ? `https://wa.me/${num}?text=${texto}` : `https://wa.me/?text=${texto}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function capitalizar(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s;
}
