'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

interface UseRequireAuthOptions {
  redirectTo?: string
  redirectIfFound?: boolean
}

interface UseRequireAuthResult {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
}

/**
 * Hook to require authentication on a page.
 * Redirects to login if not authenticated.
 *
 * @param options - Configuration options
 * @param options.redirectTo - Where to redirect if not authenticated (default: '/login')
 * @param options.redirectIfFound - If true, redirect when user IS found (for login/signup pages)
 *
 * @example
 * ```tsx
 * function ProtectedPage() {
 *   const { user, loading, isAuthenticated } = useRequireAuth()
 *
 *   if (loading) return <LoadingSkeleton />
 *   if (!isAuthenticated) return null // Will redirect
 *
 *   return <div>Welcome, {user.email}</div>
 * }
 * ```
 */
export function useRequireAuth(options: UseRequireAuthOptions = {}): UseRequireAuthResult {
  const { redirectTo = '/login', redirectIfFound = false } = options
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser()

        setUser(currentUser)

        // Handle redirect logic
        if (redirectIfFound && currentUser) {
          // For login/signup pages - redirect away if already logged in
          router.push('/today')
        } else if (!redirectIfFound && !currentUser) {
          // For protected pages - redirect to login if not authenticated
          router.push(redirectTo)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        if (!redirectIfFound) {
          router.push(redirectTo)
        }
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null
        setUser(currentUser)

        if (event === 'SIGNED_OUT' && !redirectIfFound) {
          router.push(redirectTo)
        } else if (event === 'SIGNED_IN' && redirectIfFound) {
          router.push('/today')
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [router, redirectTo, redirectIfFound, supabase.auth])

  return {
    user,
    loading,
    isAuthenticated: !!user,
  }
}

/**
 * Hook for pages that should redirect away if user is authenticated
 * (e.g., login, signup pages)
 */
export function useRedirectIfAuthenticated() {
  return useRequireAuth({ redirectIfFound: true })
}
