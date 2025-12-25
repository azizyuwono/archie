import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100",
        "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
        "focus:outline-none focus:ring-[3px] focus:ring-violet-500/15 dark:focus:ring-violet-400/20 focus:border-violet-500 dark:focus:border-violet-400 focus:bg-zinc-50/50 dark:focus:bg-zinc-800",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-zinc-50 dark:disabled:bg-zinc-900",
        "transition-all duration-200 ease-in-out shadow-sm hover:border-zinc-300 dark:hover:border-zinc-600",
        className
      )}
      {...props}
    />
  )
}

export { Input }
