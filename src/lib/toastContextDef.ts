import { createContext } from 'react'
import type { ToastType } from '@/components/ui/Toast'

export interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void
}

export const ToastContext = createContext<ToastContextValue>({ toast: () => {} })
