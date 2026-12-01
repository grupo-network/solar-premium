import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none transition-colors select-none",
  {
    variants: {
      variant: {
        default:
          "border-primary/25 bg-primary-container/10 text-primary",
        sunrise:
          "border-primary/25 bg-primary-container/10 text-primary",
        secondary:
          "border-border-subtle bg-secondary-container text-on-secondary-container",
        forest:
          "border-border-subtle bg-secondary-container text-secondary",
        emerald:
          "border-tertiary/25 bg-tertiary/10 text-tertiary",
        live:
          "border-tertiary/25 bg-tertiary/10 text-tertiary",
        destructive:
          "border-destructive/25 bg-destructive/10 text-destructive",
        warning:
          "border-warning-border bg-warning-container text-on-warning-container",
        outline:
          "border-border-subtle bg-transparent text-on-surface-variant hover:border-border-glass",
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
            "size-1.5 rounded-full",
            dotColor || (variant === "destructive" ? "bg-destructive" : variant === "warning" ? "bg-warning" : variant === "sunrise" || variant === "default" ? "bg-primary" : "bg-tertiary")
          )}
        />
      )}
      {children}
    </Comp>
  )
}

export { Badge, badgeVariants }
