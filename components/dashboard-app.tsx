"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { db } from "@/lib/firebase"
import { collection, query, onSnapshot, setDoc, doc, updateDoc, deleteDoc } from "firebase/firestore"
import { Dashboard } from "@/components/dashboard"
import { Inventory } from "@/components/inventory"
import { AddItem } from "@/components/add-item"
import { Categories } from "@/components/categories"
import { Settings } from "@/components/settings"
import { Reports } from "@/components/reports"
import { Analytics } from "@/components/analytics"
import { Header } from "@/components/header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { BarChart3, Package, Plus, Tag, SettingsIcon, FileText, TrendingUp, Info } from "lucide-react"
import { About } from "@/components/about"

const COLOR_SCHEMES: Record<string, { primary: string; secondary: string; accent: string }> = {
  Blue: { primary: "#3b82f6", secondary: "#1e40af", accent: "#0ea5e9" },
  Purple: { primary: "#a855f7", secondary: "#7e22ce", accent: "#d946ef" },
  Green: { primary: "#10b981", secondary: "#047857", accent: "#34d399" },
  Red: { primary: "#ef4444", secondary: "#dc2626", accent: "#f87171" },
  Slate: { primary: "#64748b", secondary: "#334155", accent: "#94a3b8" },
  Orange: { primary: "#f97316", secondary: "#ea580c", accent: "#fb923c" },
}

