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
        "flex items-center bg-surface-container-low p-1 rounded-xl shadow-sm border border-border-subtle",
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
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer select-none",
              isActive
                ? "bg-surface-container-high text-primary font-semibold shadow-xs"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
            )}
          >
            <Icon className="size-3.5" />
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
