"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-white group-[.toaster]:text-neutral-900 group-[.toaster]:border-gray-200 group-[.toaster]:shadow-[0_8px_30px_rgb(0,0,0,0.12)] group-[.toaster]:rounded-xl font-sans px-5 py-4",
          description: "group-[.toast]:text-neutral-500 font-medium text-sm mt-1.5",
          title: "font-bold text-[15px] tracking-tight",
          actionButton: "group-[.toast]:bg-black group-[.toast]:text-white font-bold rounded-lg px-5 py-2.5 text-xs uppercase tracking-wider hover:bg-neutral-800 transition-all active:scale-95 ml-auto",
          cancelButton: "group-[.toast]:bg-neutral-100 group-[.toast]:text-neutral-600 font-bold rounded-lg px-5 py-2.5 text-xs uppercase tracking-wider hover:bg-neutral-200 transition-all active:scale-95",
          error: "group-[.toaster]:bg-rose-50 group-[.toaster]:text-rose-600 group-[.toaster]:border-rose-200",
          success: "group-[.toaster]:bg-emerald-50 group-[.toaster]:text-emerald-700 group-[.toaster]:border-emerald-200",
          warning: "group-[.toaster]:bg-amber-50 group-[.toaster]:text-amber-700 group-[.toaster]:border-amber-200",
          info: "group-[.toaster]:bg-blue-50 group-[.toaster]:text-blue-700 group-[.toaster]:border-blue-200",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
