import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const statusPillVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase transition-all duration-150 select-none",
  {
    variants: {
      status: {
        live: "border-tertiary/40 bg-secondary-container text-tertiary shadow-[0_0_12px_rgba(0,228,117,0.15)]",
        online: "border-tertiary/40 bg-secondary-container text-tertiary shadow-[0_0_12px_rgba(0,228,117,0.15)]",
        active: "border-primary/40 bg-primary-container/15 text-primary shadow-[0_0_12px_rgba(255,100,0,0.15)]",
        progress: "border-primary/40 bg-primary-container/15 text-primary shadow-[0_0_12px_rgba(255,100,0,0.15)]",
        completed: "border-secondary-container bg-secondary-container/90 text-secondary",
        review: "border-sky-500/30 bg-sky-500/15 text-sky-400",
        critical: "border-destructive/40 bg-destructive/15 text-destructive",
        warning: "border-warning-border bg-warning-container text-on-warning-container",
        neutral: "border-border-subtle bg-surface-container text-on-surface-variant",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px]",
        md: "px-2.5 py-0.5 text-[11px]",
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
  dotPulse = true,
  count,
  icon,
  children,
  ...props
}: StatusPillProps) {
  const dotColorMap: Record<string, string> = {
    live: "bg-tertiary shadow-[0_0_8px_currentColor]",
    online: "bg-tertiary shadow-[0_0_8px_currentColor]",
    active: "bg-primary shadow-[0_0_8px_currentColor]",
    progress: "bg-primary shadow-[0_0_8px_currentColor]",
    completed: "bg-secondary",
    review: "bg-sky-400",
    critical: "bg-destructive shadow-[0_0_8px_currentColor]",
    warning: "bg-warning",
    neutral: "bg-on-surface-variant",
  }

  const dotColor = dotColorMap[status || "neutral"] || "bg-current"

  return (
    <span
      className={cn(statusPillVariants({ status, size }), className)}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "size-1.5 rounded-full shrink-0",
            dotColor,
            dotPulse && "animate-pulse"
          )}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {label || children}
      {count !== undefined && (
        <span className="ml-1 opacity-75 font-mono text-[10px]">({count})</span>
      )}
    </span>
  )
}
