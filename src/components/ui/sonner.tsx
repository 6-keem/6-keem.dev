"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "hsl(var(--popover))",
          "--normal-text": "hsl(var(--popover-foreground))",
          "--normal-border": "hsl(var(--border))",
          "--border-radius": "var(--radius)",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!text-sm !shadow-md !rounded-md",
          title: "!font-medium",
          description: "!text-muted-foreground",
          success: "[&_[data-icon]]:text-emerald-600 dark:[&_[data-icon]]:text-emerald-400 dark:[&_[data-icon]]:opacity-80",
          error: "[&_[data-icon]]:text-red-500 dark:[&_[data-icon]]:text-red-400 dark:[&_[data-icon]]:opacity-80",
          warning: "[&_[data-icon]]:text-amber-600 dark:[&_[data-icon]]:text-amber-400 dark:[&_[data-icon]]:opacity-80",
          info: "[&_[data-icon]]:text-blue-500 dark:[&_[data-icon]]:text-blue-400 dark:[&_[data-icon]]:opacity-80",
          default: "[&>[data-content]]:ml-[23px]",
          loading: "[&_[data-icon]]:text-muted-foreground",
          actionButton:
            "!bg-primary !text-primary-foreground !rounded-md !h-7 !px-2.5 !text-xs !font-medium",
          cancelButton:
            "!bg-secondary !text-secondary-foreground !rounded-md !h-7 !px-2.5 !text-xs !font-medium",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
