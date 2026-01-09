"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { auth, isFirebaseInitialized } from "@/lib/firebase"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Lock, Mail, AlertTriangle } from "lucide-react"

export function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [firebaseReady, setFirebaseReady] = useState(false)

  useEffect(() => {
    if (isFirebaseInitialized && auth) {
      setFirebaseReady(true)
      console.log("[v0] Firebase is ready for authentication")
    } else {
      console.error("[v0] Firebase initialization failed or auth is null")
      setError("Firebase configuration error. Please check your environment variables.")
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!firebaseReady || !auth) {
        setError("Firebase is not properly initialized. Please refresh the page.")
        console.error("[v0] Firebase not ready for auth")
        return
      }

      if (!email || !password) {
        setError("Please enter both email and password")
        return
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters")
        return
      }

      if (isSignUp) {
        console.log("[v0] Attempting sign up with email:", email)
        await createUserWithEmailAndPassword(auth, email, password)
        console.log("[v0] Sign up successful")
      } else {
        console.log("[v0] Attempting sign in with email:", email)
        await signInWithEmailAndPassword(auth, email, password)
        console.log("[v0] Sign in successful")
      }
    } catch (err: any) {
      console.error("[v0] Auth error:", err.code, err.message)
      const errorMessages: Record<string, string> = {
        "auth/configuration-not-found":
          "Email/Password authentication is not enabled in your Firebase Console. Please:\n1. Go to Firebase Console > Authentication\n2. Click 'Get Started' or 'Enable'\n3. Select 'Email/Password' and toggle ON\n4. Save and refresh this page",
        "auth/email-already-in-use": "Email is already registered. Please sign in instead.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password is too weak. Please use at least 6 characters.",
        "auth/user-not-found": "Email not found. Please sign up first.",
        "auth/wrong-password": "Incorrect password. Please try again.",
        "auth/too-many-requests": "Too many failed attempts. Please try again later.",
      }
      setError(errorMessages[err.code] || err.message || "Authentication failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-slate-800 border-slate-700 p-8">
          <div className="flex flex-col items-center justify-center mb-8">
            <img src="/paradise-foods-logo.jpg" alt="Paradise Foods" className="w-20 h-20 object-contain mb-4" />
            <h1 className="text-3xl font-bold text-white text-center">Paradise Foods</h1>
            <p className="text-sm text-slate-400 mt-2">Inventory Manager</p>
          </div>

          <h2 className="text-xl font-semibold text-white mb-6 text-center">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                required
                disabled={!firebaseReady}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Lock className="w-4 h-4 inline mr-2" />
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                required
                disabled={!firebaseReady}
              />
            </div>

            {!firebaseReady && (
              <Alert className="bg-red-900 border-red-700">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-red-200">
                  Firebase is not configured. Check your environment variables in the Vars section.
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <div className="p-3 bg-red-900 border border-red-700 rounded-lg text-red-200 text-sm whitespace-pre-wrap">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !firebaseReady}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            disabled={!firebaseReady}
            className="w-full text-center text-blue-400 text-sm mt-4 hover:text-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
          </button>
        </Card>
      </div>
    </div>
  )
}
