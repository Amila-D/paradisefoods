"use client"
import { AuthPage } from "@/components/auth-page"
import { DashboardApp } from "@/components/dashboard-app"
import { useAuth } from "@/hooks/use-auth"
import { Spinner } from "@/components/ui/spinner"

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Spinner />
      </div>
    )
  }

  return user ? <DashboardApp /> : <AuthPage />
}
