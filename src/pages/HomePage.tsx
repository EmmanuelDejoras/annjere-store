import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { toast } from 'sonner'
import { useProductStore } from '@/store/productStore'
import { useAuthStore } from '@/store/authStore'
import { CATEGORIES, SORT_OPTIONS } from '@/types/product'
import type { Product, SortOption } from '@/types/product'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ProductGrid } from '@/components/products/ProductGrid'
import { ProductFormDialog } from '@/components/products/ProductFormDialog'
import { DeleteConfirmDialog } from '@/components/products/DeleteConfirmDialog'

interface HomePageProps {
  externalAddTrigger?: number
}

export function HomePage({ externalAddTrigger = 0 }: HomePageProps) {
  const { products, addProduct, updateProduct, deleteProduct } =
    useProductStore()
  const isAdmin = useAuthStore((s) => s.currentUser?.role === 'admin')

  // UI state
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  // Open add dialog when header button is pressed (admin only)
  useEffect(() => {
    if (externalAddTrigger > 0 && isAdmin) {
      handleOpenAdd()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalAddTrigger])

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      )
    }

    if (categoryFilter !== 'all') {
      result = result.filter((p) => p.category === categoryFilter)
    }

    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => b.createdAt - a.createdAt)
        break
      case 'oldest':
        result.sort((a, b) => a.createdAt - b.createdAt)
        break
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name))
        break
    }

    return result
  }, [products, search, categoryFilter, sortBy])

  const isFiltered =
    search.trim() !== '' || categoryFilter !== 'all' || sortBy !== 'newest'

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('all')
    setSortBy('newest')
  }

  // Handlers
  const handleOpenAdd = () => {
    setEditingProduct(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product)
    setFormOpen(true)
  }

  const handleOpenDelete = (product: Product) => {
    setDeleteTarget(product)
    setDeleteOpen(true)
  }

  const handleFormSubmit = (data: Omit<Product, 'id' | 'createdAt'>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, data)
      toast.success('Product updated!', {
        description: `"${data.name}" has been updated.`,
      })
    } else {
      addProduct(data)
      toast.success('Product added!', {
        description: `"${data.name}" is now in your store.`,
      })
    }
    setFormOpen(false)
    setEditingProduct(null)
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    deleteProduct(deleteTarget.id)
    toast.success('Product deleted', {
      description: `"${deleteTarget.name}" has been removed.`,
    })
    setDeleteOpen(false)
    setDeleteTarget(null)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Page header */}
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        <p className="text-sm text-muted-foreground">
          Manage your store inventory
        </p>
      </div>

      {/* Filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-8"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Category filter */}
          <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? 'all')}>
            <SelectTrigger className="w-40">
              <SlidersHorizontal className="size-3.5 shrink-0 text-muted-foreground" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <Separator className="my-1" />
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select
            value={sortBy}
            onValueChange={(v) => v && setSortBy(v as SortOption)}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats row */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {filteredProducts.length === products.length
              ? `${products.length} product${products.length !== 1 ? 's' : ''}`
              : `${filteredProducts.length} of ${products.length} products`}
          </span>
          {isFiltered && (
            <Badge variant="secondary" className="text-xs">
              Filtered
            </Badge>
          )}
        </div>
        {isFiltered && (
          <Button
            variant="ghost"
            size="xs"
            className="h-auto py-0.5 text-xs text-muted-foreground"
            onClick={clearFilters}
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Product grid */}
      <ProductGrid
        products={filteredProducts}
        isFiltered={isFiltered}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onAddProduct={handleOpenAdd}
        onClearFilters={clearFilters}
      />

      {/* Dialogs */}
      <ProductFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingProduct(null)
        }}
        product={editingProduct}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmDialog
        product={deleteTarget}
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open)
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
