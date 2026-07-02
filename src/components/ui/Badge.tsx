import { cn } from "@/lib/cn";

export type BadgeTone = "success" | "danger" | "warning" | "info" | "neutral";

const tones: Record<BadgeTone, { dot: string; text: string; bg: string }> = {
  success: { dot: "bg-success", text: "text-success", bg: "bg-success/12" },
  danger: { dot: "bg-danger", text: "text-danger", bg: "bg-danger/12" },
  warning: { dot: "bg-warning", text: "text-warning", bg: "bg-warning/12" },
  info: { dot: "bg-info", text: "text-info", bg: "bg-info/12" },
  neutral: { dot: "bg-fg-tertiary", text: "text-fg-secondary", bg: "bg-white/5" },
};

export function Badge({
  children,
  tone = "neutral",
  pulse = false,
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  pulse?: boolean;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium",
        t.bg,
        t.text,
        className,
      )}
    >
      <span className={cn("relative h-1.5 w-1.5 rounded-full", t.dot)}>
        {pulse && (
          <span
            className={cn("absolute inset-0 animate-ping rounded-full opacity-60", t.dot)}
          />
        )}
      </span>
      {children}
    </span>
  );
}
