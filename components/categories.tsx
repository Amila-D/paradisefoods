"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Package, Plus, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CategoriesProps {
  categories: any[]
  inventory: any[]
  onAddCategory: (category: any) => Promise<void>
  onDeleteCategory: (categoryId: string) => Promise<void>
}

export function Categories({ categories, inventory, onAddCategory, onDeleteCategory }: CategoriesProps) {
  const { toast } = useToast()
  const [newCategory, setNewCategory] = useState("")
  const [selectedColor, setSelectedColor] = useState("#3b82f6")
  const [adding, setAdding] = useState(false)

  const COLORS = [
    "#3b82f6", // Blue
    "#10b981", // Green
    "#f59e0b", // Amber
    "#ef4444", // Red
    "#a855f7", // Purple
    "#ec4899", // Pink
    "#06b6d4", // Cyan
    "#f97316", // Orange
  ]

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      toast({ title: "Please enter a category name", variant: "destructive" })
      return
    }

    // Check for duplicates
    if (categories.some((cat) => cat.name.toLowerCase() === newCategory.toLowerCase())) {
      toast({ title: "Category already exists", variant: "destructive" })
      return
    }

    setAdding(true)
    try {
      await onAddCategory({
        name: newCategory,
        color: selectedColor,
      })
      setNewCategory("")
      setSelectedColor("#3b82f6")
      toast({ title: "Category added successfully" })
    } catch (error: any) {
      toast({ title: "Failed to add category", description: error.message, variant: "destructive" })
    } finally {
      setAdding(false)
    }
  }

  const handleDeleteCategory = async (categoryId: string, categoryName: string) => {
    const itemCount = inventory.filter((item) => item.category === categoryName).length
    if (itemCount > 0) {
      toast({
        title: "Cannot delete category",
        description: `This category has ${itemCount} items. Delete items first.`,
        variant: "destructive",
      })
      return
    }

    try {
      await onDeleteCategory(categoryId)
      toast({ title: "Category deleted successfully" })
    } catch (error: any) {
      toast({ title: "Failed to delete category", description: error.message, variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Categories</h2>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Add New Category</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category Name</label>
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g., Electronics, Furniture, etc."
              onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-10 h-10 rounded-lg border-2 transition ${
                    selectedColor === color ? "border-foreground" : "border-border"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <Button onClick={handleAddCategory} disabled={adding} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            {adding ? "Adding..." : "Add Category"}
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => {
          const itemCount = inventory.filter((item) => item.category === category.name).length
          const totalStock = inventory
            .filter((item) => item.category === category.name)
            .reduce((sum, item) => sum + item.stock, 0)

          return (
            <Card key={category.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: category.color || "#3b82f6" }}
                  >
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{category.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {itemCount} items • {totalStock} units
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => handleDeleteCategory(category.id, category.name)}
                  variant="destructive"
                  size="sm"
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
