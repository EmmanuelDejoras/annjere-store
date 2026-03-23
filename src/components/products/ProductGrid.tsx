import { Skeleton } from '@/components/ui/skeleton'
import { ProductCard } from './ProductCard'
import { EmptyState } from '@/components/shared/EmptyState'
import type { Product } from '@/types/product'

interface ProductGridProps {
  products: Product[]
  isFiltered: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onAddProduct: () => void
  onClearFilters: () => void
}

export function ProductGrid({
  products,
  isFiltered,
  onEdit,
  onDelete,
  onAddProduct,
  onClearFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <EmptyState
        isFiltered={isFiltered}
        onAddProduct={onAddProduct}
        onClearFilters={onClearFilters}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Skeleton className="aspect-[4/3] rounded-none" />
          <div className="p-4 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
