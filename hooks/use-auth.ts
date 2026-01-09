"use client"

import { useState, useEffect, useCallback } from "react"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged, type User, signOut as firebaseSignOut } from "firebase/auth"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser)
        setLoading(false)
      },
      (error) => {
        setError(error.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [])

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth)
    } catch (err: any) {
      setError(err.message)
    }
  }, [])

  return { user, loading, error, signOut }
}
