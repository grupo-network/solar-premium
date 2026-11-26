import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none transition-[color,box-shadow] select-none tracking-wider uppercase",
  {
    variants: {
      variant: {
        default:
          "border-primary/30 bg-primary-container/15 text-primary",
        sunrise:
          "border-primary/30 bg-primary-container/15 text-primary shadow-[0_0_12px_rgba(255,100,0,0.15)]",
        secondary:
          "border-secondary/30 bg-secondary-container text-on-secondary-container",
        forest:
          "border-secondary-container bg-secondary-container/80 text-secondary",
        emerald:
          "border-tertiary/40 bg-secondary-container text-tertiary shadow-[0_0_12px_rgba(0,228,117,0.15)]",
        live:
          "border-tertiary/40 bg-secondary-container text-tertiary font-bold shadow-[0_0_12px_rgba(0,228,117,0.2)]",
        destructive:
          "border-destructive/30 bg-destructive/15 text-destructive",
        warning:
          "border-warning-border bg-warning-container text-on-warning-container",
        outline:
          "border-border-subtle bg-surface-container/60 text-on-surface-variant hover:border-border-glass",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean
  dot?: boolean
  dotColor?: string
}

function Badge({
  className,
  variant,
  dot = false,
  dotColor,
  asChild = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "size-1.5 rounded-full animate-pulse shadow-[0_0_8px_currentColor]",
            dotColor || (variant === "destructive" ? "bg-destructive" : variant === "warning" ? "bg-warning" : variant === "sunrise" || variant === "default" ? "bg-primary" : "bg-tertiary")
          )}
        />
      )}
      {children}
    </Comp>
  )
}

export { Badge, badgeVariants }
