"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText } from "lucide-react"

interface ReportsProps {
  inventory: any[]
  currency: string
}

export function Reports({ inventory, currency }: ReportsProps) {
  const [reportType, setReportType] = useState("csv")

  const exportToCSV = () => {
    const headers = ["Name", "Category", "Stock", "Price", "Total Value", "Description"]
    const csvRows = [headers.join(",")]

    inventory.forEach((item) => {
      const row = [
        `"${item.name}"`,
        `"${item.category}"`,
        item.stock,
        item.price.toFixed(2),
        (item.stock * item.price).toFixed(2),
        `"${item.description || ""}"`,
      ]
      csvRows.push(row.join(","))
    })

    const csvString = csvRows.join("\n")
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `inventory-report-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  const exportToPDF = () => {
    const pdfContent = `
    INVENTORY REPORT
    Generated: ${new Date().toLocaleDateString()}
    
    ${inventory
      .map(
        (item) => `
    Item: ${item.name}
    Category: ${item.category}
    Stock: ${item.stock}
    Price: ${currency} ${item.price.toFixed(2)}
    Total Value: ${currency} ${(item.stock * item.price).toFixed(2)}
    ---
    `,
      )
      .join("\n")}
    
    SUMMARY
    Total Items: ${inventory.length}
    Total Stock: ${inventory.reduce((sum, item) => sum + item.stock, 0)}
    Total Value: ${currency} ${inventory.reduce((sum, item) => sum + item.stock * item.price, 0).toFixed(2)}
    `

    const blob = new Blob([pdfContent], { type: "text/plain;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `inventory-report-${new Date().toISOString().split("T")[0]}.txt`
    link.click()
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Reports</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <FileText className="w-8 h-8 text-blue-500" />
            <div>
              <h3 className="font-semibold text-foreground">CSV Export</h3>
              <p className="text-sm text-muted-foreground">Download inventory as CSV</p>
            </div>
          </div>
          <Button onClick={exportToCSV} className="w-full bg-transparent" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <FileText className="w-8 h-8 text-green-500" />
            <div>
              <h3 className="font-semibold text-foreground">Text Report</h3>
              <p className="text-sm text-muted-foreground">Download detailed report</p>
            </div>
          </div>
          <Button onClick={exportToPDF} className="w-full bg-transparent" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Summary Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Items</p>
            <p className="text-2xl font-bold text-foreground">{inventory.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Stock</p>
            <p className="text-2xl font-bold text-foreground">{inventory.reduce((sum, item) => sum + item.stock, 0)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Avg Price</p>
            <p className="text-2xl font-bold text-foreground">
              {currency}{" "}
              {inventory.length > 0
                ? (inventory.reduce((sum, item) => sum + item.price, 0) / inventory.length).toFixed(2)
                : "0.00"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-2xl font-bold text-foreground">
              {currency} {inventory.reduce((sum, item) => sum + item.stock * item.price, 0).toFixed(2)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
