'use client'

import { Toaster } from 'sonner'

export function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 4000,
        classNames: {
          toast: 'bg-white dark:bg-gray-800 border dark:border-gray-700',
          title: 'text-gray-900 dark:text-gray-100',
          description: 'text-gray-500 dark:text-gray-400',
          success: 'border-green-200 dark:border-green-800',
          error: 'border-red-200 dark:border-red-800',
        },
      }}
    />
  )
}
