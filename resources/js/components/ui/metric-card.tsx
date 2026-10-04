import * as React from "react"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  trend?: string
  trendDirection?: "up" | "down" | "neutral"
  trendLabel?: string
  icon?: React.ComponentType<{ className?: string }>
  iconColor?: "primary" | "tertiary" | "secondary" | "warning" | "muted"
  progress?: number
  sparklineColor?: "primary" | "tertiary" | "secondary"
  footer?: React.ReactNode
  rimLight?: boolean
}

export function MetricCard({
  className,
  title,
  value,
  trend,
  trendDirection = "up",
  trendLabel,
  icon: Icon,
  iconColor = "primary",
  progress,
  sparklineColor = "primary",
  footer,
  rimLight = true,
  ...props
}: MetricCardProps) {
  const iconColorStyles = {
    primary: "bg-surface-container-highest text-primary-container",
    tertiary: "bg-surface-container-highest text-tertiary",
    secondary: "bg-surface-container-highest text-secondary",
    warning: "bg-surface-container-highest text-amber-500",
    muted: "bg-surface-container-highest text-on-surface-variant",
  }

  const progressBarColors = {
    primary: "bg-primary-container",
    tertiary: "bg-tertiary",
    secondary: "bg-secondary",
  }

  const TrendIcon =
    trendDirection === "up"
      ? TrendingUp
      : trendDirection === "down"
      ? TrendingDown
      : Minus

  const trendColor =
    trendDirection === "up"
      ? "text-primary"
      : trendDirection === "down"
      ? "text-destructive"
      : "text-on-surface-variant"

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-surface-container-low p-5 border border-border-subtle shadow-sm hover:shadow-md transition-all duration-200 group flex flex-col justify-between",
        rimLight && "shadow-top-rim",
        className
      )}
      {...props}
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            {title}
          </span>
          {Icon && (
            <div
              className={cn(
                "size-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                iconColorStyles[iconColor]
              )}
            >
              <Icon className="size-4" />
            </div>
          )}
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-headline text-2xl lg:text-3xl font-semibold tracking-tight text-on-surface">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-label text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-container-high/60",
                trendColor
              )}
            >
              <TrendIcon className="size-3" />
              {trend}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3">
        {progress !== undefined && (
          <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", progressBarColors[sparklineColor])}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}

        {(trendLabel || footer) && (
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border-subtle text-xs text-on-surface-variant">
            {trendLabel && <span className="font-body text-[11px]">{trendLabel}</span>}
            {footer && <div className="ml-auto flex items-center">{footer}</div>}
          </div>
        )}
      </div>
    </div>
  )
}
