/**
 * Avatar determinístico: del nombre derivamos iniciales y un color estable.
 * Sin fotos de usuario — consistente y premium (ver DESIGN.md §9).
 */

const PALETTE = [
  { bg: "rgba(50,255,126,0.14)", fg: "#5dffa0" }, // verde
  { bg: "rgba(91,141,239,0.16)", fg: "#8fb4ff" }, // azul
  { bg: "rgba(245,181,68,0.16)", fg: "#ffce7a" }, // ámbar
  { bg: "rgba(236,114,222,0.16)", fg: "#f3a6ec" }, // magenta
  { bg: "rgba(94,234,212,0.16)", fg: "#8af0e0" }, // teal
  { bg: "rgba(167,139,250,0.18)", fg: "#c3b1ff" }, // violeta
];

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function avatarColor(name: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
