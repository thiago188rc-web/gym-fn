/**
 * cn — concatena clases ignorando valores falsy.
 * Mínimo y sin dependencias (no necesitamos clsx para este alcance).
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
