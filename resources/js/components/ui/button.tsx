import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive active:scale-[0.98] select-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary-container text-white shadow-[0_4px_20px_rgba(255,100,0,0.35)] hover:bg-primary-container/90 hover:shadow-[0_6px_24px_rgba(255,100,0,0.45)] font-semibold",
        sunrise:
          "bg-primary-container text-white shadow-[0_4px_20px_rgba(255,100,0,0.35)] hover:bg-primary-container/90 hover:shadow-[0_6px_24px_rgba(255,100,0,0.45)] font-semibold",
        glass:
          "bg-surface-container-high/70 hover:bg-surface-container-highest text-on-surface border border-border-glass backdrop-blur-md shadow-xs",
        emerald:
          "bg-secondary-container/80 text-tertiary border border-tertiary/40 hover:border-tertiary hover:shadow-[0_0_16px_rgba(0,228,117,0.35)] font-semibold",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-border-subtle bg-surface-container/60 hover:bg-surface-container-high hover:border-border-glass text-on-surface shadow-xs",
        secondary:
          "bg-secondary-container text-on-secondary-container shadow-xs hover:bg-secondary-container/80 border border-secondary-container",
        ghost: "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-lg px-3 text-xs has-[>svg]:px-2.5",
        lg: "h-11 rounded-xl px-6 text-base has-[>svg]:px-4",
        pill: "h-9 rounded-full px-5 py-1.5 text-xs uppercase tracking-wider font-semibold",
        icon: "size-9 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