export function DashboardApp() {
  const { user, signOut } = useAuth()
  const { toast } = useToast()
  const [inventory, setInventory] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [settings, setSettings] = useState<any>(null)
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [activeTab, setActiveTab] = useState("dashboard")
  const [itemFilter, setItemFilter] = useState<string | null>(null)
  const [notifiedItems, setNotifiedItems] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!db) return

    const inventoryRef = collection(db, "inventory")
    const q = query(inventoryRef)

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        setInventory(items)

        if (settings?.notificationsEnabled) {
          items.forEach((item) => {
            const itemKey = item.id
            const isLowStock = item.stock < (settings?.lowStockThreshold || 10) && item.stock > 0
            const isOutOfStock = item.stock === 0

            if (isOutOfStock && settings?.notifyOutOfStock && !notifiedItems.has(itemKey)) {
              showNotification(`Out of Stock Alert`, `${item.name} is now out of stock`)
              setNotifiedItems((prev) => new Set([...prev, itemKey]))
            } else if (isLowStock && settings?.notifyLowStock && !notifiedItems.has(itemKey)) {
              showNotification(`Low Stock Alert`, `${item.name} has only ${item.stock} units left`)
              setNotifiedItems((prev) => new Set([...prev, itemKey]))
            }
          })
        }
      },
      (error) => {
        console.error("[v0] Error loading inventory:", error)
        toast({ title: "Error loading inventory", description: error.message, variant: "destructive" })
      },
    )

    return unsubscribe
  }, [toast, settings, notifiedItems])

  useEffect(() => {
    if (!db) return

    const categoriesRef = collection(db, "categories")
    const unsubscribe = onSnapshot(
      categoriesRef,
      (snapshot) => {
        const cats = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        setCategories(cats)
      },
      (error) => {
        console.error("[v0] Error loading categories:", error)
      },
    )

    return unsubscribe
  }, [])

  useEffect(() => {
    if (!user || !db) return

    const settingsRef = doc(db, "users", user.uid, "settings", "preferences")
    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings(snapshot.data())
          setTheme(snapshot.data().theme || "light")
        }
      },
      (error) => {
        console.error("[v0] Error loading settings:", error)
      },
    )

    return unsubscribe
  }, [user])

  useEffect(() => {
    if (!settings?.colorScheme) return

    const colors = COLOR_SCHEMES[settings.colorScheme] || COLOR_SCHEMES.Blue
    const root = document.documentElement

    root.style.setProperty("--primary", colors.primary)
    root.style.setProperty("--primary-foreground", "#ffffff")
    root.style.setProperty("--accent", colors.accent)

    root.style.setProperty("--ring", colors.primary)
  }, [settings?.colorScheme])

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const showNotification = (title: string, message: string) => {
    // Improved notification logic with better permission handling
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification(title, {
          body: message,
          icon: "/paradise-logo.jpg",
        })
      } else if (Notification.permission === "default") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification(title, {
              body: message,
              icon: "/paradise-logo.jpg",
            })
          }
        })
      }
    }
    // Always show in-app toast as fallback
    toast({ title, description: message, variant: "default" })
  }

  const addItem = async (item: any) => {
    if (!db) {
      console.log("[v0] Database not initialized")
      return
    }
    try {
      console.log("[v0] Adding item:", item)
      const itemRef = doc(collection(db, "inventory"))
      await setDoc(itemRef, {
        ...item,
        createdAt: new Date().toISOString(),
        createdBy: user?.email || "unknown",
      })
      console.log("[v0] Item added successfully with ID:", itemRef.id)
      toast({ title: "Item added successfully" })
    } catch (error: any) {
      console.error("[v0] Error adding item:", error)
      console.error("[v0] Error code:", error.code)
      console.error("[v0] Error message:", error.message)
      toast({
        title: "Failed to add item",
        description: error.message || "Check browser console for details",
        variant: "destructive",
      })
    }
  }

  const updateItem = async (itemId: string, updates: any) => {
    if (!db) {
      console.log("[v0] Database not initialized")
      return
    }
    try {
      console.log("[v0] Updating item:", itemId, updates)
      const itemRef = doc(db, "inventory", itemId)
      await updateDoc(itemRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      })
      console.log("[v0] Item updated successfully")
      toast({ title: "Item updated successfully" })
      setNotifiedItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(itemId)
        return newSet
      })
    } catch (error: any) {
      console.error("[v0] Error updating item:", error)
      toast({ title: "Failed to update item", description: error.message, variant: "destructive" })
    }
  }

  const bulkUpdateItems = async (itemIds: string[], updates: any) => {
    if (!db) {
      console.log("[v0] Database not initialized")
      return
    }
    try {
      console.log("[v0] Bulk updating items:", itemIds, updates)
      const promises = itemIds.map((itemId) => {
        const itemRef = doc(db, "inventory", itemId)
        return updateDoc(itemRef, {
          ...updates,
          updatedAt: new Date().toISOString(),
        })
      })
      await Promise.all(promises)
      console.log("[v0] Bulk update completed successfully")
      toast({ title: `${itemIds.length} items updated successfully` })
    } catch (error: any) {
      console.error("[v0] Error bulk updating items:", error)
      toast({ title: "Failed to update items", description: error.message, variant: "destructive" })
    }
  }

  const deleteItem = async (itemId: string) => {
    if (!db) {
      console.log("[v0] Database not initialized")
      return
    }
    try {
      console.log("[v0] Deleting item:", itemId)
      const itemRef = doc(db, "inventory", itemId)
      await deleteDoc(itemRef)
      console.log("[v0] Item deleted successfully")
      toast({ title: "Item deleted successfully" })
    } catch (error: any) {
      console.error("[v0] Error deleting item:", error)
      toast({ title: "Failed to delete item", description: error.message, variant: "destructive" })
    }
  }

  const addCategory = async (category: any) => {
    if (!db) {
      console.log("[v0] Database not initialized")
      return
    }
    try {
      console.log("[v0] Adding category:", category)
      const categoryRef = doc(collection(db, "categories"))
      await setDoc(categoryRef, {
        ...category,
        createdAt: new Date().toISOString(),
      })
      console.log("[v0] Category added successfully with ID:", categoryRef.id)
      toast({ title: "Category added successfully" })
    } catch (error: any) {
      console.error("[v0] Error adding category:", error)
      toast({ title: "Failed to add category", description: error.message, variant: "destructive" })
    }
  }

  const deleteCategory = async (categoryId: string) => {
    if (!db) return
    try {
      const categoryRef = doc(db, "categories", categoryId)
      await deleteDoc(categoryRef)
      toast({ title: "Category deleted successfully" })
    } catch (error: any) {
      console.error("[v0] Error deleting category:", error)
      toast({ title: "Failed to delete category", description: error.message, variant: "destructive" })
    }
  }

  const handleDashboardFilterClick = (filter: string) => {
    setItemFilter(filter)
    setActiveTab("inventory")
  }

  const getFilteredInventory = () => {
    if (!itemFilter) return inventory

    switch (itemFilter) {
      case "lowstock":
        return inventory.filter((item) => item.stock < 10 && item.stock > 0)
      case "outofstock":
        return inventory.filter((item) => item.stock === 0)
      case "instock":
        return inventory.filter((item) => item.stock > 0)
      default:
        return inventory
    }
  }

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen bg-background">
        <Header
          user={user}
          onSignOut={signOut}
          onThemeChange={(newTheme) => setTheme(newTheme)}
          currentTheme={theme}
          logo={settings?.logo}
          companyName="Paradise Foods"
        />

        <div className="max-w-7xl mx-auto p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-8 mb-8">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="inventory" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">Inventory</span>
              </TabsTrigger>
              <TabsTrigger value="add-item" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Item</span>
              </TabsTrigger>
              <TabsTrigger value="categories" className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                <span className="hidden sm:inline">Categories</span>
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">Reports</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <SettingsIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
              <TabsTrigger value="about" className="flex items-center gap-2">
                <Info className="w-4 h-4" />
                <span className="hidden sm:inline">About</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <Dashboard
                inventory={inventory}
                categories={categories}
                currency={settings?.currency || "USD"}
                onItemFilterClick={handleDashboardFilterClick}
              />
            </TabsContent>

            <TabsContent value="inventory" className="space-y-6">
              <Inventory
                items={getFilteredInventory()}
                onUpdate={updateItem}
                onDelete={deleteItem}
                onBulkUpdate={bulkUpdateItems}
                currency={settings?.currency || "USD"}
                categories={categories}
              />
            </TabsContent>

            <TabsContent value="add-item" className="space-y-6">
              <AddItem categories={categories} onAdd={addItem} />
            </TabsContent>

            <TabsContent value="categories" className="space-y-6">
              <Categories
                categories={categories}
                inventory={inventory}
                onAddCategory={addCategory}
                onDeleteCategory={deleteCategory}
              />
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <Reports inventory={inventory} categories={categories} currency={settings?.currency || "USD"} />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <Analytics inventory={inventory} categories={categories} currency={settings?.currency || "USD"} />
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <Settings user={user} currentSettings={settings} />
            </TabsContent>

            <TabsContent value="about" className="space-y-6">
              <About />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
