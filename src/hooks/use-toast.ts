
"use client"

import * as React from "react"
import type { ToastActionElement, ToastProps } from "@/components/ui/toast"

const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 1000000;

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
}

type Toasts = ToasterToast[]

export const ToastContext = React.createContext<{
  toasts: Toasts;
  toast: (props: Omit<ToasterToast, "id">) => void;
  dismiss: (id: string) => void;
} | undefined>(undefined);


export const useToast = () => {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}
