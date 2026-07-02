import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

export function SearchInput({
  placeholder = "Buscar alumno…",
  value,
  onChange,
  shortcut = "⌘K",
  className,
}: {
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
  shortcut?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group flex h-11 items-center gap-2.5 rounded-[var(--radius-control)] border border-border-default bg-base px-3.5 transition-colors duration-150 focus-within:border-accent/50 focus-within:shadow-[0_0_0_3px_rgba(50,255,126,0.12)]",
        className,
      )}
    >
      <Search size={17} className="shrink-0 text-fg-tertiary" strokeWidth={1.75} />
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-fg-tertiary"
      />
      {shortcut && (
        <kbd className="hidden shrink-0 items-center rounded-md border border-border-default bg-surface px-1.5 py-0.5 text-[11px] font-medium text-fg-tertiary sm:inline-flex">
          {shortcut}
        </kbd>
      )}
    </div>
  );
}
