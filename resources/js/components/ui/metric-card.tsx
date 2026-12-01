import * as React from "react"
import { cn } from "@/lib/utils"

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  /** Variação já formatada, por exemplo "+14,8%" */
  trend?: string
  trendDirection?: "up" | "down" | "neutral"
  /** Referência da variação, por exemplo "vs. último ciclo" */
  trendLabel?: string
  /** Mantido por compatibilidade; cartões de número não exibem ícone */
  icon?: React.ComponentType<{ className?: string }>
  /** Mantido por compatibilidade */
  iconColor?: "primary" | "tertiary" | "secondary" | "warning" | "muted"
  /** Meta única em porcentagem (0–100), exibida como barra fina */
  progress?: number
  /** Mantido por compatibilidade */
  sparklineColor?: "primary" | "tertiary" | "secondary"
  footer?: React.ReactNode
  /** Mantido por compatibilidade */
  rimLight?: boolean
}

export function MetricCard({
  className,
  title,
  value,
  trend,
  trendDirection = "up",
  trendLabel,
  icon: _icon,
  iconColor: _iconColor,
  progress,
  sparklineColor: _sparklineColor,
  footer,
  rimLight: _rimLight,
  ...props
}: MetricCardProps) {
  const trendColor =
    trendDirection === "up"
      ? "text-tertiary"
      : trendDirection === "down"
      ? "text-destructive"
      : "text-on-surface-variant"

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface-container-low p-5",
        className
      )}
      {...props}
    >
      <span className="text-sm text-on-surface-variant">{title}</span>

      <span className="font-headline text-3xl leading-none font-normal text-on-surface tabular-nums">
        {value}
      </span>

      {progress !== undefined && (
        <div
          className="h-1 w-full overflow-hidden rounded-full bg-surface-container-highest"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-secondary"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}

      {(trend || trendLabel || footer) && (
        <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span className="truncate">
            {trend && <span className={cn("font-medium tabular-nums", trendColor)}>{trend}</span>}
            {trend && trendLabel && " "}
            {trendLabel}
          </span>
          {footer && <div className="flex shrink-0 items-center">{footer}</div>}
        </div>
      )}
    </div>
  )
}
