import { PackageSearch } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'

interface EmptyStateProps {
  isFiltered?: boolean
  onAddProduct?: () => void
  onClearFilters?: () => void
}

export function EmptyState({
  isFiltered,
  onAddProduct,
  onClearFilters,
}: EmptyStateProps) {
  const isAdmin = useAuthStore((s) => s.currentUser?.role === 'admin')

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-5 flex size-20 items-center justify-center rounded-2xl bg-muted">
        <PackageSearch className="size-10 text-muted-foreground" />
      </div>

      {isFiltered ? (
        <>
          <h3 className="mb-1.5 text-base font-semibold">No products found</h3>
          <p className="mb-6 max-w-xs text-sm text-muted-foreground">
            No products match your current search or filters. Try adjusting them.
          </p>
          <Button variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        </>
      ) : (
        <>
          <h3 className="mb-1.5 text-base font-semibold">No products yet</h3>
          <p className="mb-6 max-w-xs text-sm text-muted-foreground">
            {isAdmin
              ? 'Your store is empty. Add your first product to get started.'
              : 'Your store is empty. Check back soon for new products.'}
          </p>
          {isAdmin && (
            <Button onClick={onAddProduct}>Add your first product</Button>
          )}
        </>
      )}
    </div>
  )
}
