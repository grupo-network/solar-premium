import * as React from "react"

import { cn } from "@/lib/utils"

interface CardProps extends React.ComponentProps<"div"> {
  variant?: "default" | "lowest" | "low" | "high" | "highest" | "glass" | "elevated"
  rimLight?: boolean
}

function Card({ className, variant = "default", rimLight = false, ...props }: CardProps) {
  const variantStyles = {
    default: "bg-surface-container text-on-surface border-border-subtle",
    lowest: "bg-surface-container-lowest text-on-surface border-border-subtle",
    low: "bg-surface-container-low text-on-surface border-border-subtle",
    high: "bg-surface-container-high text-on-surface border-border-glass",
    highest: "bg-surface-container-highest text-on-surface border-border-glass",
    glass: "bg-surface-container-low text-on-surface border-border-subtle",
    elevated: "bg-surface-container-high text-on-surface border-border-glass shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]",
  }

  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-2xl border py-6 transition-colors duration-150",
        variantStyles[variant] || "bg-card text-card-foreground border-border",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 px-6", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-tight font-medium", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-on-surface-variant text-sm", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
