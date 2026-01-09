"use client"

import type React from "react"

import { useState } from "react"
import type { User } from "firebase/auth"
import { db } from "@/lib/firebase"
import { setDoc, doc } from "firebase/firestore"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Upload } from "lucide-react"
import { Input } from "@/components/ui/input"

interface SettingsProps {
  user: User | null
  currentSettings: any
}

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "LKR", symbol: "Rs", name: "Sri Lankan Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona" },
  { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar" },
]

const COLOR_SCHEMES = [
  { name: "Blue", primary: "#3b82f6", secondary: "#1e40af" },
  { name: "Purple", primary: "#a855f7", secondary: "#7e22ce" },
  { name: "Green", primary: "#10b981", secondary: "#047857" },
  { name: "Red", primary: "#ef4444", secondary: "#dc2626" },
  { name: "Slate", primary: "#64748b", secondary: "#334155" },
  { name: "Orange", primary: "#f97316", secondary: "#ea580c" },
]

export function Settings({ user, currentSettings }: SettingsProps) {
  const { toast } = useToast()
  const [settings, setSettings] = useState({
    companyName: "Paradise Foods",
    currency: "USD",
    colorScheme: "Blue",
    logo: "",
    theme: "light",
    notificationsEnabled: true,
    notifyLowStock: true,
    notifyOutOfStock: true,
    lowStockThreshold: 10,
    ...currentSettings,
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    try {
      const settingsRef = doc(db, "users", user.uid, "settings", "preferences")
      await setDoc(settingsRef, settings)
      console.log("[v0] Settings saved successfully")
      toast({ title: "Settings saved successfully!" })
      setSaving(false)
    } catch (error) {
      console.log("[v0] Error saving settings:", error)
      toast({ title: "Failed to save settings", variant: "destructive" })
      setSaving(false)
    }
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        setSettings({ ...settings, logo: result })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Settings</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Currency</label>
            <Select value={settings.currency} onValueChange={(value) => setSettings({ ...settings, currency: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((curr) => (
                  <SelectItem key={curr.code} value={curr.code}>
                    {curr.code} - {curr.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Color Scheme</label>
            <div className="grid grid-cols-3 gap-3">
              {COLOR_SCHEMES.map((scheme) => (
                <button
                  key={scheme.name}
                  onClick={() => setSettings({ ...settings, colorScheme: scheme.name })}
                  className={`p-4 rounded-lg border-2 transition ${
                    settings.colorScheme === scheme.name
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: scheme.primary }} />
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: scheme.secondary }} />
                  </div>
                  <p className="text-sm font-medium">{scheme.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Upload Logo</label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary transition">
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" id="logo-upload" />
              <label htmlFor="logo-upload" className="cursor-pointer block">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Click to upload logo (PNG, JPG, etc.)</p>
              </label>
            </div>
            {settings.logo && (
              <div className="mt-4">
                <img
                  src={settings.logo || "/placeholder.svg"}
                  alt="Logo preview"
                  className="w-16 h-16 rounded border"
                />
              </div>
            )}
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Notifications</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Enable Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive alerts for stock updates</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                    settings.notificationsEnabled ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                      settings.notificationsEnabled ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {settings.notificationsEnabled && (
                <>
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">Low Stock Alerts</p>
                      <p className="text-sm text-muted-foreground">Alert when items fall below threshold</p>
                    </div>
                    <button
                      onClick={() => setSettings({ ...settings, notifyLowStock: !settings.notifyLowStock })}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                        settings.notifyLowStock ? "bg-orange-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                          settings.notifyLowStock ? "translate-x-7" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">Out of Stock Alerts</p>
                      <p className="text-sm text-muted-foreground">Alert when items are out of stock</p>
                    </div>
                    <button
                      onClick={() => setSettings({ ...settings, notifyOutOfStock: !settings.notifyOutOfStock })}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                        settings.notifyOutOfStock ? "bg-red-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                          settings.notifyOutOfStock ? "translate-x-7" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Low Stock Threshold</label>
                    <Input
                      type="number"
                      min="1"
                      value={settings.lowStockThreshold}
                      onChange={(e) => setSettings({ ...settings, lowStockThreshold: Number.parseInt(e.target.value) })}
                      className="max-w-xs"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Items below this quantity will trigger low stock alerts
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4">Account Info</h3>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="text-sm font-medium text-foreground">{user?.email}</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
