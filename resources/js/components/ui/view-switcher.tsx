import * as React from "react"
import { List, Kanban, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"

export type ViewMode = "list" | "kanban" | "calendar"

export interface ViewSwitcherProps {
  value: ViewMode
  onChange: (mode: ViewMode) => void
  availableModes?: ViewMode[]
  className?: string
}

export function ViewSwitcher({
  value,
  onChange,
  availableModes = ["list", "kanban", "calendar"],
  className,
}: ViewSwitcherProps) {
  const modeConfig = {
    list: { label: "Lista", icon: List },
    kanban: { label: "Kanban", icon: Kanban },
    calendar: { label: "Calendário", icon: Calendar },
  }

  return (
    <div
      className={cn(
        "flex items-center gap-0.5 bg-surface-container-low p-1 rounded-lg border border-border-subtle",
        className
      )}
    >
      {availableModes.map((mode) => {
        const item = modeConfig[mode]
        const Icon = item.icon
        const isActive = value === mode

        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            className={cn(
              "h-7 px-3 rounded-md text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-surface-container-high text-on-surface"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
            )}
          >
            <Icon className="size-4" strokeWidth={1.75} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
