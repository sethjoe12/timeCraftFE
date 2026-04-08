import { useContext } from 'react'
import { ToastContext } from './toastContextDef'

export function useToast() {
  return useContext(ToastContext)
}
