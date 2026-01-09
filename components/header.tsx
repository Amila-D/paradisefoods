"use client"

import type { User } from "firebase/auth"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, Moon, Sun, UserIcon } from "lucide-react"

const DEFAULT_LOGO = "/paradise-logo.jpg"

interface HeaderProps {
  user: User | null
  onSignOut: () => void
  onThemeChange: (theme: "light" | "dark") => void
  currentTheme: "light" | "dark"
  logo?: string
  companyName: string
}

export function Header({ user, onSignOut, onThemeChange, currentTheme, logo, companyName }: HeaderProps) {
  const displayLogo = logo || DEFAULT_LOGO

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {displayLogo ? (
            <img src={displayLogo || "/placeholder.svg"} alt={companyName} className="w-10 h-10 rounded object-cover" />
          ) : (
            <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
              <span className="text-white font-bold text-sm">{companyName[0]}</span>
            </div>
          )}
          <h1 className="text-xl font-bold text-foreground">{companyName}</h1>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onThemeChange(currentTheme === "light" ? "dark" : "light")}
          >
            {currentTheme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <UserIcon className="w-4 h-4 mr-2" />
                {user?.email?.split("@")[0]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem disabled>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
