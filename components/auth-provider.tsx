"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import type { AuthUser } from "@/lib/types"

const AuthContext = createContext<{
  user: AuthUser | null
  loading: boolean
  setUser: (user: AuthUser | null) => void
} | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setSessionUser] = useState<AuthUser | null | undefined>(undefined)
  const activeRequest = useRef<AbortController | null>(null)

  const setUser = useCallback((nextUser: AuthUser | null) => {
    activeRequest.current?.abort()
    setSessionUser(nextUser)
  }, [])

  useEffect(() => {
    async function loadSession() {
      activeRequest.current?.abort()
      const controller = new AbortController()
      activeRequest.current = controller

      try {
        const response = await fetch("/api/auth/session", { signal: controller.signal, cache: "no-store" })
        if (!response.ok) throw new Error("Session request failed")
        const { user: sessionUser } = await response.json()
        if (!controller.signal.aborted) setSessionUser(sessionUser ?? null)
      } catch {
        if (!controller.signal.aborted) setSessionUser(current => current ?? null)
      }
    }

    void loadSession()
    window.addEventListener("focus", loadSession)
    return () => {
      window.removeEventListener("focus", loadSession)
      activeRequest.current?.abort()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user: user ?? null, loading: user === undefined, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error("AuthProvider is required")
  return auth
}
