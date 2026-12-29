"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        duration: 3000,
        classNames: {
          toast: "lucid-toast",
          title: "lucid-toast-title",
          description: "lucid-toast-description",
          loader: "lucid-toast-loader",
          actionButton: "lucid-toast-action",
          cancelButton: "lucid-toast-cancel",
          closeButton: "lucid-toast-close",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
