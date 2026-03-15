'use client'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'
import { useEffect } from 'react'

interface ModalProps {
  open: boolean
  onClose?: () => void
  title: string
  children: React.ReactNode
  className?: string
  /** If true, modal cannot be closed via overlay click or X button */
  required?: boolean
}

export function Modal({ open, onClose, title, children, className, required }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={required ? undefined : onClose}
      />
      <div className={cn(
        'relative bg-white w-full sm:rounded-2xl sm:max-w-lg shadow-2xl animate-in slide-in-from-bottom-4',
        'rounded-t-2xl',
        className
      )}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {!required && onClose && (
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          )}
          {required && (
            <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
              Action Required
            </span>
          )}
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
