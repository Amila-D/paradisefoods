"use client"

import { Card } from "@/components/ui/card"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface AnalyticsProps {
  inventory: any[]
  currency: string
}

export function Analytics({ inventory, currency }: AnalyticsProps) {
  // Stock levels analysis
  const stockData = inventory.map((item) => ({
    name: item.name.substring(0, 10),
    stock: item.stock,
  }))

  // Value distribution by category
  const categoryValue = inventory.reduce((acc: any, item) => {
    const existing = acc.find((c: any) => c.name === item.category)
    const value = item.stock * item.price
    if (existing) {
      existing.value += value
    } else {
      acc.push({ name: item.category, value })
    }
    return acc
  }, [])

  // Price distribution
  const priceRanges = [
    { name: "< 100", count: inventory.filter((i) => i.price < 100).length },
    { name: "100-500", count: inventory.filter((i) => i.price >= 100 && i.price < 500).length },
    { name: "500-1000", count: inventory.filter((i) => i.price >= 500 && i.price < 1000).length },
    { name: "> 1000", count: inventory.filter((i) => i.price >= 1000).length },
  ]

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Analytics</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4">Stock Levels</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockData.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stock" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4">Value by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryValue}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value.toFixed(0)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryValue.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${currency} ${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="font-semibold text-foreground mb-4">Price Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceRanges}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Key Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Avg Stock per Item</p>
            <p className="text-2xl font-bold text-foreground">
              {inventory.length > 0
                ? (inventory.reduce((sum, item) => sum + item.stock, 0) / inventory.length).toFixed(1)
                : "0"}
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Avg Price</p>
            <p className="text-2xl font-bold text-foreground">
              {currency}{" "}
              {inventory.length > 0
                ? (inventory.reduce((sum, item) => sum + item.price, 0) / inventory.length).toFixed(2)
                : "0.00"}
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Most Expensive</p>
            <p className="text-2xl font-bold text-foreground">
              {currency} {inventory.length > 0 ? Math.max(...inventory.map((i) => i.price)).toFixed(2) : "0.00"}
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Highest Stock</p>
            <p className="text-2xl font-bold text-foreground">
              {inventory.length > 0 ? Math.max(...inventory.map((i) => i.stock)) : "0"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
