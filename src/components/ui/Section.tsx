import type { ReactNode } from "react";
import { Card } from "./Card";

/** Card de sección con cabecera (título + acción opcional) y cuerpo. */
export function Section({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between px-6 pb-3 pt-5">
        <h2 className="eyebrow">{title}</h2>
        {action}
      </div>
      <div className={bodyClassName ?? "px-3 pb-3"}>{children}</div>
    </Card>
  );
}
