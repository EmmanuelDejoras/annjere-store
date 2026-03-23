import { useState } from 'react'
import { Minus, Plus, Warehouse } from 'lucide-react'
import { ProductImage } from '@/components/products/ProductImage'
import { useProductStore } from '@/store/productStore'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0)
    return <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
  if (stock <= 5)
    return <Badge variant="outline" className="border-amber-400/60 text-xs text-amber-600 dark:text-amber-400">Low Stock</Badge>
  return <Badge variant="outline" className="border-green-500/40 text-xs text-green-600 dark:text-green-400">In Stock</Badge>
}

export function InventoryPage() {
  const { products, updateProduct } = useProductStore()
  const [pending, setPending] = useState<Record<string, number>>({})

  const inStock = products.filter((p) => p.stock > 10).length
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10).length
  const outOfStock = products.filter((p) => p.stock === 0).length

  const getStock = (id: string, current: number) => pending[id] ?? current

  const adjust = (id: string, current: number, delta: number) => {
    const next = Math.max(0, getStock(id, current) + delta)
    setPending((p) => ({ ...p, [id]: next }))
  }

  const save = (id: string, currentStock: number, name: string) => {
    const newStock = pending[id]
    if (newStock === undefined || newStock === currentStock) return
    updateProduct(id, { ...products.find((p) => p.id === id)!, stock: newStock })
    setPending((p) => { const n = { ...p }; delete n[id]; return n })
    toast.success('Stock updated', { description: `"${name}" stock set to ${newStock}.` })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
          <Warehouse className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">Manage stock levels for all products</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: 'In Stock', value: inStock, color: 'text-green-600' },
          { label: 'Low Stock', value: lowStock, color: 'text-amber-600' },
          { label: 'Out of Stock', value: outOfStock, color: 'text-destructive' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/60 p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/60">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">Category</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stock</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {products.map((product) => {
              const stock = getStock(product.id, product.stock)
              const isDirty = pending[product.id] !== undefined && pending[product.id] !== product.stock
              return (
                <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage productId={product.id} imageUrl={product.imageUrl} alt={product.name} className="size-9 rounded-lg object-cover" width={60} height={45} />
                      <span className="font-medium line-clamp-1">{product.name}</span>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{product.category}</td>
                  <td className="px-4 py-3"><StockBadge stock={stock} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => adjust(product.id, product.stock, -1)} className="flex size-6 items-center justify-center rounded-md border border-border hover:bg-muted transition-colors">
                        <Minus className="size-3" />
                      </button>
                      <span className="min-w-8 text-center font-semibold tabular-nums">{stock}</span>
                      <button onClick={() => adjust(product.id, product.stock, 1)} className="flex size-6 items-center justify-center rounded-md border border-border hover:bg-muted transition-colors">
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="xs" variant={isDirty ? 'default' : 'outline'} disabled={!isDirty} onClick={() => save(product.id, product.stock, product.name)}>
                      Save
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
