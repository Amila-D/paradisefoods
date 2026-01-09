"use client"

import { Card } from "@/components/ui/card"
import { Package, AlertCircle, DollarSign, TrendingUp } from "lucide-react"

interface DashboardProps {
  inventory: any[]
  categories: any[]
  currency: string
  onItemFilterClick?: (filter: string) => void
}

export function Dashboard({ inventory, categories, currency, onItemFilterClick }: DashboardProps) {
  const totalValue = inventory.reduce((sum, item) => sum + item.stock * item.price, 0)
  const lowStock = inventory.filter((item) => item.stock < 10).length
  const outOfStock = inventory.filter((item) => item.stock === 0).length
  const inStock = inventory.filter((item) => item.stock > 0).length
  const totalItems = inventory.length
  const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0)

  const stats = [
    {
      title: "Total Items",
      value: totalItems,
      icon: Package,
      color: "bg-blue-500",
      action: "total",
    },
    {
      title: "In Stock",
      value: inStock,
      icon: TrendingUp,
      color: "bg-green-500",
      action: "instock",
    },
    {
      title: "Low Stock",
      value: lowStock,
      icon: AlertCircle,
      color: "bg-orange-500",
      action: "lowstock",
    },
    {
      title: "Out of Stock",
      value: outOfStock,
      icon: AlertCircle,
      color: "bg-red-500",
      action: "outofstock",
    },
    {
      title: "Total Stock",
      value: totalStock.toLocaleString(),
      icon: Package,
      color: "bg-purple-500",
    },
    {
      title: "Inventory Value",
      value: `${currency} ${totalValue.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
      icon: DollarSign,
      color: "bg-indigo-500",
    },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          const isClickable = !!stat.action && stat.action !== "total"
          return (
            <Card
              key={stat.title}
              className={`p-6 ${isClickable ? "cursor-pointer hover:shadow-lg transition" : ""}`}
              onClick={() => isClickable && onItemFilterClick?.(stat.action)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              {isClickable && <p className="text-xs text-muted-foreground mt-2">Click to view items</p>}
            </Card>
          )
        })}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Stats</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Total Categories</p>
            <p className="text-lg font-semibold text-foreground">{categories.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Average Item Value</p>
            <p className="text-lg font-semibold text-foreground">
              {currency}{" "}
              {totalItems > 0 ? (totalValue / totalItems).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "0"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
