import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Status discreto: superfície neutra, ponto colorido carrega o significado.
// O pulso fica reservado ao que é realmente ao vivo (`live` / `online`).
const statusPillVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors select-none",
  {
    variants: {
      status: {
        live: "border-border-subtle bg-surface-container text-on-surface",
        online: "border-border-subtle bg-surface-container text-on-surface",
        active: "border-primary/25 bg-primary-container/10 text-primary",
        progress: "border-primary/25 bg-primary-container/10 text-primary",
        completed: "border-border-subtle bg-secondary-container text-secondary",
        review: "border-border-subtle bg-surface-container text-on-surface-variant",
        critical: "border-destructive/25 bg-destructive/10 text-destructive",
        warning: "border-warning-border bg-warning-container text-on-warning-container",
        neutral: "border-border-subtle bg-surface-container text-on-surface-variant",
      },
      size: {
        sm: "px-1.5 py-0.5 text-[11px]",
        md: "px-2 py-0.5 text-xs",
        lg: "px-3 py-1 text-xs",
      },
    },
    defaultVariants: {
      status: "neutral",
      size: "md",
    },
  }
)

export interface StatusPillProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusPillVariants> {
  label?: string
  dot?: boolean
  dotPulse?: boolean
  count?: number | string
  icon?: React.ReactNode
}

export function StatusPill({
  className,
  status = "neutral",
  size = "md",
  label,
  dot = true,
  dotPulse,
  count,
  icon,
  children,
  ...props
}: StatusPillProps) {
  const dotColorMap: Record<string, string> = {
    live: "bg-tertiary",
    online: "bg-tertiary",
    active: "bg-primary",
    progress: "bg-primary",
    completed: "bg-secondary",
    review: "bg-on-surface-variant",
    critical: "bg-destructive",
    warning: "bg-warning",
    neutral: "bg-on-surface-variant/60",
  }

  const dotColor = dotColorMap[status || "neutral"] || "bg-current"
  const isLive = status === "live" || status === "online"
  const shouldPulse = dotPulse ?? isLive

  return (
    <span
      className={cn(statusPillVariants({ status, size }), className)}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5 shrink-0">
          {shouldPulse && (
            <span
              className={cn(
                "absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping [animation-duration:2s]",
                dotColor
              )}
            />
          )}
          <span className={cn("relative size-1.5 rounded-full", dotColor)} />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {label || children}
      {count !== undefined && (
        <span className="ml-1 font-mono text-[11px] text-on-surface-variant tabular-nums">{count}</span>
      )}
    </span>
  )
}
