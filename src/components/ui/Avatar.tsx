import { avatarColor, initials } from "@/lib/avatar";
import { cn } from "@/lib/cn";

type AvatarProps = {
  name: string;
  size?: number;
  ring?: boolean;
  className?: string;
};

export function Avatar({ name, size = 40, ring = false, className }: AvatarProps) {
  const { bg, fg } = avatarColor(name);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-[12px] font-semibold",
        ring && "ring-1 ring-white/5",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: bg,
        color: fg,
        fontSize: size * 0.36,
        letterSpacing: "0.01em",
      }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
