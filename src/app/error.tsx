'use client'

import { useEffect } from 'react'
import { PageErrorFallback } from '@/components/ErrorBoundary'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Page error:', error)
  }, [error])

  return <PageErrorFallback error={error} reset={reset} />
}
