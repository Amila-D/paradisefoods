"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Edit, Trash2, Search } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"

interface InventoryProps {
  items: any[]
  onUpdate: (id: string, updates: any) => void
  onDelete: (id: string) => void
  onBulkUpdate: (ids: string[], updates: any) => void
  currency: string
  categories?: any[]
}

export function Inventory({ items, onUpdate, onDelete, onBulkUpdate, currency, categories = [] }: InventoryProps) {
  const [search, setSearch] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState<any>(null)
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [bulkEditMode, setBulkEditMode] = useState(false)
  const [bulkEditData, setBulkEditData] = useState<any>({
    stock: "",
    price: "",
    category: "skip",
  })

  const statusCurrency = currency || "$"

  const getStockStatus = (stock: number) => {
    if (stock === 0)
      return { label: "Out of Stock", color: "bg-red-100 text-red-800", badge: "bg-red-500", value: "outofstock" }
    if (stock < 10)
      return { label: "Low Stock", color: "bg-orange-100 text-orange-800", badge: "bg-orange-500", value: "lowstock" }
    return { label: "In Stock", color: "bg-green-100 text-green-800", badge: "bg-green-500", value: "instock" }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = filterCategory === "all" || item.category === filterCategory
    const itemStatus = getStockStatus(item.stock)
    const matchesStatus = filterStatus === "all" || itemStatus.value === filterStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const handleEdit = (item: any) => {
    setEditingId(item.id)
    setEditData({ ...item })
  }

  const handleSave = () => {
    if (editingId && editData) {
      onUpdate(editingId, editData)
      setEditingId(null)
      setEditData(null)
    }
  }

  const toggleSelectItem = (itemId: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId)
    } else {
      newSelected.add(itemId)
    }
    setSelectedItems(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(filteredItems.map((item) => item.id)))
    }
  }

  const handleBulkUpdate = () => {
    const updates: any = {}
    if (bulkEditData.stock) updates.stock = Number.parseInt(bulkEditData.stock)
    if (bulkEditData.price) updates.price = Number.parseFloat(bulkEditData.price)
    if (bulkEditData.category && bulkEditData.category !== "skip") updates.category = bulkEditData.category

    if (Object.keys(updates).length > 0 && selectedItems.size > 0) {
      onBulkUpdate(Array.from(selectedItems), updates)
      setSelectedItems(new Set())
      setBulkEditMode(false)
      setBulkEditData({ stock: "", price: "", category: "skip" })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-4">Inventory</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Filter by Category</label>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Filter by Status</label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Items ({items.length})</SelectItem>
                <SelectItem value="instock">In Stock ({items.filter((i) => i.stock > 10).length})</SelectItem>
                <SelectItem value="lowstock">
                  Low Stock ({items.filter((i) => i.stock > 0 && i.stock <= 10).length})
                </SelectItem>
                <SelectItem value="outofstock">Out of Stock ({items.filter((i) => i.stock === 0).length})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <Button
              onClick={() => {
                setFilterCategory("all")
                setFilterStatus("all")
                setSearch("")
              }}
              variant="outline"
              className="w-full"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {selectedItems.size > 0 && (
          <Card className="mb-6 p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-foreground">{selectedItems.size} items selected</p>
              {!bulkEditMode ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setBulkEditMode(true)}>
                    Bulk Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setSelectedItems(new Set())}>
                    Deselect All
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setBulkEditMode(false)
                      setBulkEditData({ stock: "", price: "", category: "skip" })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleBulkUpdate}
                    disabled={Object.values(bulkEditData).every((v) => !v || v === "skip")}
                  >
                    Apply Changes
                  </Button>
                </div>
              )}
            </div>

            {bulkEditMode && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">New Stock Quantity</label>
                  <Input
                    type="number"
                    placeholder="Leave empty to skip"
                    value={bulkEditData.stock}
                    onChange={(e) => setBulkEditData({ ...bulkEditData, stock: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">New Price</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Leave empty to skip"
                    value={bulkEditData.price}
                    onChange={(e) => setBulkEditData({ ...bulkEditData, price: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">New Category</label>
                  <Select
                    value={bulkEditData.category}
                    onValueChange={(value) => setBulkEditData({ ...bulkEditData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skip">Skip Category Change</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No items match your filters</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          <div className="flex items-center px-4 py-2 bg-muted rounded-lg">
            <Checkbox
              checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
              onCheckedChange={toggleSelectAll}
            />
            <span className="ml-3 text-sm font-medium text-foreground">Select All ({filteredItems.length})</span>
          </div>

          {filteredItems.map((item) => {
            const status = getStockStatus(item.stock)
            return (
              <Card key={item.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <Checkbox checked={selectedItems.has(item.id)} onCheckedChange={() => toggleSelectItem(item.id)} />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">{item.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{item.category}</p>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Stock</p>
                          <p className="font-semibold text-foreground">{item.stock} units</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Price</p>
                          <p className="font-semibold text-foreground">
                            {statusCurrency}
                            {item.price.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Value</p>
                          <p className="font-semibold text-foreground">
                            {statusCurrency}
                            {(item.stock * item.price).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Item</DialogTitle>
                        </DialogHeader>
                        {editingId === item.id && editData && (
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
                              <Input
                                value={editData.name}
                                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-foreground mb-2 block">Stock</label>
                              <Input
                                type="number"
                                value={editData.stock}
                                onChange={(e) => setEditData({ ...editData, stock: Number.parseInt(e.target.value) })}
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-foreground mb-2 block">Price</label>
                              <Input
                                type="number"
                                step="0.01"
                                value={editData.price}
                                onChange={(e) => setEditData({ ...editData, price: Number.parseFloat(e.target.value) })}
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
                              <Select
                                value={editData.category}
                                onValueChange={(value) => setEditData({ ...editData, category: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.name}>
                                      {cat.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <Button onClick={handleSave} className="w-full">
                              Save Changes
                            </Button>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>

                    <Button size="sm" variant="destructive" onClick={() => onDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
