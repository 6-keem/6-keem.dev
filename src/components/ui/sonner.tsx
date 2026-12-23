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
          "--width": "520px",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!text-sm !shadow-md !rounded-md",
          title: "!font-medium",
          description: "!text-muted-foreground",
          success: "[&_[data-icon]]:text-status-success",
          error: "[&_[data-icon]]:text-status-danger",
          warning: "[&_[data-icon]]:text-status-warning",
          info: "[&_[data-icon]]:text-status-info",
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
