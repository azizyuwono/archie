"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, toast } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
    const { theme = "system" } = useTheme()

    return (
        <Sonner
            theme={theme as ToasterProps["theme"]}
            className="toaster group"
            toastOptions={{
                classNames: {
                    toast:
                        "group toast group-[.toaster]:bg-white dark:group-[.toaster]:bg-zinc-900 group-[.toaster]:text-zinc-900 dark:group-[.toaster]:text-zinc-100 group-[.toaster]:border-zinc-200 dark:group-[.toaster]:border-zinc-700 group-[.toaster]:shadow-lg group-[.toaster]:rounded-xl",
                    description: "group-[.toast]:text-zinc-500 dark:group-[.toast]:text-zinc-400",
                    actionButton:
                        "group-[.toast]:bg-zinc-900 dark:group-[.toast]:bg-zinc-100 group-[.toast]:text-white dark:group-[.toast]:text-zinc-900",
                    cancelButton:
                        "group-[.toast]:bg-zinc-100 dark:group-[.toast]:bg-zinc-800 group-[.toast]:text-zinc-600 dark:group-[.toast]:text-zinc-400",
                    success: "group-[.toaster]:border-green-200 dark:group-[.toaster]:border-green-800 group-[.toaster]:bg-green-50 dark:group-[.toaster]:bg-green-900/30",
                    error: "group-[.toaster]:border-red-200 dark:group-[.toaster]:border-red-800 group-[.toaster]:bg-red-50 dark:group-[.toaster]:bg-red-900/30",
                },
            }}
            {...props}
        />
    )
}

export { Toaster, toast }
